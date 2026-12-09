
import { describe, it, expect, beforeEach } from 'vitest';

import db from '../src/db/models/index.js';
import { getStudentRiskMetrics } from '../src/modules/risk/risk.service.js';

import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

const WEEK_START = '2026-11-30';
const AS_OF = new Date('2026-12-06T23:59:59.000Z');

async function createFixture() {
  const teacher = await createTestUser({
    email: 'risk_teacher@test.com',
    role: 'teacher',
  });

  const student = await createTestUser({
    email: 'risk_student@test.com',
    role: 'student',
  });

  const courseId = await createTestCourse('RISK101', 'Risk Testing');

  const sectionId = await createTestSection(
    courseId,
    teacher.id,
  );

  await enrollStudent(student.id, sectionId);

  return {
    teacher,
    student,
    sectionId,
  };
}

async function createAssessment(
  sectionId: string,
  teacherId: string,
  options: {
    type: 'assignment' | 'lab' | 'quiz' | 'reading';
    title: string;
    dueDate?: string;
    maxMarks?: number;
  },
) {
  return db.Assessment.create({
    sectionId,
    createdBy: teacherId,
    type: options.type,
    title: options.title,
    dueDate: new Date(
      options.dueDate ?? '2026-12-02T12:00:00.000Z',
    ),
    maxMarks: options.maxMarks ?? 100,
  });
}

describe('Phase 6 Stage 3B: Risk Metrics Service', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('calculates all six academic indicators correctly using real database records', async () => {
    const { teacher, student, sectionId } = await createFixture();

    // Three assignments/labs: two submitted, one missing.

    const assignment1 = await createAssessment(
      sectionId,
      teacher.id,
      {
        type: 'assignment',
        title: 'Assignment 1',
        maxMarks: 100,
      },
    );

    const assignment2 = await createAssessment(
      sectionId,
      teacher.id,
      {
        type: 'lab',
        title: 'Lab 1',
        dueDate: '2026-12-03T12:00:00.000Z',
        maxMarks: 50,
      },
    );

    await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Missing Assignment',
      dueDate: '2026-12-04T12:00:00.000Z',
      maxMarks: 100,
    });

    await db.Submission.create({
      assessmentId: assignment1.id,
      studentId: student.id,
      fileUrl: 'memory://assignment1',
      filePublicId: 'assignment1',
      submittedAt: new Date('2026-12-01T10:00:00.000Z'),
      isLate: false,
      marks: 80,
      gradedAt: new Date('2026-12-02T10:00:00.000Z'),
    });

    await db.Submission.create({
      assessmentId: assignment2.id,
      studentId: student.id,
      fileUrl: 'memory://lab1',
      filePublicId: 'lab1',
      submittedAt: new Date('2026-12-05T10:00:00.000Z'),
      isLate: true,
      marks: null,
      gradedAt: null,
    });

    // Three quizzes: one attended, one missed, one unrecorded.

    const quiz1 = await createAssessment(
      sectionId,
      teacher.id,
      {
        type: 'quiz',
        title: 'Quiz 1',
        maxMarks: 20,
      },
    );

    const quiz2 = await createAssessment(
      sectionId,
      teacher.id,
      {
        type: 'quiz',
        title: 'Quiz 2',
        maxMarks: 20,
      },
    );

    await createAssessment(sectionId, teacher.id, {
      type: 'quiz',
      title: 'Unrecorded Quiz',
      maxMarks: 20,
    });

    await db.QuizRecord.create({
      assessmentId: quiz1.id,
      studentId: student.id,
      attended: true,
      score: 15,
    });

    await db.QuizRecord.create({
      assessmentId: quiz2.id,
      studentId: student.id,
      attended: false,
      score: null,
    });

    // Weekly participation.

    await db.ParticipationScore.create({
      studentId: student.id,
      sectionId,
      weekStart: WEEK_START,
      score: 70,
      enteredBy: teacher.id,
    });

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result).toMatchObject({
      weekStart: WEEK_START,
      submissionRate: 66.67,
      lateSubmissionRate: 50,
      missedQuizzes: 50,
      quizPerformance: 75,
      assignmentMarks: 80,
      participationScore: 70,
      isAssessable: true,
      evidence: {
        assessmentsDue: 3,
        submissionsReceived: 2,
        lateSubmissions: 1,
        quizzesDue: 3,
        quizzesRecorded: 2,
        quizzesMissed: 1,
        gradedAssignments: 1,
        gradedQuizzes: 1,
        participationRecords: 1,
      },
    });
  });

  it('returns neutral defaults and no assessable status when a student has no records', async () => {
    const student = await createTestUser({
      email: 'risk_empty@test.com',
      role: 'student',
    });

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result).toEqual({
      weekStart: WEEK_START,
      submissionRate: 100,
      lateSubmissionRate: 0,
      missedQuizzes: 0,
      quizPerformance: 100,
      assignmentMarks: 100,
      participationScore: 100,
      isAssessable: false,
      evidence: {
        assessmentsDue: 0,
        submissionsReceived: 0,
        lateSubmissions: 0,
        quizzesDue: 0,
        quizzesRecorded: 0,
        quizzesMissed: 0,
        gradedAssignments: 0,
        gradedQuizzes: 0,
        participationRecords: 0,
      },
    });
  });

  it('does not count unrecorded quizzes as missed or assessable evidence', async () => {
    const { teacher, student, sectionId } = await createFixture();

    await createAssessment(sectionId, teacher.id, {
      type: 'quiz',
      title: 'Unrecorded Quiz',
    });

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result.evidence.quizzesDue).toBe(1);
    expect(result.evidence.quizzesRecorded).toBe(0);
    expect(result.evidence.quizzesMissed).toBe(0);
    expect(result.missedQuizzes).toBe(0);
    expect(result.isAssessable).toBe(false);
  });

  it('calculates late submission percentage using received submissions only', async () => {
    const { teacher, student, sectionId } = await createFixture();

    const a1 = await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'On Time',
    });

    const a2 = await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Late 1',
    });

    const a3 = await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Late 2',
    });

    await db.Submission.bulkCreate([
      {
        assessmentId: a1.id,
        studentId: student.id,
        fileUrl: 'memory://ontime',
        filePublicId: 'ontime',
        submittedAt: new Date('2026-12-01T10:00:00Z'),
        isLate: false,
      },
      {
        assessmentId: a2.id,
        studentId: student.id,
        fileUrl: 'memory://late1',
        filePublicId: 'late1',
        submittedAt: new Date('2026-12-02T10:00:00Z'),
        isLate: true,
      },
      {
        assessmentId: a3.id,
        studentId: student.id,
        fileUrl: 'memory://late2',
        filePublicId: 'late2',
        submittedAt: new Date('2026-12-03T10:00:00Z'),
        isLate: true,
      },
    ]);

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result.submissionRate).toBe(100);
    expect(result.lateSubmissionRate).toBe(66.67);
  });

  it('calculates performance using graded records only', async () => {
    const { teacher, student, sectionId } = await createFixture();

    const a1 = await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Graded Assignment',
      maxMarks: 100,
    });

    const a2 = await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Ungraded Assignment',
      maxMarks: 100,
    });

    await db.Submission.create({
      assessmentId: a1.id,
      studentId: student.id,
      fileUrl: 'memory://graded',
      filePublicId: 'graded',
      submittedAt: new Date('2026-12-01T10:00:00Z'),
      isLate: false,
      marks: 90,
      gradedAt: new Date('2026-12-02T10:00:00Z'),
    });

    await db.Submission.create({
      assessmentId: a2.id,
      studentId: student.id,
      fileUrl: 'memory://ungraded',
      filePublicId: 'ungraded',
      submittedAt: new Date('2026-12-02T10:00:00Z'),
      isLate: false,
      marks: null,
      gradedAt: null,
    });

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result.assignmentMarks).toBe(90);
    expect(result.evidence.gradedAssignments).toBe(1);
  });

  it('includes only assessments within the reporting week and asOf date', async () => {
    const { teacher, student, sectionId } = await createFixture();

    await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Week Start Included',
      dueDate: '2026-11-30T10:00:00.000Z',
    });

    await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'Next Week Excluded',
      dueDate: '2026-12-07T10:00:00.000Z',
    });

    await createAssessment(sectionId, teacher.id, {
      type: 'assignment',
      title: 'After AsOf Excluded',
      dueDate: '2026-12-05T10:00:00.000Z',
    });

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      new Date('2026-12-03T12:00:00.000Z'),
    );

    expect(result.evidence.assessmentsDue).toBe(1);
    expect(result.submissionRate).toBe(0);
    expect(result.isAssessable).toBe(true);
  });

  it('averages participation across multiple enrolled sections', async () => {
    const { teacher, student, sectionId } = await createFixture();

    const course2 = await createTestCourse(
      'RISK102',
      'Second Risk Course',
    );

    const section2 = await createTestSection(
      course2,
      teacher.id,
      'B',
    );

    await enrollStudent(student.id, section2);

    await db.ParticipationScore.bulkCreate([
      {
        studentId: student.id,
        sectionId,
        weekStart: WEEK_START,
        score: 60,
        enteredBy: teacher.id,
      },
      {
        studentId: student.id,
        sectionId: section2,
        weekStart: WEEK_START,
        score: 80,
        enteredBy: teacher.id,
      },
    ]);

    const result = await getStudentRiskMetrics(
      student.id,
      WEEK_START,
      AS_OF,
    );

    expect(result.participationScore).toBe(70);
    expect(result.evidence.participationRecords).toBe(2);
    expect(result.isAssessable).toBe(true);
  });

  it('rejects an empty student ID', async () => {
    await expect(
      getStudentRiskMetrics('', WEEK_START, AS_OF),
    ).rejects.toThrow('studentId is required.');
  });

  it('rejects invalid weekStart formats and calendar dates', async () => {
    const student = await createTestUser();

    await expect(
      getStudentRiskMetrics(student.id, '2026/11/30', AS_OF),
    ).rejects.toThrow('weekStart must use YYYY-MM-DD format.');

    await expect(
      getStudentRiskMetrics(student.id, '2026-02-30', AS_OF),
    ).rejects.toThrow('weekStart must be a valid calendar date.');
  });

  it('rejects an invalid asOf date', async () => {
    const student = await createTestUser();

    await expect(
      getStudentRiskMetrics(
        student.id,
        WEEK_START,
        new Date('invalid'),
      ),
    ).rejects.toThrow('asOf must be a valid Date.');
  });
});
