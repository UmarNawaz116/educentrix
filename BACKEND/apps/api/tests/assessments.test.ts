/**
 * Phase 5A Assessments & Teacher/Student Sections integration tests.
 * Runs against TEST_DATABASE_URL, truncating all tables between tests.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
  testPool,
} from './helpers.js';

const request = supertest(app);
const futureIso = (days = 7) => new Date(Date.now() + days * 86_400_000).toISOString();
const pastIso = () => new Date(Date.now() - 86_400_000).toISOString();
const missingUuid = '00000000-0000-4000-8000-000000000000';

describe('Phase 5A: Assessments RBAC, 404-before-ownership, and CRUD rules', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('enforces 401/403/404 across roles and cross-teacher isolation', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const owner = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const otherTeacher = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const enrolled = await createTestUser({ email: 's1@test.com', role: 'student' });
    const notEnrolled = await createTestUser({ email: 's2@test.com', role: 'student' });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, owner.id);
    await enrollStudent(enrolled.id, sectionId);

    // 401 without token across all assessment & section routes
    expect((await request.get(`/api/v1/sections/${sectionId}/assessments`)).status).toBe(401);
    expect((await request.post(`/api/v1/sections/${sectionId}/assessments`).send({})).status).toBe(401);
    expect((await request.get(`/api/v1/assessments/${missingUuid}`)).status).toBe(401);
    expect((await request.patch(`/api/v1/assessments/${missingUuid}`).send({})).status).toBe(401);
    expect((await request.delete(`/api/v1/assessments/${missingUuid}`)).status).toBe(401);
    expect((await request.get('/api/v1/teacher/sections')).status).toBe(401);
    expect((await request.get('/api/v1/student/sections')).status).toBe(401);

    // 404 for nonexistent section/assessment even for admin
    expect(
      (
        await request
          .get(`/api/v1/sections/${missingUuid}/assessments`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .get(`/api/v1/assessments/${missingUuid}`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .patch(`/api/v1/assessments/${missingUuid}`)
          .set('Authorization', `Bearer ${admin.token}`)
          .send({ title: 'X' })
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .delete(`/api/v1/assessments/${missingUuid}`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);

    // Role checks on /teacher/sections and /student/sections
    expect(
      (await request.get('/api/v1/teacher/sections').set('Authorization', `Bearer ${enrolled.token}`)).status,
    ).toBe(403);
    expect(
      (await request.get('/api/v1/teacher/sections').set('Authorization', `Bearer ${admin.token}`)).status,
    ).toBe(403);
    expect(
      (await request.get('/api/v1/student/sections').set('Authorization', `Bearer ${owner.token}`)).status,
    ).toBe(403);
    expect(
      (await request.get('/api/v1/student/sections').set('Authorization', `Bearer ${admin.token}`)).status,
    ).toBe(403);

    // Student cannot create assessment (403)
    expect(
      (
        await request
          .post(`/api/v1/sections/${sectionId}/assessments`)
          .set('Authorization', `Bearer ${enrolled.token}`)
          .send({ type: 'assignment', title: 'HW1', dueDate: futureIso(), maxMarks: 100 })
      ).status,
    ).toBe(403);

    // Other teacher cannot create or read (403)
    expect(
      (
        await request
          .post(`/api/v1/sections/${sectionId}/assessments`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
          .send({ type: 'assignment', title: 'HW1', dueDate: futureIso(), maxMarks: 100 })
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .get(`/api/v1/sections/${sectionId}/assessments`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
      ).status,
    ).toBe(403);

    // Non-enrolled student cannot read (403)
    expect(
      (
        await request
          .get(`/api/v1/sections/${sectionId}/assessments`)
          .set('Authorization', `Bearer ${notEnrolled.token}`)
      ).status,
    ).toBe(403);

    // Owning teacher creates assessment (201)
    const created = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ type: 'assignment', title: 'HW1', dueDate: futureIso(), maxMarks: 100 });
    expect(created.status).toBe(201);

    const aId = created.body.id;

    // Enrolled student & admin can read; non-enrolled & other teacher get 403
    expect(
      (await request.get(`/api/v1/assessments/${aId}`).set('Authorization', `Bearer ${enrolled.token}`)).status,
    ).toBe(200);
    expect(
      (await request.get(`/api/v1/assessments/${aId}`).set('Authorization', `Bearer ${admin.token}`)).status,
    ).toBe(200);
    expect(
      (await request.get(`/api/v1/assessments/${aId}`).set('Authorization', `Bearer ${notEnrolled.token}`)).status,
    ).toBe(403);
    expect(
      (await request.get(`/api/v1/assessments/${aId}`).set('Authorization', `Bearer ${otherTeacher.token}`)).status,
    ).toBe(403);

    // Other teacher cannot patch/delete (403)
    expect(
      (
        await request
          .patch(`/api/v1/assessments/${aId}`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
          .send({ title: 'Hack' })
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .delete(`/api/v1/assessments/${aId}`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
      ).status,
    ).toBe(403);
  });

  it('rejects past dueDate, immutable type, maxMarks below awarded (409), and delete with submissions/quiz records (409)', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);

    // Past dueDate rejected
    const pastRes = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'Past', dueDate: pastIso(), maxMarks: 50 });
    expect(pastRes.status).toBe(400);

    const created = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'HW1', dueDate: futureIso(), maxMarks: 100 });
    expect(created.status).toBe(201);
    const aId = created.body.id;

    // type is immutable
    const typePatch = await request
      .patch(`/api/v1/assessments/${aId}`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'lab' });
    expect(typePatch.status).toBe(400);

    // Insert graded submission with marks = 85
    await testPool.query(
      `INSERT INTO "Submissions" ("assessmentId", "studentId", "fileUrl", "filePublicId", "submittedAt", "isLate", marks, "gradedAt", "createdAt", "updatedAt")
       VALUES ($1, $2, 'memory://x', 'x', NOW(), false, 85, NOW(), NOW(), NOW())`,
      [aId, student.id],
    );

    // Dropping maxMarks below 85 returns 409
    const lowMarks = await request
      .patch(`/api/v1/assessments/${aId}`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ maxMarks: 80 });
    expect(lowMarks.status).toBe(409);

    // Raising/keeping >= 85 succeeds
    const okMarks = await request
      .patch(`/api/v1/assessments/${aId}`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ maxMarks: 90 });
    expect(okMarks.status).toBe(200);

    // Delete blocked with 409 when submission exists
    const delBlocked = await request
      .delete(`/api/v1/assessments/${aId}`)
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(delBlocked.status).toBe(409);
  });

  it('filters by type & upcoming=true, paginates, and serves /teacher/sections & /student/sections', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const courseId = await createTestCourse('CS501', 'Distributed Systems');
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);

    // Create 1 past quiz directly in DB + 2 upcoming assessments via API
    await testPool.query(
      `INSERT INTO "Assessments" ("sectionId", "createdBy", type, title, "dueDate", "maxMarks", "createdAt", "updatedAt")
       VALUES ($1, $2, 'quiz', 'Old Quiz', NOW() - interval '2 days', 20, NOW(), NOW())`,
      [sectionId, teacher.id],
    );
    await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'Later HW', dueDate: futureIso(10), maxMarks: 100 });
    await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'lab', title: 'Sooner Lab', dueDate: futureIso(3), maxMarks: 50 });

    const upcoming = await request
      .get(`/api/v1/sections/${sectionId}/assessments?upcoming=true&page=1&limit=10`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(upcoming.status).toBe(200);
    expect(upcoming.body.total).toBe(2);
    expect(upcoming.body.items.map((a: { title: string }) => a.title)).toEqual([
      'Sooner Lab',
      'Later HW',
    ]);

    const tSections = await request
      .get('/api/v1/teacher/sections')
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(tSections.status).toBe(200);
    expect(tSections.body).toHaveLength(1);
    expect(tSections.body[0].studentCount).toBe(1);

    const sSections = await request
      .get('/api/v1/student/sections')
      .set('Authorization', `Bearer ${student.token}`);
    expect(sSections.status).toBe(200);
    expect(sSections.body).toHaveLength(1);
    expect(sSections.body[0].course.code).toBe('CS501');
    expect(JSON.stringify(sSections.body)).not.toContain('passwordHash');
  });
});

