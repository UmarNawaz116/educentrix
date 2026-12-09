import { UniqueConstraintError, type Transaction } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import { LEVEL_RULES, XP_LIMITS } from './gamification.constants.js';
import type {
  XpServiceContract,
} from './gamification.contracts.js';
import type {
  XpSourceType,
  XpTransactionInput,
  XpTransactionReason,
  XpTransactionResult,
} from './gamification.types.js';

const SOURCE_TYPES: readonly XpSourceType[] = [
  'SUBMISSION',
  'MISSED_DEADLINE',
  'HABIT_COMPLETION',
  'STUDY_BLOCK',
  'HABIT_STREAK',
];

const REASONS: readonly XpTransactionReason[] = [
  'ON_TIME_SUBMISSION',
  'MISSED_DEADLINE',
  'HABIT_COMPLETED',
  'STUDY_BLOCK_COMPLETED',
  'SEVEN_DAY_HABIT_STREAK',
];

export class XpServiceError extends Error {
  constructor(
    public readonly code: 'INVALID_INPUT' | 'PROFILE_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'XpServiceError';
  }
}

function calculateLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / LEVEL_RULES.XP_PER_LEVEL_BASE)) + 1;
}

function validateInput(input: XpTransactionInput): void {
  if (!input || typeof input !== 'object') {
    throw new XpServiceError('INVALID_INPUT', 'A transaction input is required.');
  }

  for (const [field, value] of [
    ['userId', input.userId],
    ['sourceId', input.sourceId],
  ] as const) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new XpServiceError('INVALID_INPUT', `${field} is required.`);
    }
  }

  if (!Number.isInteger(input.amount)) {
    throw new XpServiceError('INVALID_INPUT', 'amount must be an integer.');
  }
  if (!REASONS.includes(input.reason)) {
    throw new XpServiceError('INVALID_INPUT', 'reason is invalid.');
  }
  if (!SOURCE_TYPES.includes(input.sourceType)) {
    throw new XpServiceError('INVALID_INPUT', 'sourceType is invalid.');
  }
}

function resultForDuplicate(
  userId: string,
  requestedAmount: number,
  xp: number,
  level: number,
): XpTransactionResult {
  return {
    userId,
    requestedAmount,
    appliedAmount: 0,
    previousXp: xp,
    currentXp: xp,
    previousLevel: level,
    currentLevel: level,
    levelUp: false,
    duplicate: true,
  };
}

async function findExistingDuplicate(input: XpTransactionInput) {
  const [existing, profile] = await Promise.all([
    db.XpTransaction.findOne({
      where: {
        userId: input.userId,
        sourceType: input.sourceType,
        sourceId: input.sourceId,
      },
    }),
    db.GamificationProfile.findOne({ where: { userId: input.userId } }),
  ]);

  if (!existing || !profile) return undefined;
  return resultForDuplicate(input.userId, input.amount, profile.xp, profile.level);
}

async function processWithinTransaction(
  input: XpTransactionInput,
  transaction: Transaction,
): Promise<XpTransactionResult> {
  const profile = await db.GamificationProfile.findOne({
    where: { userId: input.userId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!profile) {
    throw new XpServiceError(
      'PROFILE_NOT_FOUND',
      `Gamification profile not found for user ${input.userId}.`,
    );
  }

  const existing = await db.XpTransaction.findOne({
    where: {
      userId: input.userId,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
    },
    transaction,
  });

  if (existing) {
    return resultForDuplicate(input.userId, input.amount, profile.xp, profile.level);
  }

  const previousXp = profile.xp;
  const previousLevel = profile.level;
  const currentXp = Math.max(XP_LIMITS.MINIMUM_XP, previousXp + input.amount);
  const appliedAmount = currentXp - previousXp;
  const currentLevel = calculateLevel(currentXp);

  await profile.update({ xp: currentXp, level: currentLevel }, { transaction });
  await db.XpTransaction.create(
    {
      userId: input.userId,
      amount: appliedAmount,
      reason: input.reason,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
    },
    { transaction },
  );

  return {
    userId: input.userId,
    requestedAmount: input.amount,
    appliedAmount,
    previousXp,
    currentXp,
    previousLevel,
    currentLevel,
    levelUp: currentLevel > previousLevel,
    duplicate: false,
  };
}

export const xpService: XpServiceContract = {
  async processTransaction(input: XpTransactionInput): Promise<XpTransactionResult> {
    validateInput(input);

    if (input.transaction) {
      return processWithinTransaction(input, input.transaction);
    }

    try {
      return await sequelize.transaction((transaction) =>
        processWithinTransaction(input, transaction),
      );
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        const duplicate = await findExistingDuplicate(input);
        if (duplicate) return duplicate;
      }
      throw error;
    }
  },
};

export default xpService;