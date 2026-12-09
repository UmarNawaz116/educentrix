/**
 * Phase 5B Participation Scores tests (one it block per behaviour).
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
const missingUuid = '00000000-0000-4000-8000-000000000000';
const MONDAY = '2026-11-30'; // Monday in UTC
const TUESDAY = '2026-12-01'; // Tuesday in UTC

describe('Phase 5B: Participation (/api/v1/sections/:sectionId/participation)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function seedSection() {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const otherTeacher = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const s1 = await createTestUser({ email: 's1@test.com', role: 'student' });
    const outsider = await createTestUser({ email: 'out@test.com', role: 'student' });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(s1.id, sectionId);
    return { admin, teacher, otherTeacher, s1, outsider, sectionId };
  }

  it('returns 401 when unauthenticated on PUT and GET', async () => {
    expect((await request.put(`/api/v1/sections/${missingUuid}/participation`).send({})).status).toBe(401);
    expect((await request.get(`/api/v1/sections/${missingUuid}/participation?weekStart=${MONDAY}`)).status).toBe(401);
  });

  it('returns 403 when a student calls PUT or GET', async () => {
    const { s1, sectionId } = await seedSection();
    expect(
      (
        await request
          .put(`/api/v1/sections/${sectionId}/participation`)
          .set('Authorization', `Bearer ${s1.token}`)
          .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 80 }] })
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .get(`/api/v1/sections/${sectionId}/participation?weekStart=${MONDAY}`)
          .set('Authorization', `Bearer ${s1.token}`)
      ).status,
    ).toBe(403);
  });

  it('returns 403 for cross-teacher on PUT and GET', async () => {
    const { otherTeacher, s1, sectionId } = await seedSection();
    expect(
      (
        await request
          .put(`/api/v1/sections/${sectionId}/participation`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
          .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 80 }] })
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .get(`/api/v1/sections/${sectionId}/participation?weekStart=${MONDAY}`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
      ).status,
    ).toBe(403);
  });

  it('returns 404 for nonexistent section even for admin', async () => {
    const { admin, s1 } = await seedSection();
    expect(
      (
        await request
          .put(`/api/v1/sections/${missingUuid}/participation`)
          .set('Authorization', `Bearer ${admin.token}`)
          .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 80 }] })
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .get(`/api/v1/sections/${missingUuid}/participation?weekStart=${MONDAY}`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
  });

  it('rejects a non-Monday weekStart with 400', async () => {
    const { teacher, s1, sectionId } = await seedSection();
    const res = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ weekStart: TUESDAY, scores: [{ studentId: s1.id, score: 80 }] });
    expect(res.status).toBe(400);
  });

  it('rejects scores arrays exceeding 500 items with 400', async () => {
    const { teacher, s1, sectionId } = await seedSection();
    const tooMany = Array.from({ length: 501 }, () => ({ studentId: s1.id, score: 80 }));
    const res = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ weekStart: MONDAY, scores: tooMany });
    expect(res.status).toBe(400);
  });

  it('rejects scores outside 0-100 with 400', async () => {
    const { teacher, s1, sectionId } = await seedSection();
    const res = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 101 }] });
    expect(res.status).toBe(400);
  });

  it('rolls back entire transaction when a non-enrolled student is included', async () => {
    const { teacher, s1, outsider, sectionId } = await seedSection();
    const res = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        weekStart: MONDAY,
        scores: [
          { studentId: s1.id, score: 90 },
          { studentId: outsider.id, score: 80 },
        ],
      });
    expect(res.status).toBe(400);

    const count = await testPool.query(`SELECT count(*)::int AS cnt FROM "ParticipationScores"`);
    expect(count.rows[0].cnt).toBe(0);
  });

  it('upserts participation scores idempotently and returns them via GET', async () => {
    const { teacher, s1, sectionId } = await seedSection();
    const first = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 75 }] });
    expect(first.status).toBe(200);

    const second = await request
      .put(`/api/v1/sections/${sectionId}/participation`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ weekStart: MONDAY, scores: [{ studentId: s1.id, score: 92 }] });
    expect(second.status).toBe(200);
    expect(second.body[0].score).toBe(92);

    const getRes = await request
      .get(`/api/v1/sections/${sectionId}/participation?weekStart=${MONDAY}`)
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body).toHaveLength(1);
    expect(getRes.body[0].score).toBe(92);
    expect(getRes.body[0].enteredBy).toBe(teacher.id);
  });
});

