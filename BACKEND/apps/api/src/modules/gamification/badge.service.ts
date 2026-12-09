/**
 * Educentrix - Phase 7
 * Badge Engine Service
 */

import { QueryTypes, type Transaction } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import { BADGE_DEFINITIONS } from './badge.constants.js';
import { BADGE_CODES } from './gamification.constants.js';

export interface BadgeEvaluationInput {
  userId: string;
  submissionCount: number;
  consecutiveOnTimeSubmissions: number;
  longestHabitStreak: number;
  completedStudyBlocks: number;
  transaction?: Transaction;
}

export interface AwardedBadge {
  code: string;
  name: string;
  description: string;
  awardedAt: Date;
}

export interface BadgeEvaluationResult {
  userId: string;
  awardedBadges: AwardedBadge[];
  alreadyOwned: string[];
}

interface BadgeRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
}

export class BadgeServiceError extends Error {
  constructor(
    public readonly code: 'INVALID_INPUT' | 'PROFILE_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'BadgeServiceError';
  }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateInput(input: BadgeEvaluationInput): void {
  if (
    !input ||
    typeof input !== 'object' ||
    typeof input.userId !== 'string' ||
    !UUID_PATTERN.test(input.userId)
  ) {
    throw new BadgeServiceError('INVALID_INPUT', 'A valid user ID is required.');
  }

  const metrics = [
    input.submissionCount,
    input.consecutiveOnTimeSubmissions,
    input.longestHabitStreak,
    input.completedStudyBlocks,
  ];

  if (metrics.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new BadgeServiceError(
      'INVALID_INPUT',
      'Badge progress metrics must be non-negative integers.',
    );
  }
}

async function ensureBadgeCatalogue(transaction: Transaction): Promise<Map<string, BadgeRow>> {
  const records = new Map<string, BadgeRow>();

  for (const definition of BADGE_DEFINITIONS) {
    const [badge] = await sequelize.query<BadgeRow>(
      `INSERT INTO "Badges" ("id", "code", "name", "description", "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $code, $name, $description, NOW(), NOW())
       ON CONFLICT ("code") DO UPDATE SET "code" = EXCLUDED."code"
       RETURNING "id", "code", "name", "description"`,
      {
        bind: {
          code: definition.code,
          name: definition.name,
          description: definition.description,
        },
        transaction,
        type: QueryTypes.SELECT,
      },
    );
    records.set(badge.code, badge);
  }

  return records;
}

function getEligibleBadgeCodes(input: BadgeEvaluationInput): string[] {
  const eligibleCodes: string[] = [];

  if (input.submissionCount >= 1) {
    eligibleCodes.push(BADGE_CODES.FIRST_SUBMISSION);
  }
  if (input.consecutiveOnTimeSubmissions >= 5) {
    eligibleCodes.push(BADGE_CODES.FIVE_ON_TIME_SUBMISSIONS);
  }
  if (input.longestHabitStreak >= 7) {
    eligibleCodes.push(BADGE_CODES.SEVEN_DAY_STREAK);
  }
  if (input.longestHabitStreak >= 30) {
    eligibleCodes.push(BADGE_CODES.THIRTY_DAY_STREAK);
  }
  if (input.completedStudyBlocks >= 10) {
    eligibleCodes.push(BADGE_CODES.TEN_STUDY_BLOCKS);
  }

  return eligibleCodes;
}

async function createAward(
  userId: string,
  badge: BadgeRow,
  transaction: Transaction,
): Promise<AwardedBadge | undefined> {
  const awardedAt = new Date();
  const rows = await sequelize.query<{ awardedAt: Date }>(
    `INSERT INTO "UserBadges" ("id", "userId", "badgeId", "awardedAt", "createdAt", "updatedAt")
     VALUES (gen_random_uuid(), $userId, $badgeId, $awardedAt, $awardedAt, $awardedAt)
     ON CONFLICT ("userId", "badgeId") DO NOTHING
     RETURNING "awardedAt"`,
    {
      bind: { userId, badgeId: badge.id, awardedAt },
      transaction,
      type: QueryTypes.SELECT,
    },
  );

  if (rows.length === 0) return undefined;

  return {
    code: badge.code,
    name: badge.name,
    description: badge.description ?? '',
    awardedAt: rows[0].awardedAt,
  };
}

async function processBadges(
  input: BadgeEvaluationInput,
  transaction: Transaction,
): Promise<BadgeEvaluationResult> {
  const profile = await db.GamificationProfile.findOne({
    where: { userId: input.userId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!profile) {
    throw new BadgeServiceError(
      'PROFILE_NOT_FOUND',
      `Gamification profile not found for user ${input.userId}.`,
    );
  }

  const catalogue = await ensureBadgeCatalogue(transaction);
  const awardedBadges: AwardedBadge[] = [];
  const alreadyOwned: string[] = [];

  for (const code of getEligibleBadgeCodes(input)) {
    const badge = catalogue.get(code);
    if (!badge) {
      throw new Error(`Badge catalogue is missing definition ${code}.`);
    }

    const awarded = await createAward(input.userId, badge, transaction);
    if (awarded) {
      awardedBadges.push(awarded);
    } else {
      alreadyOwned.push(code);
    }
  }

  return { userId: input.userId, awardedBadges, alreadyOwned };
}

export const badgeService = {
  async evaluateAndAward(input: BadgeEvaluationInput): Promise<BadgeEvaluationResult> {
    validateInput(input);

    if (input.transaction) {
      return processBadges(input, input.transaction);
    }

    return sequelize.transaction((transaction) => processBadges(input, transaction));
  },
};

export default badgeService;