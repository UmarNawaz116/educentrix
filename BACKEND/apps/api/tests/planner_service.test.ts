import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { Op, QueryTypes } from 'sequelize';
import app from '../src/app.js';
import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';
import plannerService from '../src/modules/planner/planner.service.js';
import { createTestUser, testPool, truncateAll } from './helpers.js';

const request = supertest(app);
const startAt = '2026-06-01T09:00:00.000Z';
const endAt = '2026-06-01T10:00:00.000Z';
let userCounter = 0;

async function createStudent(emailPrefix = 'planner_student') {
  const student = await createTestUser({
    email: `${emailPrefix}_${Date.now()}_${userCounter++}@test.com`,
    role: 'student',
  });
  await db.GamificationProfile.create({ userId: student.id });
  return student;
}

async function createBlock(token: string, overrides: Record<string, unknown> = {}) {
  return request
    .post('/api/v1/planner')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Read chapter', startAt, endAt, ...overrides });
}

describe('Study Planner Engine', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('creates a planner block for the authenticated student', async () => {
    const student = await createStudent();
    const response = await createBlock(student.token);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      userId: student.id,
      title: 'Read chapter',
      isCompleted: false,
      completedAt: null,
    });
    expect(response.body.id).toBeTruthy();
  });

  it('rejects unauthenticated and teacher access', async () => {
    expect((await request.get('/api/v1/planner')).status).toBe(401);
    const teacher = await createTestUser({
      email: `planner_teacher_${Date.now()}@test.com`,
      role: 'teacher',
    });
    expect((await request.get('/api/v1/planner')
      .set('Authorization', `Bearer ${teacher.token}`)).status).toBe(403);
  });

  it('rejects empty titles, supplied user IDs, invalid timestamps, and invalid UUIDs', async () => {
    const student = await createStudent();
    expect((await createBlock(student.token, { title: '   ' })).status).toBe(400);
    expect((await createBlock(student.token, { userId: '00000000-0000-4000-8000-000000000001' })).status).toBe(400);
    expect((await createBlock(student.token, { startAt: 'tomorrow' })).status).toBe(400);
    expect((await request.get('/api/v1/planner/not-a-uuid')
      .set('Authorization', `Bearer ${student.token}`)).status).toBe(400);
  });

  it('rejects reversed and out-of-bounds durations', async () => {
    const student = await createStudent();
    expect((await createBlock(student.token, {
      startAt: endAt,
      endAt: startAt,
    })).status).toBe(400);
    expect((await createBlock(student.token, {
      startAt,
      endAt: '2026-06-03T10:00:00.000Z',
    })).status).toBe(400);
    expect((await createBlock(student.token, {
      startAt,
      endAt: '2026-06-01T09:00:30.000Z',
    })).status).toBe(400);
  });

  it('updates pending blocks while preserving unspecified fields', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const response = await request
      .patch(`/api/v1/planner/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`)
      .send({ title: 'Review notes' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ title: 'Review notes', startAt, endAt });
  });

  it('rejects updates and deletion of completed blocks', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    await request.post(`/api/v1/planner/${created.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);

    const update = await request.patch(`/api/v1/planner/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`)
      .send({ title: 'Changed' });
    const deletion = await request.delete(`/api/v1/planner/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`);

    expect(update.status).toBe(409);
    expect(update.body.error.code).toBe('ALREADY_COMPLETED');
    expect(deletion.status).toBe(409);
  });

  it('deletes an owned pending block', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const deletion = await request.delete(`/api/v1/planner/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`);

    expect(deletion.status).toBe(204);
    expect(await db.PlannerBlock.count({ where: { id: created.body.id } })).toBe(0);
  });

  it('enforces ownership for reads, updates, deletes, and completion', async () => {
    const owner = await createStudent('planner_owner');
    const other = await createStudent('planner_other');
    const created = await createBlock(owner.token);
    const id = created.body.id as string;

    expect((await request.get(`/api/v1/planner/${id}`)
      .set('Authorization', `Bearer ${other.token}`)).status).toBe(404);
    expect((await request.patch(`/api/v1/planner/${id}`)
      .set('Authorization', `Bearer ${other.token}`).send({ title: 'No' })).status).toBe(404);
    expect((await request.delete(`/api/v1/planner/${id}`)
      .set('Authorization', `Bearer ${other.token}`)).status).toBe(404);
    expect((await request.post(`/api/v1/planner/${id}/complete`)
      .set('Authorization', `Bearer ${other.token}`)).status).toBe(404);
  });

  it('lists only owned blocks with date and completion filters in stable order', async () => {
    const student = await createStudent();
    const first = await createBlock(student.token, {
      startAt: '2026-06-01T09:00:00.000Z',
      endAt: '2026-06-01T10:00:00.000Z',
    });
    const second = await createBlock(student.token, {
      startAt: '2026-06-02T09:00:00.000Z',
      endAt: '2026-06-02T10:00:00.000Z',
    });
    const outsider = await createStudent('planner_outsider');
    await createBlock(outsider.token, {
      startAt: '2026-06-01T09:30:00.000Z',
      endAt: '2026-06-01T10:30:00.000Z',
    });
    await request.post(`/api/v1/planner/${first.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);

    const all = await request.get('/api/v1/planner?from=2026-06-01&to=2026-06-02')
      .set('Authorization', `Bearer ${student.token}`);
    const completed = await request.get('/api/v1/planner?completed=true')
      .set('Authorization', `Bearer ${student.token}`);
    const pending = await request.get('/api/v1/planner?completed=false')
      .set('Authorization', `Bearer ${student.token}`);

    expect(all.body.map((block: { id: string }) => block.id)).toEqual([first.body.id, second.body.id]);
    expect(completed.body.map((block: { id: string }) => block.id)).toEqual([first.body.id]);
    expect(pending.body.map((block: { id: string }) => block.id)).toEqual([second.body.id]);
  });

  it('completes a block and awards exactly fifteen XP with its block ID as source', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const result = await request.post(`/api/v1/planner/${created.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);

    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({ xpAwarded: 15, alreadyCompleted: false });
    expect(result.body.block.isCompleted).toBe(true);
    expect(await db.XpTransaction.findOne({
      where: { userId: student.id, sourceType: 'STUDY_BLOCK', sourceId: created.body.id },
    })).toMatchObject({ amount: 15, reason: 'STUDY_BLOCK_COMPLETED' });
    expect((await db.GamificationProfile.findOne({ where: { userId: student.id } }))?.xp).toBe(15);
  });

  it('makes duplicate completion idempotent without duplicate XP', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const url = `/api/v1/planner/${created.body.id}/complete`;
    const first = await request.post(url).set('Authorization', `Bearer ${student.token}`);
    const second = await request.post(url).set('Authorization', `Bearer ${student.token}`);

    expect(first.body).toMatchObject({ xpAwarded: 15, alreadyCompleted: false });
    expect(second.body).toMatchObject({ xpAwarded: 0, alreadyCompleted: true });
    expect(await db.XpTransaction.count({ where: { userId: student.id, sourceType: 'STUDY_BLOCK' } })).toBe(1);
    expect((await db.GamificationProfile.findOne({ where: { userId: student.id } }))?.xp).toBe(15);
  });

  it('serializes simultaneous completion requests for the same block', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const url = `/api/v1/planner/${created.body.id}/complete`;
    const responses = await Promise.all([
      request.post(url).set('Authorization', `Bearer ${student.token}`),
      request.post(url).set('Authorization', `Bearer ${student.token}`),
    ]);

    expect(responses.map((response) => response.status)).toEqual([200, 200]);
    expect(responses.reduce((sum, response) => sum + response.body.xpAwarded, 0)).toBe(15);
    expect(responses.filter((response) => response.body.alreadyCompleted)).toHaveLength(1);
    expect(await db.XpTransaction.count({
      where: { userId: student.id, sourceType: 'STUDY_BLOCK', sourceId: created.body.id },
    })).toBe(1);
    expect((await db.GamificationProfile.findOne({ where: { userId: student.id } }))?.xp).toBe(15);
  });

  it('rolls back block completion and XP with a caller-owned transaction', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    const transaction = await sequelize.transaction();
    await plannerService.completeBlock(student.id, created.body.id, { transaction });
    await transaction.rollback();

    expect((await db.PlannerBlock.findByPk(created.body.id))?.completedAt).toBeNull();
    expect(await db.XpTransaction.count({ where: { userId: student.id } })).toBe(0);
    expect((await db.GamificationProfile.findOne({ where: { userId: student.id } }))?.xp).toBe(0);
  });

  it('awards Ten Study Blocks at ten and never awards the badge twice', async () => {
    const student = await createStudent();
    await db.PlannerBlock.bulkCreate(Array.from({ length: 9 }, (_, index) => ({
      userId: student.id,
      title: `Prior block ${index}`,
      startAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T09:00:00.000Z`),
      endAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
      completedAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
    })));
    const tenth = await createBlock(student.token);
    const first = await request.post(`/api/v1/planner/${tenth.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);
    const repeated = await request.post(`/api/v1/planner/${tenth.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);
    const badge = await db.Badge.findOne({ where: { code: 'TEN_STUDY_BLOCKS' } });

    expect(first.body.xpAwarded).toBe(15);
    expect(repeated.body.alreadyCompleted).toBe(true);
    expect(badge).not.toBeNull();
    expect(await db.UserBadge.count({ where: { userId: student.id, badgeId: badge?.id } })).toBe(1);
  });

  it('does not award Ten Study Blocks before the persisted tenth completion', async () => {
    const student = await createStudent();
    await db.PlannerBlock.bulkCreate(Array.from({ length: 8 }, (_, index) => ({
      userId: student.id,
      title: `Prior block ${index}`,
      startAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T09:00:00.000Z`),
      endAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
      completedAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
    })));
    const ninth = await createBlock(student.token);
    await request.post(`/api/v1/planner/${ninth.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);

    const badge = await db.Badge.findOne({ where: { code: 'TEN_STUDY_BLOCKS' } });
    if (badge) {
      expect(await db.UserBadge.count({ where: { userId: student.id, badgeId: badge.id } })).toBe(0);
    }
  });

  it('completes simultaneous block requests on separate PostgreSQL connections and awards the badge once', async () => {
    const student = await createStudent();
    await db.PlannerBlock.bulkCreate(Array.from({ length: 8 }, (_, index) => ({
      userId: student.id,
      title: `Prior block ${index}`,
      startAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T09:00:00.000Z`),
      endAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
      completedAt: new Date(`2026-05-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
    })));
    const firstBlock = await createBlock(student.token);
    const secondBlock = await createBlock(student.token, {
      startAt: '2026-06-02T09:00:00.000Z',
      endAt: '2026-06-02T10:00:00.000Z',
    });

    const connectionOne = await sequelize.transaction();
    const connectionTwo = await sequelize.transaction();
    try {
      const [pidOne] = await sequelize.query<{ pid: number }>('SELECT pg_backend_pid() AS pid', {
        transaction: connectionOne,
        type: QueryTypes.SELECT,
      });
      const [pidTwo] = await sequelize.query<{ pid: number }>('SELECT pg_backend_pid() AS pid', {
        transaction: connectionTwo,
        type: QueryTypes.SELECT,
      });
      expect(pidOne.pid).not.toBe(pidTwo.pid);
    } finally {
      await Promise.all([connectionOne.rollback(), connectionTwo.rollback()]);
    }

    const results = await Promise.all([
      request.post(`/api/v1/planner/${firstBlock.body.id}/complete`)
        .set('Authorization', `Bearer ${student.token}`),
      request.post(`/api/v1/planner/${secondBlock.body.id}/complete`)
        .set('Authorization', `Bearer ${student.token}`),
    ]);
    expect(results.map((result) => result.status)).toEqual([200, 200]);
    expect(await db.PlannerBlock.count({
      where: { userId: student.id, completedAt: { [Op.not]: null } },
    })).toBe(10);
    const badge = await db.Badge.findOne({ where: { code: 'TEN_STUDY_BLOCKS' } });
    expect(await db.UserBadge.count({ where: { userId: student.id, badgeId: badge?.id } })).toBe(1);
    expect(await db.XpTransaction.count({ where: { userId: student.id, sourceType: 'STUDY_BLOCK' } })).toBe(2);
  });

  it('rejects a completed block with an invalid time update through service validation', async () => {
    const student = await createStudent();
    const created = await createBlock(student.token);
    await request.post(`/api/v1/planner/${created.body.id}/complete`)
      .set('Authorization', `Bearer ${student.token}`);
    const response = await request.patch(`/api/v1/planner/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`)
      .send({ endAt: '2026-06-01T09:30:00.000Z' });

    expect(response.status).toBe(409);
  });
});