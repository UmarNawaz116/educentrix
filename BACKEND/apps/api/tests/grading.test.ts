/**
 * Phase 5B Grading & Student Visibility tests (one it block per behaviour).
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
const missingUuid = '00000000-0000-4000-8000-000000000000';

describe('Phase 5B: Grading (PUT /api/v1/submissions/:id/grade)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function seedSubmission() {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const otherTeacher = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const peer = await createTestUser({ email: 's2@test.com', role: 'student' });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);
    await enrollStudent(peer.id, sectionId);

    const hw = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'HW1', dueDate: futureIso(), maxMarks: 100 });

    const sub = await request
      .post(`/api/v1/assessments/${hw.body.id}/submission`)
      .set('Authorization', `Bearer ${student.token}`)
      .attach('file', Buffer.from('%PDF-1.4'), { filename: 'hw.pdf', contentType: 'application/pdf' });

    return {
      admin,
      teacher,
      otherTeacher,
      student,
      peer,
      assessmentId: hw.body.id as string,
      submissionId: sub.body.id as string,
    };
  }

  it('returns 401 when unauthenticated', async () => {
    const res = await request.put(`/api/v1/submissions/${missingUuid}/grade`).send({ marks: 50 });
    expect(res.status).toBe(401);
  });

  it('returns 403 when called by a student', async () => {
    const { student, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${student.token}`)
      .send({ marks: 50 });
    expect(res.status).toBe(403);
  });

  it('returns 403 when called by a teacher who does not own the section', async () => {
    const { otherTeacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${otherTeacher.token}`)
      .send({ marks: 50 });
    expect(res.status).toBe(403);
  });

  it('returns 404 for nonexistent submission even for admin', async () => {
    const { admin } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${missingUuid}/grade`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ marks: 50 });
    expect(res.status).toBe(404);
  });

  it('grades submission successfully as owning teacher', async () => {
    const { teacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 88.5, feedback: 'Well structured' });
    expect(res.status).toBe(200);
    expect(Number(res.body.marks)).toBe(88.5);
    expect(res.body.feedback).toBe('Well structured');
    expect(res.body.gradedAt).toBeTruthy();
  });

  it('grades submission successfully as admin', async () => {
    const { admin, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ marks: 90 });
    expect(res.status).toBe(200);
    expect(Number(res.body.marks)).toBe(90);
  });

  it('rejects marks below 0 with 400', async () => {
    const { teacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: -1 });
    expect(res.status).toBe(400);
  });

  it('rejects marks above assessment maxMarks with 400', async () => {
    const { teacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 100.01 });
    expect(res.status).toBe(400);
  });

  it('rejects marks with 3 decimal places with 400', async () => {
    const { teacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 85.123 });
    expect(res.status).toBe(400);
  });

  it('rejects feedback exceeding 2000 characters with 400', async () => {
    const { teacher, submissionId } = await seedSubmission();
    const res = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 85, feedback: 'x'.repeat(2001) });
    expect(res.status).toBe(400);
  });

  it('hides marks and feedback from the student until gradedAt is set', async () => {
    const { student, assessmentId, submissionId } = await seedSubmission();
    // Simulate draft marks/feedback in DB while gradedAt is still NULL
    await testPool.query(
      `UPDATE "Submissions" SET marks = 77, feedback = 'draft' WHERE id = $1`,
      [submissionId],
    );

    const res = await request
      .get(`/api/v1/assessments/${assessmentId}/submission/me`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(res.status).toBe(200);
    expect(res.body.marks).toBeNull();
    expect(res.body.feedback).toBeNull();
  });

  it('shows marks and feedback to the student once gradedAt is set', async () => {
    const { teacher, student, assessmentId, submissionId } = await seedSubmission();
    await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 91, feedback: 'Great job' });

    const res = await request
      .get(`/api/v1/assessments/${assessmentId}/submission/me`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(res.status).toBe(200);
    expect(Number(res.body.marks)).toBe(91);
    expect(res.body.feedback).toBe('Great job');
  });

  it('prevents a student from seeing another student grade', async () => {
    const { teacher, peer, assessmentId, submissionId } = await seedSubmission();
    await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 95 });

    const peerMe = await request
      .get(`/api/v1/assessments/${assessmentId}/submission/me`)
      .set('Authorization', `Bearer ${peer.token}`);
    expect(peerMe.status).toBe(404);
  });

  it('allows regrading an already-graded submission', async () => {
    const { teacher, submissionId } = await seedSubmission();
    await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 70, feedback: 'Initial' });

    const regrade = await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 82.5, feedback: 'Revised' });
    expect(regrade.status).toBe(200);
    expect(Number(regrade.body.marks)).toBe(82.5);
    expect(regrade.body.feedback).toBe('Revised');
  });

  it('returns 409 when student attempts to resubmit after grading', async () => {
    const { teacher, student, assessmentId, submissionId } = await seedSubmission();
    await request
      .put(`/api/v1/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ marks: 80 });

    const resub = await request
      .post(`/api/v1/assessments/${assessmentId}/submission`)
      .set('Authorization', `Bearer ${student.token}`)
      .attach('file', Buffer.from('v2'), { filename: 'v2.txt', contentType: 'text/plain' });
    expect(resub.status).toBe(409);
  });
});

