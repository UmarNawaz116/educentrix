import { describe, it, expect, beforeEach } from 'vitest';
import db from '../src/db/models/index.js';

import {
  generateWeeklyRiskSnapshots,
} from '../src/modules/risk/risk.snapshot.service.js';

import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

describe('Phase 6 Stage 3C: Weekly Risk Snapshot Persistence', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function createStudentWithParticipation(
    email: string,
    weekStart: string,
    score: number,
  ) {
    const teacher = await createTestUser({
      email: `teacher_${email}`,
      role: 'teacher',
    });

    const student = await createTestUser({
      email,
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);

    await db.ParticipationScore.create({
      studentId: student.id,
      sectionId,
      weekStart,
      score,
      enteredBy: teacher.id,
    });

    return student;
  }

  const asOf = new Date('2026-12-20T23:59:59.000Z');

  it('generates and saves a weekly snapshot for an assessable student', async () => {
    const weekStart = '2026-12-07';

    const student = await createStudentWithParticipation(
      'student1@test.com',
      weekStart,
      80,
    );

    const result = await generateWeeklyRiskSnapshots(
      weekStart,
      asOf,
    );

    expect(result).toEqual({
      weekStart,
      totalEnrolledStudents: 1,
      assessedStudents: 1,
      skippedStudents: 0,
      snapshotsSaved: 1,
    });

    const snapshot = await db.RiskSnapshot.findOne({
      where: {
        studentId: student.id,
        weekStart,
      },
    });

    expect(snapshot).not.toBeNull();
    expect(snapshot!.participationScore).toBe('80.00');
    expect(snapshot!.label).toBe('low');
  });

  it('updates an existing snapshot instead of creating a duplicate', async () => {
    const weekStart = '2026-12-07';

    const student = await createStudentWithParticipation(
      'student2@test.com',
      weekStart,
      80,
    );

    await generateWeeklyRiskSnapshots(weekStart, asOf);

    await db.ParticipationScore.update(
      { score: 20 },
      {
        where: {
          studentId: student.id,
          weekStart,
        },
      },
    );

    const result = await generateWeeklyRiskSnapshots(
      weekStart,
      asOf,
    );

    const snapshots = await db.RiskSnapshot.findAll({
      where: {
        studentId: student.id,
        weekStart,
      },
    });

    expect(result.snapshotsSaved).toBe(1);
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0].participationScore).toBe('20.00');
    expect(snapshots[0].label).toBe('low');
  });

  it('preserves previous weekly snapshots when generating a new week', async () => {
    const firstWeek = '2026-12-07';
    const secondWeek = '2026-12-14';

    const student = await createStudentWithParticipation(
      'student3@test.com',
      firstWeek,
      80,
    );

    await db.ParticipationScore.create({
      studentId: student.id,
      sectionId: (
        await db.Enrollment.findOne({
          where: { studentId: student.id },
        })
      )!.sectionId,
      weekStart: secondWeek,
      score: 60,
      enteredBy: (
        await db.ParticipationScore.findOne({
          where: { studentId: student.id },
        })
      )!.enteredBy,
    });

    await generateWeeklyRiskSnapshots(firstWeek, asOf);
    await generateWeeklyRiskSnapshots(secondWeek, asOf);

    const snapshots = await db.RiskSnapshot.findAll({
      where: { studentId: student.id },
      order: [['weekStart', 'ASC']],
    });

    expect(snapshots).toHaveLength(2);
    expect(snapshots[0].weekStart).toBe(firstWeek);
    expect(snapshots[1].weekStart).toBe(secondWeek);
  });

  it('skips students without sufficient academic evidence', async () => {
    const teacher = await createTestUser({
      email: 'teacher_empty@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'student_empty@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);

    const result = await generateWeeklyRiskSnapshots(
      '2026-12-07',
      asOf,
    );

    expect(result.totalEnrolledStudents).toBe(1);
    expect(result.assessedStudents).toBe(0);
    expect(result.skippedStudents).toBe(1);
    expect(result.snapshotsSaved).toBe(0);

    const snapshot = await db.RiskSnapshot.findOne({
      where: { studentId: student.id },
    });

    expect(snapshot).toBeNull();
  });

  it('excludes inactive students from weekly generation', async () => {
    const teacher = await createTestUser({
      email: 'teacher_inactive@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'inactive@test.com',
      role: 'student',
      isActive: false,
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);

    const result = await generateWeeklyRiskSnapshots(
      '2026-12-07',
      asOf,
    );

    expect(result.totalEnrolledStudents).toBe(0);
    expect(result.assessedStudents).toBe(0);
    expect(result.skippedStudents).toBe(0);
  });

  it('rejects invalid weekStart dates', async () => {
    await expect(
      generateWeeklyRiskSnapshots('2026-02-30', asOf),
    ).rejects.toThrow('weekStart must be a valid calendar date.');
  });

  it('rejects an invalid asOf date', async () => {
    await expect(
      generateWeeklyRiskSnapshots(
        '2026-12-07',
        new Date('invalid'),
      ),
    ).rejects.toThrow('asOf must be a valid Date.');
  });
});
