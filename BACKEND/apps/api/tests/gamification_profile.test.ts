
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import supertest from 'supertest';

import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';
import app from '../src/app.js';

import { LEVEL_RULES } from '../src/modules/gamification/gamification.constants.js';
import xpService from '../src/modules/gamification/xp.service.js';
import badgeService from '../src/modules/gamification/badge.service.js';

import { createTestUser, testPool, truncateAll } from './helpers.js';

const request = supertest(app);
const BASE = LEVEL_RULES.XP_PER_LEVEL_BASE;

async function createProfile(xp = 0): Promise<string> {
  const user = await createTestUser();
  const level = Math.floor(Math.sqrt(xp / BASE)) + 1;

  await db.GamificationProfile.create({
    userId: user.id,
    xp,
    level,
  });

  return user.id;
}

async function awardXp(userId: string, amount: number, sourceId: string) {
  return xpService.processTransaction({
    userId,
    amount,
    reason: 'ON_TIME_SUBMISSION',
    sourceType: 'SUBMISSION',
    sourceId,
  });
}

describe('Gamification Profile API', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('returns 401 when unauthenticated', async () => {
    const response = await request.get('/api/v1/gamification/me');

    expect(response.status).toBe(401);
  });

  it('returns 403 when accessed by a teacher', async () => {
    const teacher = await createTestUser({ role: 'teacher' });

    const response = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(response.status).toBe(403);
  });

  it('returns 200 and the correct profile for an authenticated student', async () => {
    const student = await createTestUser();

    await db.GamificationProfile.create({
      userId: student.id,
      xp: 0,
      level: 1,
    });

    const response = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${student.token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.data).toMatchObject({
      userId: student.id,
      xp: 0,
      level: 1,
      xpForNextLevel: BASE,
      xpProgress: 0,
      badges: [],
    });
  });

  it('returns 404 when the student has no gamification profile', async () => {
    const student = await createTestUser();

    const response = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${student.token}`);

    expect(response.status).toBe(404);
  });

  it('calculates XP level and progress correctly', async () => {
    const student = await createTestUser();

    await db.GamificationProfile.create({
      userId: student.id,
      xp: 0,
      level: 1,
    });

    await awardXp(
      student.id,
      50,
      '4a40ef0e-5fb7-482c-9a5d-72b8c5ed11d1',
    );

    const response = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${student.token}`);

    const expectedLevel = Math.floor(Math.sqrt(50 / BASE)) + 1;
    const currentMinimum = BASE * (expectedLevel - 1) ** 2;
    const nextMinimum = BASE * expectedLevel ** 2;

    expect(response.status).toBe(200);
    expect(response.body.data.xp).toBe(50);
    expect(response.body.data.level).toBe(expectedLevel);
    expect(response.body.data.xpForNextLevel).toBe(nextMinimum - 50);

    expect(response.body.data.xpProgress).toBe(
      Number(
        (((50 - currentMinimum) / (nextMinimum - currentMinimum)) * 100)
          .toFixed(2),
      ),
    );
  });

  it('returns earned badges with their catalogue details', async () => {
    const student = await createTestUser();

    await db.GamificationProfile.create({
      userId: student.id,
      xp: 0,
      level: 1,
    });

    await badgeService.evaluateAndAward({
      userId: student.id,
      submissionCount: 1,
      consecutiveOnTimeSubmissions: 0,
      longestHabitStreak: 0,
      completedStudyBlocks: 0,
    });

    const response = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${student.token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.badges).toHaveLength(1);

    expect(response.body.data.badges[0]).toMatchObject({
      code: 'FIRST_SUBMISSION',
      name: 'First Submission',
    });

    expect(response.body.data.badges[0].awardedAt).toBeTruthy();
  });

  it('returns paginated XP transaction history', async () => {
    const student = await createTestUser();

    await db.GamificationProfile.create({
      userId: student.id,
      xp: 0,
      level: 1,
    });

    await awardXp(
      student.id,
      10,
      '4a40ef0e-5fb7-482c-9a5d-72b8c5ed11d1',
    );

    await awardXp(
      student.id,
      20,
      '88f78006-2859-4c6a-80ca-4c3658fa9901',
    );

    const response = await request
      .get('/api/v1/gamification/xp-history?page=1&limit=1')
      .set('Authorization', `Bearer ${student.token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.items).toHaveLength(1);

    expect(response.body.data.pagination).toMatchObject({
      page: 1,
      limit: 1,
      total: 2,
      totalPages: 2,
    });
  });

  it('returns 401 for unauthenticated XP history requests', async () => {
    const response = await request.get(
      '/api/v1/gamification/xp-history',
    );

    expect(response.status).toBe(401);
  });

  it('returns 403 for teacher XP history requests', async () => {
    const teacher = await createTestUser({ role: 'teacher' });

    const response = await request
      .get('/api/v1/gamification/xp-history')
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(response.status).toBe(403);
  });

  it.each([
    '?page=0',
    '?page=-1',
    '?page=abc',
    '?limit=0',
    '?limit=101',
    '?limit=abc',
  ])('rejects invalid pagination parameters: %s', async (query) => {
    const student = await createTestUser();

    const response = await request
      .get(`/api/v1/gamification/xp-history${query}`)
      .set('Authorization', `Bearer ${student.token}`);

    expect(response.status).toBe(400);
  });

  it('isolates profile and XP history between students', async () => {
    const first = await createTestUser();
    const second = await createTestUser();

    await db.GamificationProfile.create({
      userId: first.id,
      xp: 0,
      level: 1,
    });

    await db.GamificationProfile.create({
      userId: second.id,
      xp: 0,
      level: 1,
    });

    await awardXp(
      first.id,
      50,
      '4a40ef0e-5fb7-482c-9a5d-72b8c5ed11d1',
    );

    const firstResponse = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${first.token}`);

    const secondResponse = await request
      .get('/api/v1/gamification/me')
      .set('Authorization', `Bearer ${second.token}`);

    const secondHistory = await request
      .get('/api/v1/gamification/xp-history')
      .set('Authorization', `Bearer ${second.token}`);

    expect(firstResponse.body.data.xp).toBe(50);
    expect(secondResponse.body.data.xp).toBe(0);
    expect(secondHistory.body.data.pagination.total).toBe(0);
  });
});
