/**
 * Phase 5B Quiz Records tests (one it block per behaviour).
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

describe('Phase 5B: Quiz Records (/api/v1/assessments/:id/quiz-records)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function seedQuiz() {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const otherTeacher = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const s1 = await createTestUser({ email: 's1@test.com', role: 'student' });
    const s2 = await createTestUser({ email: 's2@test.com', role: 'student' });
    const outsider = await createTestUser({ email: 'out@test.com', role: 'student' });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(s1.id, sectionId);
    await enrollStudent(s2.id, sectionId);

    const quiz = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'quiz', title: 'Quiz 1', dueDate: futureIso(), maxMarks: 20 });

    const hw = await request
      .post(`/api/v1/sections/${sectionId}/assessments`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({ type: 'assignment', title: 'HW 1', dueDate: futureIso(), maxMarks: 100 });

    return {
      admin,
      teacher,
      otherTeacher,
      s1,
      s2,
      outsider,
      quizId: quiz.body.id as string,
      hwId: hw.body.id as string,
    };
  }

  it('returns 401 when unauthenticated on PUT and GET', async () => {
    expect((await request.put(`/api/v1/assessments/${missingUuid}/quiz-records`).send([])).status).toBe(401);
    expect((await request.get(`/api/v1/assessments/${missingUuid}/quiz-records`)).status).toBe(401);
  });

  it('returns 403 when a student calls PUT', async () => {
    const { s1, quizId } = await seedQuiz();
    const res = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${s1.token}`)
      .send([{ studentId: s1.id, attended: true, score: 15 }]);
    expect(res.status).toBe(403);
  });

  it('returns 403 for cross-teacher on PUT and GET', async () => {
    const { otherTeacher, s1, quizId } = await seedQuiz();
    const putRes = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${otherTeacher.token}`)
      .send([{ studentId: s1.id, attended: true, score: 15 }]);
    expect(putRes.status).toBe(403);

    const getRes = await request
      .get(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${otherTeacher.token}`);
    expect(getRes.status).toBe(403);
  });

  it('returns 403 for a non-enrolled student on GET', async () => {
    const { outsider, quizId } = await seedQuiz();
    const res = await request
      .get(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(res.status).toBe(403);
  });

  it('returns 404 for nonexistent assessment even for admin', async () => {
    const { admin, s1 } = await seedQuiz();
    expect(
      (
        await request
          .put(`/api/v1/assessments/${missingUuid}/quiz-records`)
          .set('Authorization', `Bearer ${admin.token}`)
          .send([{ studentId: s1.id, attended: true, score: 10 }])
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .get(`/api/v1/assessments/${missingUuid}/quiz-records`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
  });

  it('rejects non-quiz assessment with 409', async () => {
    const { teacher, s1, hwId } = await seedQuiz();
    const res = await request
      .put(`/api/v1/assessments/${hwId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([{ studentId: s1.id, attended: true, score: 10 }]);
    expect(res.status).toBe(409);
  });

  it('rejects arrays exceeding 500 items with 400', async () => {
    const { teacher, s1, quizId } = await seedQuiz();
    const tooMany = Array.from({ length: 501 }, () => ({
      studentId: s1.id,
      attended: true,
      score: 10,
    }));
    const res = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send(tooMany);
    expect(res.status).toBe(400);
  });

  it('rejects attended=false with a non-null score with 400', async () => {
    const { teacher, s1, quizId } = await seedQuiz();
    const res = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([{ studentId: s1.id, attended: false, score: 5 }]);
    expect(res.status).toBe(400);
  });

  it('rolls back entire batch when a non-enrolled student is included', async () => {
    const { teacher, s1, outsider, quizId } = await seedQuiz();
    const res = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([
        { studentId: s1.id, attended: true, score: 18 },
        { studentId: outsider.id, attended: true, score: 15 },
      ]);
    expect(res.status).toBe(400);

    const count = await testPool.query(`SELECT count(*)::int AS cnt FROM "QuizRecords"`);
    expect(count.rows[0].cnt).toBe(0);
  });

  it('rolls back entire batch when any score exceeds maxMarks', async () => {
    const { teacher, s1, s2, quizId } = await seedQuiz();
    const res = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([
        { studentId: s1.id, attended: true, score: 18 },
        { studentId: s2.id, attended: true, score: 25 },
      ]);
    expect(res.status).toBe(400);

    const count = await testPool.query(`SELECT count(*)::int AS cnt FROM "QuizRecords"`);
    expect(count.rows[0].cnt).toBe(0);
  });

  it('bulk upserts quiz records idempotently for owning teacher', async () => {
    const { teacher, s1, s2, quizId } = await seedQuiz();
    const first = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([
        { studentId: s1.id, attended: true, score: 16 },
        { studentId: s2.id, attended: false, score: null },
      ]);
    expect(first.status).toBe(200);
    expect(first.body).toHaveLength(2);

    const second = await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([{ studentId: s1.id, attended: true, score: 19 }]);
    expect(second.status).toBe(200);
    expect(Number(second.body[0].score)).toBe(19);
  });

  it('allows a student to read only their own quiz record', async () => {
    const { teacher, s1, s2, quizId } = await seedQuiz();
    await request
      .put(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .send([{ studentId: s1.id, attended: true, score: 17 }]);

    const s1Res = await request
      .get(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${s1.token}`);
    expect(s1Res.status).toBe(200);
    expect(s1Res.body.studentId).toBe(s1.id);
    expect(Number(s1Res.body.score)).toBe(17);

    // s2 has no record yet -> 404 (cannot see s1's row)
    const s2Res = await request
      .get(`/api/v1/assessments/${quizId}/quiz-records`)
      .set('Authorization', `Bearer ${s2.token}`);
    expect(s2Res.status).toBe(404);
  });
});

