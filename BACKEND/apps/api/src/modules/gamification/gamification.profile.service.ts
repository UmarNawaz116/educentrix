import db from '../../db/models/index.js';
import { LEVEL_RULES } from './gamification.constants.js';

export class GamificationProfileError extends Error {
  constructor(
    public readonly code: 'PROFILE_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'GamificationProfileError';
  }
}

export class GamificationInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GamificationInputError';
  }
}

export interface GamificationDashboard {
  userId: string;
  xp: number;
  level: number;
  xpForNextLevel: number;
  xpProgress: number;
  badges: {
    code: string;
    name: string;
    description: string | null;
    awardedAt: Date;
  }[];
}

export interface XpHistoryOptions {
  page?: number;
  limit?: number;
}

export function calculateGamificationProgress(xp: number) {
  if (!Number.isInteger(xp) || xp < 0) {
    throw new GamificationInputError(
      'XP must be a non-negative integer.',
    );
  }

  const base = LEVEL_RULES.XP_PER_LEVEL_BASE;
  const level = Math.floor(Math.sqrt(xp / base)) + 1;

  const currentLevelMinimum = base * (level - 1) ** 2;
  const nextLevelMinimum = base * level ** 2;

  return {
    level,
    xpForNextLevel: nextLevelMinimum - xp,
    xpProgress: Number(
      (
        ((xp - currentLevelMinimum) /
          (nextLevelMinimum - currentLevelMinimum)) *
        100
      ).toFixed(2),
    ),
  };
}

export async function getGamificationProfile(
  userId: string,
): Promise<GamificationDashboard> {
  const profile = await db.GamificationProfile.findOne({
    where: { userId },
  });

  if (!profile) {
    throw new GamificationProfileError(
      'PROFILE_NOT_FOUND',
      'Gamification profile not found.',
    );
  }

  const progress = calculateGamificationProgress(profile.xp);

  if (profile.level !== progress.level) {
    throw new Error(
      'Gamification profile level is inconsistent with its XP.',
    );
  }

  const userBadges = await db.UserBadge.findAll({
    where: { userId },
    include: [
      {
        model: db.Badge,
        as: 'badge',
        attributes: ['code', 'name', 'description'],
        required: true,
      },
    ],
    order: [['awardedAt', 'DESC']],
  });

  const badges = userBadges.map((userBadge: any) => ({
    code: userBadge.badge.code,
    name: userBadge.badge.name,
    description: userBadge.badge.description,
    awardedAt: userBadge.awardedAt,
  }));

  return {
    userId,
    xp: profile.xp,
    ...progress,
    badges,
  };
}

export async function getXpHistory(
  userId: string,
  options: XpHistoryOptions = {},
) {
  const page = options.page ?? 1;
  const limit = options.limit ?? 20;

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new GamificationInputError(
      'Invalid pagination parameters.',
    );
  }

  const result = await db.XpTransaction.findAndCountAll({
    where: { userId },
    order: [
      ['createdAt', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    items: result.rows.map((transaction: any) => ({
      id: transaction.id,
      amount: transaction.amount,
      reason: transaction.reason,
      sourceType: transaction.sourceType,
      sourceId: transaction.sourceId,
      createdAt: transaction.createdAt,
    })),
    pagination: {
      page,
      limit,
      total: result.count,
      totalPages: Math.ceil(result.count / limit),
    },
  };
}
