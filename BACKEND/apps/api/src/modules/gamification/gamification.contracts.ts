
/**
 * EduCentrix - Gamification Engine
 * Phase 7: Service contracts.
 *
 * Defines the responsibilities and inputs of
 * the gamification services.
 */

import type { Transaction } from 'sequelize';

import type {
  XpTransactionInput,
  XpTransactionResult,
  GamificationProfileResponse,
  BadgeEligibility,
  HabitStreakResult,
} from './gamification.types.js';

/**
 * XP Service
 * Responsible for recording and processing XP changes.
 */
export interface XpServiceContract {
  processTransaction(
    input: XpTransactionInput,
  ): Promise<XpTransactionResult>;
}

/**
 * Level Service
 * Responsible for calculating student levels.
 */
export interface LevelServiceContract {
  calculateLevel(totalXp: number): number;

  calculateProgress(totalXp: number): {
    currentLevel: number;
    nextLevelXp: number;
    xpProgress: number;
  };
}

/**
 * Badge Service
 * Responsible for checking and awarding badges.
 */
export interface BadgeServiceContract {
  checkEligibility(
    userId: string,
    badgeCode: string,
    transaction?: Transaction,
  ): Promise<BadgeEligibility>;

  awardBadge(
    userId: string,
    badgeCode: string,
    transaction?: Transaction,
  ): Promise<boolean>;
}

/**
 * Streak Service
 * Responsible for calculating scheduled habit streaks.
 */
export interface StreakServiceContract {
  calculateHabitStreak(
    userId: string,
    habitId: string,
  ): Promise<HabitStreakResult>;
}

/**
 * Gamification Service
 * Responsible for returning the student's gamification profile.
 */
export interface GamificationServiceContract {
  getProfile(
    userId: string,
  ): Promise<GamificationProfileResponse>;
}
