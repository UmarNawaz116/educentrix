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

describe('Phase 6 Stage 5: Risk API Security', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function createSnapshot(studentId: string) {
    return db.RiskSnapshot.create({
      studentId,
      weekStart: '2026-12-14',
      label: 'low',
      submissionRate: 90,
      lateSubmissionRate: 5,
      missedQuizzes: 0,
      quizPerformance: 85,
      assignmentMarks: 90,
      participationScore: 80,
    });
  }

  it('rejects unauthenticated section risk requests', async () => {
    const res = await request.get(
      '/api/v1/sections/00000000-0000-4000-8000-000000000001/risk',
    );

    expect(res.status).toBe(401);
  });

  it('allows admin to retrieve section risk', async () => {
    const admin = await createTestUser({
      email: 'security_admin@test.com',
      role: 'admin',
    });

    const teacher = await createTestUser({
      email: 'security_admin_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'security_admin_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);
    await createSnapshot(student.id);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].studentId).toBe(student.id);
  });

  it('allows admin to retrieve enrolled student risk details', async () => {
    const admin = await createTestUser({
      email: 'security_details_admin@test.com',
      role: 'admin',
    });

    const teacher = await createTestUser({
      email: 'security_details_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'security_details_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);
    await createSnapshot(student.id);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk/${student.id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.studentId).toBe(student.id);
  });

  it('prevents another teacher from viewing student risk details', async () => {
    const owner = await createTestUser({
      email: 'security_detail_owner@test.com',
      role: 'teacher',
    });

    const otherTeacher = await createTestUser({
      email: 'security_detail_other@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'security_detail_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, owner.id);

    await enrollStudent(student.id, sectionId);
    await createSnapshot(student.id);

    const res = await request
      .get(`/api/v1/sections/${sectionId}/risk/${student.id}`)
      .set('Authorization', `Bearer ${otherTeacher.token}`);

    expect(res.status).toBe(403);
  });

  it('returns 404 when teacher requests a non-existent section', async () => {
    const teacher = await createTestUser({
      email: 'security_missing_section@test.com',
      role: 'teacher',
    });

    const res = await request
      .get('/api/v1/sections/00000000-0000-4000-8000-000000000001/risk')
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(res.status).toBe(404);
  });

  it('rejects admin access to student-only risk endpoints', async () => {
    const admin = await createTestUser({
      email: 'security_student_only_admin@test.com',
      role: 'admin',
    });

    const latest = await request
      .get('/api/v1/student/risk')
      .set('Authorization', `Bearer ${admin.token}`);

    const history = await request
      .get('/api/v1/student/risk/history')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(latest.status).toBe(403);
    expect(history.status).toBe(403);
  });
});
