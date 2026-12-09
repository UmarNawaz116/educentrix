import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import db from '../src/db/models/index.js';

import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

const request = supertest(app);

async function createSnapshot(
  studentId: string,
  weekStart: string,
  participationScore = 80,
) {
  return db.RiskSnapshot.create({
    studentId,
    weekStart,
    label: participationScore <= 40 ? 'medium' : 'low',
    submissionRate: 100,
    lateSubmissionRate: 0,
    missedQuizzes: 0,
    quizPerformance: 100,
    assignmentMarks: 100,
    participationScore,
  });
}

describe('Phase 6 Stage 3D: Risk API Integration', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('returns 401 for unauthenticated student risk requests', async () => {
    const res = await request.get('/api/v1/student/risk');

    expect(res.status).toBe(401);
  });

  it('returns 403 when a teacher accesses student risk endpoints', async () => {
    const teacher = await createTestUser({
      email: 'teacher1@test.com',
      role: 'teacher',
    });

    const res = await request
      .get('/api/v1/student/risk')
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(res.status).toBe(403);
  });

  it('returns only the authenticated student latest snapshot', async () => {
    const student = await createTestUser({
      email: 'student1@test.com',
      role: 'student',
    });

    const anotherStudent = await createTestUser({
      email: 'student2@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 80);
    await createSnapshot(anotherStudent.id, '2026-12-07', 20);

    const res = await request
      .get('/api/v1/student/risk')
      .set('Authorization', `Bearer ${student.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.studentId).toBe(student.id);
    expect(res.body.data.participationScore).toBe('80.00');
  });

  it('returns an empty history for a student without snapshots', async () => {
    const student = await createTestUser({
      email: 'empty_history@test.com',
      role: 'student',
    });

    const res = await request
      .get('/api/v1/student/risk/history')
      .set('Authorization', `Bearer ${student.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('returns weekly risk history in descending date order', async () => {
    const student = await createTestUser({
      email: 'history@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-11-30');
    await createSnapshot(student.id, '2026-12-07');
    await createSnapshot(student.id, '2026-12-14');

    const res = await request
      .get('/api/v1/student/risk/history')
      .set('Authorization', `Bearer ${student.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);

    expect(res.body.data.map(
      (item: { weekStart: string }) => item.weekStart,
    )).toEqual([
      '2026-12-14',
      '2026-12-07',
      '2026-11-30',
    ]);
  });

  it('returns 403 when a student accesses section risk', async () => {
    const student = await createTestUser({
      email: 'section_student@test.com',
      role: 'student',
    });

    const res = await request
      .get('/api/v1/sections/00000000-0000-4000-8000-000000000001/risk')
      .set('Authorization', `Bearer ${student.token}`);

    expect(res.status).toBe(403);
  });

  it('prevents a teacher from accessing another teacher section', async () => {
    const owner = await createTestUser({
      email: 'owner@test.com',
      role: 'teacher',
    });

    const unauthorizedTeacher = await createTestUser({
      email: 'other_teacher@test.com',
      role: 'teacher',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, owner.id);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk`)
      .set('Authorization', `Bearer ${unauthorizedTeacher.token}`);

    expect(res.status).toBe(403);
  });

  it('returns latest risk snapshots for enrolled students in a section', async () => {
    const teacher = await createTestUser({
      email: 'section_owner@test.com',
      role: 'teacher',
    });

    const student1 = await createTestUser({
      email: 'section_s1@test.com',
      role: 'student',
    });

    const student2 = await createTestUser({
      email: 'section_s2@test.com',
      role: 'student',
    });

    const outsider = await createTestUser({
      email: 'section_outsider@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student1.id, sectionId);
    await enrollStudent(student2.id, sectionId);

    await createSnapshot(student1.id, '2026-12-07', 80);
    await createSnapshot(student1.id, '2026-12-14', 60);
    await createSnapshot(student2.id, '2026-12-14', 90);
    await createSnapshot(outsider.id, '2026-12-14', 20);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk`)
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);

    const firstStudent = res.body.data.find(
      (item: { studentId: string }) => item.studentId === student1.id,
    );

    expect(firstStudent.weekStart).toBe('2026-12-14');
  });

  it('returns risk details for an enrolled student', async () => {
    const teacher = await createTestUser({
      email: 'details_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'details_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);
    await createSnapshot(student.id, '2026-12-14', 80);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk/${student.id}`)
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.studentId).toBe(student.id);
    expect(res.body.data.weekStart).toBe('2026-12-14');
  });

  it('does not allow querying a student outside the section', async () => {
    const teacher = await createTestUser({
      email: 'security_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'outside_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await createSnapshot(student.id, '2026-12-14');

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk/${student.id}`)
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(res.status).toBe(404);
  });
});
