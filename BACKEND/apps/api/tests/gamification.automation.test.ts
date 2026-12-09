import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';

import {
  processMissedDeadline,
} from '../src/modules/gamification/missed-deadline.service.js';

import {
  runGamificationAutomation,
} from '../src/modules/gamification/gamification.automation.service.js';

import {
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
  testPool,
  truncateAll,
} from './helpers.js';

const NOW = new Date('2027-01-10T12:00:00.000Z');
const PAST = new Date('2027-01-09T12:00:00.000Z');
const FUTURE = new Date('2027-01-11T12:00:00.000Z');
const EFFECTIVE_FROM = new Date('2027-01-01T00:00:00.000Z');
const HISTORICAL = new Date('2026-12-20T12:00:00.000Z');
const ENROLLED_AT = new Date('2026-12-01T00:00:00.000Z');

type AssessmentType =
  | 'assignment'
  | 'lab'
  | 'quiz'
  | 'reading';

interface FixtureOptions {
  xp?: number;
  type?: AssessmentType;
  dueDate?: Date;
  enrolled?: boolean;
  enrolledAt?: Date;
  active?: boolean;
}

async function createFixture(options: FixtureOptions = {}) {
  const teacher = await createTestUser({
    role: 'teacher',
    email: 'teacher@test.com',
  });

  const student = await createTestUser({
    role: 'student',
    email: 'student@test.com',
    isActive: options.active ?? true,
  });

  const courseId = await createTestCourse(
    'GAM101',
    'Gamification Test Course',
  );

  const sectionId = await createTestSection(
    courseId,
    teacher.id,
  );

  if (options.enrolled !== false) {
    await enrollStudent(student.id, sectionId);

    await testPool.query(
      `UPDATE "Enrollments"
       SET "createdAt" = $1
       WHERE "studentId" = $2
       AND "sectionId" = $3`,
      [
        options.enrolledAt ?? ENROLLED_AT,
        student.id,
        sectionId,
      ],
    );
  }

  const xp = options.xp ?? 100;

  await db.GamificationProfile.create({
    userId: student.id,
    xp,
    level: Math.floor(Math.sqrt(xp / 50)) + 1,
  });

  const assessment = await db.Assessment.create({
    sectionId,
    createdBy: teacher.id,
    type: options.type ?? 'assignment',
    title: 'Gamification Test Assessment',
    dueDate: options.dueDate ?? PAST,
    maxMarks: 100,
  });

  return {
    teacher,
    student,
    assessment,
    sectionId,
  };
}

async function getXp(userId: string): Promise<number> {
  const profile = await db.GamificationProfile.findOne({
    where: { userId },
  });

  if (!profile) {
    throw new Error('Test profile not found.');
  }

  return profile.xp;
}

async function countPenalties(userId: string) {
  return db.XpTransaction.count({
    where: {
      userId,
      sourceType: 'MISSED_DEADLINE',
    },
  });
}

describe('Phase 7: Gamification deadline automation', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('deducts 20 XP for a missed assignment deadline', async () => {
    const { student, assessment } = await createFixture();

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('applied');
    expect(result.appliedAmount).toBe(-20);
    expect(await getXp(student.id)).toBe(80);
    expect(await countPenalties(student.id)).toBe(1);
  });

  it('deducts 20 XP for a missed lab deadline', async () => {
    const { student, assessment } = await createFixture({
      type: 'lab',
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('applied');
    expect(result.appliedAmount).toBe(-20);
    expect(await getXp(student.id)).toBe(80);
  });

  it('never applies the same penalty twice', async () => {
    const { student, assessment } = await createFixture();

    await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    const repeated = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(repeated.status).toBe('duplicate');
    expect(repeated.appliedAmount).toBe(0);
    expect(await getXp(student.id)).toBe(80);
    expect(await countPenalties(student.id)).toBe(1);
  });

  it('skips an assessment with a future deadline', async () => {
    const { student, assessment } = await createFixture({
      dueDate: FUTURE,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('skipped');
    expect(await getXp(student.id)).toBe(100);
    expect(await countPenalties(student.id)).toBe(0);
  });

  it('does not penalize an on-time submission', async () => {
    const { student, assessment } = await createFixture();

    await db.Submission.create({
      assessmentId: assessment.id,
      studentId: student.id,
      fileUrl: 'memory://on-time-file',
      filePublicId: 'on-time-file',
      submittedAt: new Date('2027-01-08T12:00:00.000Z'),
      isLate: false,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('skipped');
    expect(await getXp(student.id)).toBe(100);
    expect(await countPenalties(student.id)).toBe(0);
  });

  it('penalizes a late submission', async () => {
    const { student, assessment } = await createFixture();

    await db.Submission.create({
      assessmentId: assessment.id,
      studentId: student.id,
      fileUrl: 'memory://late-file',
      filePublicId: 'late-file',
      submittedAt: NOW,
      isLate: true,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('applied');
    expect(result.appliedAmount).toBe(-20);
    expect(await getXp(student.id)).toBe(80);
  });

  it('floors the XP balance at zero', async () => {
    const { student, assessment } = await createFixture({
      xp: 10,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('applied');
    expect(result.appliedAmount).toBe(-10);
    expect(await getXp(student.id)).toBe(0);
  });

  it('records a zero-balance penalty only once', async () => {
    const { student, assessment } = await createFixture({
      xp: 0,
    });

    const first = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    const second = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(first.status).toBe('applied');
    expect(first.appliedAmount).toBe(0);
    expect(second.status).toBe('duplicate');
    expect(await getXp(student.id)).toBe(0);
    expect(await countPenalties(student.id)).toBe(1);
  });

  it('skips students who are not enrolled', async () => {
    const { student, assessment } = await createFixture({
      enrolled: false,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('skipped');
    expect(await getXp(student.id)).toBe(100);
  });

  it('skips students enrolled after the deadline', async () => {
    const { student, assessment } = await createFixture({
      enrolledAt: NOW,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('skipped');
    expect(await getXp(student.id)).toBe(100);
  });

  it('skips inactive students', async () => {
    const { student, assessment } = await createFixture({
      active: false,
    });

    const result = await processMissedDeadline(
      student.id,
      assessment.id,
      NOW,
    );

    expect(result.status).toBe('skipped');
    expect(await getXp(student.id)).toBe(100);
  });

  it.each(['quiz', 'reading'] as const)(
    'does not penalize assessments of type %s',
    async (type) => {
      const { student, assessment } = await createFixture({
        type,
      });

      const result = await processMissedDeadline(
        student.id,
        assessment.id,
        NOW,
      );

      expect(result.status).toBe('skipped');
      expect(await getXp(student.id)).toBe(100);
    },
  );

  it('protects assessments before the activation date', async () => {
    const { student } = await createFixture({
      dueDate: HISTORICAL,
    });

    const result = await runGamificationAutomation({
      effectiveFrom: EFFECTIVE_FROM,
      asOf: NOW,
    });

    expect(result.assessmentsChecked).toBe(0);
    expect(result.penaltiesApplied).toBe(0);
    expect(await getXp(student.id)).toBe(100);
  });

  it('serializes concurrent penalty requests', async () => {
    const { student, assessment } = await createFixture();

    const results = await Promise.all([
      processMissedDeadline(
        student.id,
        assessment.id,
        NOW,
      ),
      processMissedDeadline(
        student.id,
        assessment.id,
        NOW,
      ),
    ]);

    expect(
      results.filter((result) => result.status === 'applied'),
    ).toHaveLength(1);

    expect(
      results.filter((result) => result.status === 'duplicate'),
    ).toHaveLength(1);

    expect(await getXp(student.id)).toBe(80);
    expect(await countPenalties(student.id)).toBe(1);
  });

  it('processes eligible overdue assessments automatically', async () => {
    const { student } = await createFixture();

    const result = await runGamificationAutomation({
      effectiveFrom: EFFECTIVE_FROM,
      asOf: NOW,
    });

    expect(result).toMatchObject({
      assessmentsChecked: 1,
      studentsChecked: 1,
      penaltiesApplied: 1,
      duplicatesSkipped: 0,
      ineligibleSkipped: 0,
      failed: 0,
      totalXpDeducted: 20,
    });

    expect(await getXp(student.id)).toBe(80);
  });

  it('makes repeated automation executions idempotent', async () => {
    const { student } = await createFixture();

    const options = {
      effectiveFrom: EFFECTIVE_FROM,
      asOf: NOW,
    };

    await runGamificationAutomation(options);

    const repeated =
      await runGamificationAutomation(options);

    expect(repeated.penaltiesApplied).toBe(0);
    expect(repeated.duplicatesSkipped).toBe(1);
    expect(repeated.totalXpDeducted).toBe(0);
    expect(repeated.failed).toBe(0);
    expect(await getXp(student.id)).toBe(80);
  });

  it('rejects an invalid activation date', async () => {
    await expect(
      runGamificationAutomation({
        effectiveFrom: new Date('invalid'),
        asOf: NOW,
      }),
    ).rejects.toThrow('effectiveFrom must be a valid Date.');
  });

  it('rejects an activation date after execution time', async () => {
    await expect(
      runGamificationAutomation({
        effectiveFrom: FUTURE,
        asOf: NOW,
      }),
    ).rejects.toThrow(
      'effectiveFrom cannot be later than asOf.',
    );
  });

  it('rejects an invalid execution date', async () => {
    await expect(
      runGamificationAutomation({
        effectiveFrom: EFFECTIVE_FROM,
        asOf: new Date('invalid'),
      }),
    ).rejects.toThrow('asOf must be a valid Date.');
  });
});
