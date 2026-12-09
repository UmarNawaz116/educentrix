/**
 * Phase 5A Submissions & File Upload integration tests.
 * Runs against TEST_DATABASE_URL using InMemoryStorageService (no network).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import db from '../src/db/models/index.js';
import {
  getStorageService,
  InMemoryStorageService,
} from '../src/services/storage/index.js';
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

describe('Phase 5A: Submissions, storage cleanup, isLate, resubmission, and roster', () => {
  let memStorage: InMemoryStorageService;

  beforeEach(async () => {
    await truncateAll();
    const svc = getStorageService();
    expect(svc).toBeInstanceOf(InMemoryStorageService);
    memStorage = svc as InMemoryStorageService;
    memStorage.clear();
  });

  async function seedSectionWithUsers() {
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });
    const s1 = await createTestUser({ email: 's1@test.com', role: 'student' });
    const s2 = await createTestUser({ email: 's2@test.com', role: 'student' });
    const outsider = await createTestUser({ email: 'outsider@test.com', role: 'student' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(s1.id, sectionId);
    await enrollStudent(s2.id, sectionId);
    return { teacher, s1, s2, outsider, sectionId };
  }

  it('enforces 401/403/404 across submission routes and rejects quiz/reading with 409 NOT_SUBMITTABLE', async () => {
    const { teacher, s1, outsider, sectionId } = await seedSectionWithUsers();
    const missingUuid = '00000000-0000-4000-8000-000000000000';

    // 401 without token
    expect((await request.post(`/api/v1/assessments/${missingUuid}/submission`)).status).toBe(401);
    expect((await request.get(`/api/v1/assessments/${missingUuid}/submission/me`)).status).toBe(401);
    expect((await request.get(`/api/v1/assessments/${missingUuid}/submissions`)).status).toBe(401);

    // 404 on nonexistent assessment
    expect(
      (
        await request
          .get(`/api/v1/assessments/${missingUuid}/submission/me`)
          .set('Authorization', `Bearer ${s1.token}`)
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .get(`/api/v1/assessments/${missingUuid}/submissions`)
          .set('Authorization', `Bearer ${teacher.token}`)
      ).status,
    ).toBe(404);

    // quiz and reading both return 409 NOT_SUBMITTABLE
    for (const type of ['quiz', 'reading'] as const) {
      const nonSubRes = await request
        .post(`/api/v1/sections/${sectionId}/assessments`)
        .set('Authorization', `Bearer ${teacher.token}`)
        .send({ type, title: `${type} 1`, dueDate: futureIso(), maxMarks: 20 });

      const submitRes = await request
        .post(`/api/v1/assessments/${nonSubRes.body.id}/submission`)
        .set('Authorization', `Bearer ${s1.token}`)
        .attach('file', Buffer.from('%PDF-1.4'), {
          filename: 'ans.pdf',
          contentType: 'application/pdf',
        });
      expect(submitRes.status).toBe(409);
      expect(submitRes.body.error.code).toBe('NOT_SUBMITTABLE');
    }

    const hwRes = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'HW 1', dueDate: futureIso(), maxMarks: 100 });

    // Teacher cannot submit (403); non-enrolled student cannot submit or read /submission/me (403)
    const teacherSub = await request
      .post(`/api/v1/assessments/${hwRes.body.id}/submission`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .attach('file', Buffer.from('%PDF-1.4'), {
        filename: 'ans.pdf',
        contentType: 'application/pdf',
      });
    expect(teacherSub.status).toBe(403);

    const outsiderSub = await request
      .post(`/api/v1/assessments/${hwRes.body.id}/submission`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .attach('file', Buffer.from('%PDF-1.4'), {
        filename: 'ans.pdf',
        contentType: 'application/pdf',
      });
    expect(outsiderSub.status).toBe(403);

    const outsiderMe = await request
      .get(`/api/v1/assessments/${hwRes.body.id}/submission/me`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(outsiderMe.status).toBe(403);
  });

  it('rejects invalid file type (400) and >10 MB file (413)', async () => {
    const { teacher, s1, sectionId } = await seedSectionWithUsers();
    const hwRes = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'lab', title: 'Lab 1', dueDate: futureIso(), maxMarks: 50 });

    const badType = await request
      .post(`/api/v1/assessments/${hwRes.body.id}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', Buffer.from('MZ'), {
        filename: 'malware.exe',
        contentType: 'application/octet-stream',
      });
    expect(badType.status).toBe(400);
    expect(badType.body.error.code).toBe('INVALID_FILE_TYPE');

    const oversized = Buffer.alloc(10 * 1024 * 1024 + 1024, 0x41);
    const tooBig = await request
      .post(`/api/v1/assessments/${hwRes.body.id}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', oversized, {
        filename: 'huge.pdf',
        contentType: 'application/pdf',
      });
    expect(tooBig.status).toBe(413);
    expect(tooBig.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('computes isLate on server, ignores client-sent isLate/submittedAt, and preserves isLate when dueDate changes', async () => {
    const { teacher, s1, s2, sectionId } = await seedSectionWithUsers();

    // On-time assignment
    const futureHw = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'OnTime HW', dueDate: futureIso(5), maxMarks: 100 });

    const onTimeSub = await request
      .post(`/api/v1/assessments/${futureHw.body.id}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .field('isLate', 'true')
      .field('submittedAt', '2099-01-01T00:00:00Z')
      .attach('file', Buffer.from('hello'), { filename: 'work.txt', contentType: 'text/plain' });

    expect(onTimeSub.status).toBe(201);
    expect(onTimeSub.body.isLate).toBe(false);

    // Past-due assignment (inserted directly with past dueDate)
    const pastAssess = await testPool.query<{ id: string }>(
      `INSERT INTO "Assessments" ("sectionId", "createdBy", type, title, "dueDate", "maxMarks", "createdAt", "updatedAt")
       VALUES ($1, $2, 'assignment', 'Past Due HW', NOW() - interval '1 day', 100, NOW(), NOW())
       RETURNING id`,
      [sectionId, teacher.id],
    );

    const lateSub = await request
      .post(`/api/v1/assessments/${pastAssess.rows[0].id}/submission`)
      .set('Authorization', `Bearer ${s2.token}`)
      .field('isLate', 'false')
      .field('submittedAt', '2020-01-01T00:00:00Z')
      .attach('file', Buffer.from('late work'), { filename: 'late.txt', contentType: 'text/plain' });

    expect(lateSub.status).toBe(201);
    expect(lateSub.body.isLate).toBe(true);

    // Extending dueDate does NOT change isLate of existing late submission
    const patchDue = await request
      .patch(`/api/v1/assessments/${pastAssess.rows[0].id}`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ dueDate: futureIso(14) });
    expect(patchDue.status).toBe(200);

    const meAfter = await request
      .get(`/api/v1/assessments/${pastAssess.rows[0].id}/submission/me`)
      .set('Authorization', `Bearer ${s2.token}`);
    expect(meAfter.status).toBe(200);
    expect(meAfter.body.isLate).toBe(true);
  });

  it('resubmits before grading (deletes old file), blocks resubmit after grading (409), and cleans up on DB failure', async () => {
    const { teacher, s1, sectionId } = await seedSectionWithUsers();
    const hw = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'HW', dueDate: futureIso(), maxMarks: 100 });
    const aId = hw.body.id;

    // 1. Initial upload
    const sub1 = await request
      .post(`/api/v1/assessments/${aId}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', Buffer.from('v1'), { filename: 'v1.txt', contentType: 'text/plain' });
    expect(sub1.status).toBe(201);
    const firstPublicId = sub1.body.filePublicId;
    expect(memStorage.files.has(firstPublicId)).toBe(true);

    // 2. Resubmit before grading -> old file removed
    const sub2 = await request
      .post(`/api/v1/assessments/${aId}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', Buffer.from('v2'), { filename: 'v2.txt', contentType: 'text/plain' });
    expect(sub2.status).toBe(200);
    const secondPublicId = sub2.body.filePublicId;
    expect(memStorage.files.has(firstPublicId)).toBe(false);
    expect(memStorage.files.has(secondPublicId)).toBe(true);

    // 3. Mark graded -> resubmit returns 409 and does NOT leave orphan upload
    await testPool.query(
      `UPDATE "Submissions" SET marks = 92, "gradedAt" = NOW() WHERE id = $1`,
      [sub2.body.id],
    );
    const sub3 = await request
      .post(`/api/v1/assessments/${aId}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', Buffer.from('v3'), { filename: 'v3.txt', contentType: 'text/plain' });
    expect(sub3.status).toBe(409);
    expect(memStorage.files.size).toBe(1);
    expect(memStorage.files.has(secondPublicId)).toBe(true);

    // 4. Simulate DB write failure on a fresh lab -> uploaded file is cleaned up
    const lab = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'lab', title: 'Lab Fail', dueDate: futureIso(), maxMarks: 50 });

    const createSpy = vi
      .spyOn(db.Submission, 'create')
      .mockRejectedValueOnce(new Error('Simulated DB failure'));

    const failRes = await request
      .post(`/api/v1/assessments/${lab.body.id}/submission`)
      .set('Authorization', `Bearer ${s1.token}`)
      .attach('file', Buffer.from('orphan'), { filename: 'orphan.txt', contentType: 'text/plain' });
    expect(failRes.status).toBe(500);
    expect(memStorage.files.size).toBe(1); // still only secondPublicId from earlier
    createSpy.mockRestore();
  });

  it('returns teacher roster with submitted/late/missing/graded statuses and isolates students', async () => {
    const { teacher, s1, s2, sectionId } = await seedSectionWithUsers();
    const s3 = await createTestUser({ email: 's3@test.com', role: 'student' });
    const s4 = await createTestUser({ email: 's4@test.com', role: 'student' });
    await enrollStudent(s3.id, sectionId);
    await enrollStudent(s4.id, sectionId);

    const hw = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'Roster HW', dueDate: futureIso(), maxMarks: 100 });
    const aId = hw.body.id;

    // s1: submitted, s2: graded, s3: late, s4: missing
    await testPool.query(
      `INSERT INTO "Submissions" ("assessmentId", "studentId", "fileUrl", "filePublicId", "submittedAt", "isLate", marks, "gradedAt", "createdAt", "updatedAt")
       VALUES
         ($1, $2, 'memory://1', '1', NOW(), false, NULL, NULL, NOW(), NOW()),
         ($1, $3, 'memory://2', '2', NOW(), false, 95, NOW(), NOW(), NOW()),
         ($1, $4, 'memory://3', '3', NOW(), true, NULL, NULL, NOW(), NOW())`,
      [aId, s1.id, s2.id, s3.id],
    );

    // Student cannot view full submissions roster (403)
    const stuRoster = await request
      .get(`/api/v1/assessments/${aId}/submissions`)
      .set('Authorization', `Bearer ${s1.token}`);
    expect(stuRoster.status).toBe(403);

    // Student s4 (who has not submitted) gets 404 on /submission/me and cannot see s1/s2/s3 submissions
    const s4Me = await request
      .get(`/api/v1/assessments/${aId}/submission/me`)
      .set('Authorization', `Bearer ${s4.token}`);
    expect(s4Me.status).toBe(404);

    // Teacher sees all 4 statuses
    const roster = await request
      .get(`/api/v1/assessments/${aId}/submissions`)
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(roster.status).toBe(200);
    expect(roster.body).toHaveLength(4);

    const statusByEmail = Object.fromEntries(
      roster.body.map((r: { email: string; status: string }) => [r.email, r.status]),
    );
    expect(statusByEmail).toEqual({
      's1@test.com': 'submitted',
      's2@test.com': 'graded',
      's3@test.com': 'late',
      's4@test.com': 'missing',
    });
  });
});

