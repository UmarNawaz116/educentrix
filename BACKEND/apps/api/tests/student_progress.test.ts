/**
 * Phase 5B Student Progress tests (one it block per behaviour).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import db from '../src/db/models/index.js';
import { getStudentProgress } from '../src/modules/progress/progress.service.js';
import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

const request = supertest(app);

describe('Phase 5B: Student Progress (GET /api/v1/student/progress)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('returns 401 when unauthenticated', async () => {
    const res = await request.get('/api/v1/student/progress');
    expect(res.status).toBe(401);
  });

  it('returns 403 when called by a teacher', async () => {
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });
    const res = await request
      .get('/api/v1/student/progress')
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(res.status).toBe(403);
  });

  it('returns null averages and zero counts for a student with no data', async () => {
    const student = await createTestUser({ email: 'empty@test.com', role: 'student' });
    const res = await request
      .get('/api/v1/student/progress')
      .set('Authorization', `Bearer ${student.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      overall: {
        submissions: {
          dueSoFar: 0,
          submitted: 0,
          late: 0,
          missing: 0,
          averageMarksPct: null,
        },
        quizzes: {
          attended: 0,
          missed: 0,
          averageQuizPct: null,
        },
      },
      sections: [],
      upcoming: [],
    });
  });

  it('computes hand-verified dueSoFar, submitted, late, missing, quizzes, and upcoming with fixed now', async () => {
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const courseId = await createTestCourse('CS101', 'Intro');
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);

    const fixedNow = new Date('2026-12-10T12:00:00.000Z');
    const dayMs = 86_400_000;

    // Past due: 1 assignment (submitted on time, graded 80/100), 1 lab (submitted late, ungraded), 1 assignment (missing)
    const a1 = await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'assignment',
      title: 'A1',
      dueDate: new Date(fixedNow.getTime() - 5 * dayMs),
      maxMarks: 100,
    });
    const a2 = await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'lab',
      title: 'L1',
      dueDate: new Date(fixedNow.getTime() - 2 * dayMs),
      maxMarks: 50,
    });
    await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'assignment',
      title: 'A2 Missing',
      dueDate: new Date(fixedNow.getTime() - 1 * dayMs),
      maxMarks: 100,
    });

    await db.Submission.create({
      assessmentId: a1.id,
      studentId: student.id,
      fileUrl: 'memory://a1',
      filePublicId: 'a1',
      submittedAt: new Date(fixedNow.getTime() - 6 * dayMs),
      isLate: false,
      marks: 80,
      gradedAt: new Date(fixedNow.getTime() - 4 * dayMs),
    });
    await db.Submission.create({
      assessmentId: a2.id,
      studentId: student.id,
      fileUrl: 'memory://a2',
      filePublicId: 'a2',
      submittedAt: new Date(fixedNow.getTime() - 1 * dayMs),
      isLate: true,
    });

    // Quizzes: 1 attended (15/20 = 75%), 1 missed, 1 unrecorded (must NOT count as missed), 1 upcoming quiz
    const q1 = await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'quiz',
      title: 'Q1',
      dueDate: new Date(fixedNow.getTime() - 3 * dayMs),
      maxMarks: 20,
    });
    const q2 = await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'quiz',
      title: 'Q2',
      dueDate: new Date(fixedNow.getTime() - 1 * dayMs),
      maxMarks: 20,
    });
    await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'quiz',
      title: 'Q3 Unrecorded',
      dueDate: new Date(fixedNow.getTime() - 1 * dayMs),
      maxMarks: 20,
    });
    await db.QuizRecord.create({
      assessmentId: q1.id,
      studentId: student.id,
      attended: true,
      score: 15,
    });
    await db.QuizRecord.create({
      assessmentId: q2.id,
      studentId: student.id,
      attended: false,
      score: null,
    });

    // Upcoming within 14 days: 1 quiz & 1 reading (both status='pending'), plus 1 beyond 14 days (excluded)
    await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'quiz',
      title: 'Upcoming Quiz',
      dueDate: new Date(fixedNow.getTime() + 3 * dayMs),
      maxMarks: 20,
    });
    await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'reading',
      title: 'Upcoming Reading',
      dueDate: new Date(fixedNow.getTime() + 5 * dayMs),
      maxMarks: 10,
    });
    await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'assignment',
      title: 'Far Future HW',
      dueDate: new Date(fixedNow.getTime() + 20 * dayMs),
      maxMarks: 100,
    });

    const progress = await getStudentProgress(student.id, fixedNow);

    expect(progress.overall.submissions).toEqual({
      dueSoFar: 3,
      submitted: 2,
      late: 1,
      missing: 1,
      averageMarksPct: 80,
    });
    expect(progress.overall.quizzes).toEqual({
      attended: 1,
      missed: 1,
      averageQuizPct: 75,
    });
    expect(progress.upcoming.map((u) => ({ title: u.title, status: u.status }))).toEqual([
      { title: 'Upcoming Quiz', status: 'pending' },
      { title: 'Upcoming Reading', status: 'pending' },
    ]);
  });

  it('computes overall as pooled mean across sections of different sizes (not mean of section means)', async () => {
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const c1 = await createTestCourse('CS1', 'Small Section');
    const c2 = await createTestCourse('CS2', 'Large Section');
    const sec1 = await createTestSection(c1, teacher.id);
    const sec2 = await createTestSection(c2, teacher.id);
    await enrollStudent(student.id, sec1);
    await enrollStudent(student.id, sec2);

    const fixedNow = new Date('2026-12-10T12:00:00.000Z');
    const past = new Date('2026-12-01T12:00:00.000Z');

    // Section 1: 1 graded submission at 100% -> section mean = 100
    const a1 = await db.Assessment.create({
      sectionId: sec1,
      createdBy: teacher.id,
      type: 'assignment',
      title: 'S1 A1',
      dueDate: past,
      maxMarks: 100,
    });
    await db.Submission.create({
      assessmentId: a1.id,
      studentId: student.id,
      fileUrl: 'memory://1',
      filePublicId: '1',
      submittedAt: past,
      isLate: false,
      marks: 100,
      gradedAt: past,
    });

    // Section 2: 3 graded submissions at 40% -> section mean = 40
    for (let i = 1; i <= 3; i++) {
      const a = await db.Assessment.create({
        sectionId: sec2,
        createdBy: teacher.id,
        type: 'assignment',
        title: `S2 A${i}`,
        dueDate: past,
        maxMarks: 50,
      });
      await db.Submission.create({
        assessmentId: a.id,
        studentId: student.id,
        fileUrl: `memory://s2-${i}`,
        filePublicId: `s2-${i}`,
        submittedAt: past,
        isLate: false,
        marks: 20, // 40%
        gradedAt: past,
      });
    }

    const progress = await getStudentProgress(student.id, fixedNow);
    // Unweighted mean of section means would be (100 + 40) / 2 = 70.
    // Pooled mean over all 4 submissions is (100 + 40 + 40 + 40) / 4 = 55.
    expect(progress.sections[0].submissions.averageMarksPct).toBe(100);
    expect(progress.sections[1].submissions.averageMarksPct).toBe(40);
    expect(progress.overall.submissions.averageMarksPct).toBe(55);
  });

  it('isolates student progress so a student sees only their own submissions and quizzes', async () => {
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });
    const s1 = await createTestUser({ email: 's1@test.com', role: 'student' });
    const s2 = await createTestUser({ email: 's2@test.com', role: 'student' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(s1.id, sectionId);
    await enrollStudent(s2.id, sectionId);

    const past = new Date(Date.now() - 86_400_000);
    const a = await db.Assessment.create({
      sectionId,
      createdBy: teacher.id,
      type: 'assignment',
      title: 'A1',
      dueDate: past,
      maxMarks: 100,
    });
    await db.Submission.create({
      assessmentId: a.id,
      studentId: s2.id,
      fileUrl: 'memory://s2',
      filePublicId: 's2',
      submittedAt: past,
      isLate: false,
      marks: 99,
      gradedAt: past,
    });

    const s1Res = await request
      .get('/api/v1/student/progress')
      .set('Authorization', `Bearer ${s1.token}`);
    expect(s1Res.status).toBe(200);
    expect(s1Res.body.overall.submissions).toEqual({
      dueSoFar: 1,
      submitted: 0,
      late: 0,
      missing: 1,
      averageMarksPct: null,
    });
  });
});

