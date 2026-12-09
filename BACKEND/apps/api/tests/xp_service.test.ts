import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { UniqueConstraintError } from 'sequelize';
import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';
import xpService, { XpServiceError } from '../src/modules/gamification/xp.service.js';
import type { XpTransactionInput } from '../src/modules/gamification/gamification.types.js';
import { createTestUser, testPool, truncateAll } from './helpers.js';

const validInput = (userId: string, overrides: Partial<XpTransactionInput> = {}): XpTransactionInput => ({
  userId,
  amount: 50,
  reason: 'ON_TIME_SUBMISSION',
  sourceType: 'SUBMISSION',
  sourceId: '4a40ef0e-5fb7-482c-9a5d-72b8c5ed11d1',
  ...overrides,
});

async function createProfile(xp = 0, level = 1): Promise<string> {
  const user = await createTestUser();
  await db.GamificationProfile.create({ userId: user.id, xp, level });
  return user.id;
}

describe('XP transaction service', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('awards positive XP and records the transaction', async () => {
    const userId = await createProfile();
    const result = await xpService.processTransaction(validInput(userId));

    expect(result).toMatchObject({
      requestedAmount: 50,
      appliedAmount: 50,
      previousXp: 0,
      currentXp: 50,
      previousLevel: 1,
      currentLevel: 2,
      levelUp: true,
      duplicate: false,
    });
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
    expect((await db.XpTransaction.findOne({ where: { userId } }))?.amount).toBe(50);
  });

  it.each([
    { startingXp: 100, endingXp: 80, appliedAmount: -20 },
    { startingXp: 10, endingXp: 0, appliedAmount: -10 },
    { startingXp: 0, endingXp: 0, appliedAmount: 0 },
  ])('floors deductions at zero from $startingXp XP', async ({ startingXp, endingXp, appliedAmount }) => {
    const userId = await createProfile(startingXp);
    const result = await xpService.processTransaction(validInput(userId, {
      amount: -20,
      reason: 'MISSED_DEADLINE',
      sourceType: 'MISSED_DEADLINE',
    }));

    expect(result.currentXp).toBe(endingXp);
    expect(result.appliedAmount).toBe(appliedAmount);
    expect((await db.XpTransaction.findOne({ where: { userId } }))?.amount).toBe(appliedAmount);
  });

  it('prevents a source event from being applied twice', async () => {
    const userId = await createProfile();
    const input = validInput(userId);
    await xpService.processTransaction(input);
    const duplicate = await xpService.processTransaction(input);

    expect(duplicate).toMatchObject({ duplicate: true, appliedAmount: 0, currentXp: 50 });
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('rejects a user without a gamification profile', async () => {
    const user = await createTestUser();
    await expect(xpService.processTransaction(validInput(user.id))).rejects.toMatchObject({
      code: 'PROFILE_NOT_FOUND',
    });
  });

  it('rejects invalid XP amounts', async () => {
    const userId = await createProfile();
    await expect(xpService.processTransaction(validInput(userId, { amount: 1.5 })))
      .rejects.toBeInstanceOf(XpServiceError);
  });

  it.each([
    [{ userId: '', amount: 10, reason: 'HABIT_COMPLETED', sourceType: 'HABIT_COMPLETION', sourceId: '4a40ef0e-5fb7-482c-9a5d-72b8c5ed11d1' }],
    [{ userId: 'user-id', amount: 10, reason: 'HABIT_COMPLETED', sourceType: 'HABIT_COMPLETION', sourceId: '' }],
    [{ userId: 'user-id', amount: 10, reason: 'BAD_REASON', sourceType: 'HABIT_COMPLETION', sourceId: 'source-id' }],
  ])('rejects missing or invalid required fields', async (input) => {
    await expect(xpService.processTransaction(input as unknown as XpTransactionInput))
      .rejects.toBeInstanceOf(XpServiceError);
  });

  it('updates levels using the configured XP formula', async () => {
    const userId = await createProfile();
    const first = await xpService.processTransaction(validInput(userId));
    const second = await xpService.processTransaction(validInput(userId, {
      amount: 150,
      sourceId: '88f78006-2859-4c6a-80ca-4c3658fa9901',
      reason: 'HABIT_COMPLETED',
      sourceType: 'HABIT_COMPLETION',
    }));

    expect(first.currentLevel).toBe(2);
    expect(second.currentXp).toBe(200);
    expect(second.currentLevel).toBe(3);
  });

  it('rolls back profile and ledger changes with the caller transaction', async () => {
    const userId = await createProfile();
    const transaction = await sequelize.transaction();
    await xpService.processTransaction(validInput(userId, { transaction }));
    await transaction.rollback();

    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(0);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(0);
  });

  it('uses and commits a caller-owned transaction without nesting', async () => {
    const userId = await createProfile();
    const transaction = await sequelize.transaction();
    const result = await xpService.processTransaction(validInput(userId, { transaction }));
    await transaction.commit();

    expect(result.currentXp).toBe(50);
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(50);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('serializes concurrent duplicate events', async () => {
    const userId = await createProfile();
    const input = validInput(userId);
    const results = await Promise.all([
      xpService.processTransaction(input),
      xpService.processTransaction(input),
    ]);

    expect(results.filter((result) => result.duplicate)).toHaveLength(1);
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(50);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('enforces the database unique constraint on event identity', async () => {
    const userId = await createProfile();
    const input = validInput(userId);
    await xpService.processTransaction(input);

    await expect(db.XpTransaction.create({
      userId,
      amount: 50,
      reason: input.reason,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
    })).rejects.toBeInstanceOf(UniqueConstraintError);
  });

  it('returns a duplicate after an internal transaction loses a unique-index race', async () => {
    const userId = await createProfile();
    const input = validInput(userId);
    const originalCreate = db.XpTransaction.create.bind(db.XpTransaction);
    let injected = false;
    db.XpTransaction.create = (async (values: any, options: any) => {
      if (!injected) {
        injected = true;
        await testPool.query(
          `INSERT INTO "XpTransactions" ("userId", amount, reason, "sourceType", "sourceId", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, NOW(), NOW())`,
          [userId, input.amount, input.reason, input.sourceType, input.sourceId],
        );
      }
      return originalCreate(values, options);
    }) as typeof db.XpTransaction.create;

    try {
      const result = await xpService.processTransaction(input);
      expect(result).toMatchObject({ duplicate: true, appliedAmount: 0, currentXp: 0 });
      expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(0);
      expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
    } finally {
      db.XpTransaction.create = originalCreate;
    }
  });
});