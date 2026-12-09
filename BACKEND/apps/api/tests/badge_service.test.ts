import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { QueryTypes, UniqueConstraintError } from 'sequelize';
import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';
import badgeService, { BadgeServiceError } from '../src/modules/gamification/badge.service.js';
import type { BadgeEvaluationInput } from '../src/modules/gamification/badge.service.js';
import { createTestUser, testPool, truncateAll } from './helpers.js';

let userCounter = 0;

async function createProfile(): Promise<string> {
  const user = await createTestUser({
    email: `badge_${Date.now()}_${userCounter++}@test.com`,
  });
  await db.GamificationProfile.create({ userId: user.id });
  return user.id;
}

function progress(
  userId: string,
  overrides: Partial<BadgeEvaluationInput> = {},
): BadgeEvaluationInput {
  return {
    userId,
    submissionCount: 0,
    consecutiveOnTimeSubmissions: 0,
    longestHabitStreak: 0,
    completedStudyBlocks: 0,
    ...overrides,
  };
}

describe('Badge Engine service', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('initializes the five catalogue badges without overwriting existing records', async () => {
    const userId = await createProfile();
    await db.Badge.create({
      code: 'FIRST_SUBMISSION',
      name: 'Existing First Submission',
      description: 'Existing catalogue content',
    });

    await badgeService.evaluateAndAward(progress(userId));

    expect(await db.Badge.count()).toBe(5);
    const existing = await db.Badge.findOne({ where: { code: 'FIRST_SUBMISSION' } });
    expect(existing?.name).toBe('Existing First Submission');
    expect(existing?.description).toBe('Existing catalogue content');
  });

  it('awards First Submission after the first submission', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, { submissionCount: 1 }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual(['FIRST_SUBMISSION']);
    expect(result.alreadyOwned).toEqual([]);
  });

  it('awards Five On-Time Submissions after five consecutive on-time submissions', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, {
      consecutiveOnTimeSubmissions: 5,
    }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual(['FIVE_ON_TIME_SUBMISSIONS']);
  });

  it('does not award Five On-Time Submissions before five consecutive on-time submissions', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, {
      consecutiveOnTimeSubmissions: 4,
    }));

    expect(result.awardedBadges).toEqual([]);
    expect(result.alreadyOwned).toEqual([]);
  });

  it('awards Seven-Day Streak at a seven-day scheduled habit streak', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, { longestHabitStreak: 7 }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual(['SEVEN_DAY_STREAK']);
  });

  it('awards Thirty-Day Streak at a thirty-day scheduled habit streak', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, { longestHabitStreak: 30 }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual([
      'SEVEN_DAY_STREAK',
      'THIRTY_DAY_STREAK',
    ]);
  });

  it('awards Ten Study Blocks after ten completed study blocks', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, { completedStudyBlocks: 10 }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual(['TEN_STUDY_BLOCKS']);
  });

  it('awards all eligible badges together', async () => {
    const userId = await createProfile();
    const result = await badgeService.evaluateAndAward(progress(userId, {
      submissionCount: 1,
      consecutiveOnTimeSubmissions: 5,
      longestHabitStreak: 30,
      completedStudyBlocks: 10,
    }));

    expect(result.awardedBadges.map((badge) => badge.code)).toEqual([
      'FIRST_SUBMISSION',
      'FIVE_ON_TIME_SUBMISSIONS',
      'SEVEN_DAY_STREAK',
      'THIRTY_DAY_STREAK',
      'TEN_STUDY_BLOCKS',
    ]);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(5);
  });

  it('does not award a badge twice and reports previously owned badges', async () => {
    const userId = await createProfile();
    const input = progress(userId, { submissionCount: 1 });
    await badgeService.evaluateAndAward(input);
    const repeated = await badgeService.evaluateAndAward(input);

    expect(repeated.awardedBadges).toEqual([]);
    expect(repeated.alreadyOwned).toEqual(['FIRST_SUBMISSION']);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(1);
  });

  it('rejects a student without a gamification profile', async () => {
    const user = await createTestUser();
    await expect(badgeService.evaluateAndAward(progress(user.id, { submissionCount: 1 })))
      .rejects.toMatchObject({ code: 'PROFILE_NOT_FOUND' });
  });

  it('rejects a malformed user ID', async () => {
    await expect(badgeService.evaluateAndAward(progress('not-a-uuid')))
      .rejects.toBeInstanceOf(BadgeServiceError);
  });

  it.each([
    { submissionCount: -1 },
    { consecutiveOnTimeSubmissions: -1 },
    { longestHabitStreak: -1 },
    { completedStudyBlocks: -1 },
    { completedStudyBlocks: 1.5 },
  ])('rejects negative or non-integer progress metrics', async (metrics) => {
    const userId = await createProfile();
    await expect(badgeService.evaluateAndAward(progress(userId, metrics)))
      .rejects.toBeInstanceOf(BadgeServiceError);
  });

  it('uses an external transaction and leaves it usable', async () => {
    const userId = await createProfile();
    const transaction = await sequelize.transaction();
    const result = await badgeService.evaluateAndAward(progress(userId, {
      submissionCount: 1,
      transaction,
    }));
    const rows = await sequelize.query<{ value: number }>('SELECT 1 AS value', {
      transaction,
      type: QueryTypes.SELECT,
    });
    await transaction.commit();

    expect(result.awardedBadges).toHaveLength(1);
    expect(rows[0].value).toBe(1);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(1);
  });

  it('rolls back catalogue creation and awards with the external transaction', async () => {
    const userId = await createProfile();
    const transaction = await sequelize.transaction();
    await badgeService.evaluateAndAward(progress(userId, {
      submissionCount: 1,
      transaction,
    }));
    await transaction.rollback();

    expect(await db.Badge.count()).toBe(0);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(0);
  });

  it('serializes concurrent duplicate awards for one student', async () => {
    const userId = await createProfile();
    const input = progress(userId, { submissionCount: 1 });
    const results = await Promise.all([
      badgeService.evaluateAndAward(input),
      badgeService.evaluateAndAward(input),
    ]);

    expect(results.reduce((sum, result) => sum + result.awardedBadges.length, 0)).toBe(1);
    expect(results.reduce((sum, result) => sum + result.alreadyOwned.length, 0)).toBe(1);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(1);
  });

  it('uses the PostgreSQL UserBadge unique index as a duplicate-award backstop', async () => {
    const userId = await createProfile();
    await badgeService.evaluateAndAward(progress(userId, { submissionCount: 1 }));
    const badge = await db.Badge.findOne({ where: { code: 'FIRST_SUBMISSION' } });
    if (!badge) throw new Error('Expected First Submission badge to exist.');

    await expect(db.UserBadge.create({
      userId,
      badgeId: badge.id,
      awardedAt: new Date(),
    })).rejects.toBeInstanceOf(UniqueConstraintError);
  });

  it('does not create duplicate records on repeated evaluation', async () => {
    const userId = await createProfile();
    const input = progress(userId, {
      submissionCount: 2,
      consecutiveOnTimeSubmissions: 5,
      longestHabitStreak: 7,
      completedStudyBlocks: 10,
    });
    await badgeService.evaluateAndAward(input);
    await badgeService.evaluateAndAward(input);

    expect(await db.Badge.count()).toBe(5);
    expect(await db.UserBadge.count({ where: { userId } })).toBe(4);
  });

  it('handles concurrent catalogue initialization across students using the unique code index', async () => {
    const firstUserId = await createProfile();
    const secondUserId = await createProfile();

    await Promise.all([
      badgeService.evaluateAndAward(progress(firstUserId)),
      badgeService.evaluateAndAward(progress(secondUserId)),
    ]);

    expect(await db.Badge.count()).toBe(5);
    expect(await db.UserBadge.count()).toBe(0);
  });

  it('uses existing Sequelize findOrCreate indexes for sequential catalogue and award lookups', async () => {
    const userId = await createProfile();
    const badgeValues = {
      code: 'FIRST_SUBMISSION',
      name: 'First Submission',
      description: 'Awarded after submitting your first assignment.',
    };
    const [badge, badgeCreated] = await db.Badge.findOrCreate({
      where: { code: badgeValues.code },
      defaults: badgeValues,
    });
    const [, duplicateBadgeCreated] = await db.Badge.findOrCreate({
      where: { code: badgeValues.code },
      defaults: badgeValues,
    });
    const awardValues = { userId, badgeId: badge.id, awardedAt: new Date() };
    const [, awardCreated] = await db.UserBadge.findOrCreate({
      where: { userId, badgeId: badge.id },
      defaults: awardValues,
    });
    const [, duplicateAwardCreated] = await db.UserBadge.findOrCreate({
      where: { userId, badgeId: badge.id },
      defaults: awardValues,
    });

    expect(badgeCreated).toBe(true);
    expect(duplicateBadgeCreated).toBe(false);
    expect(awardCreated).toBe(true);
    expect(duplicateAwardCreated).toBe(false);
  });
});