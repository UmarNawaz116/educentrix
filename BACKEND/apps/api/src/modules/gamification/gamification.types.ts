
/**
 * EduCentrix - Gamification Engine
 * Phase 7: Shared TypeScript definitions.
 */

import type { Transaction } from 'sequelize';

/**
 * Supported sources of XP transactions.
 */
export type XpSourceType =
  | 'SUBMISSION'
  | 'MISSED_DEADLINE'
  | 'HABIT_COMPLETION'
  | 'STUDY_BLOCK'
  | 'HABIT_STREAK';

/**
 * Reasons for awarding or deducting XP.
 */
export type XpTransactionReason =
  | 'ON_TIME_SUBMISSION'
  | 'MISSED_DEADLINE'
  | 'HABIT_COMPLETED'
  | 'STUDY_BLOCK_COMPLETED'
  | 'SEVEN_DAY_HABIT_STREAK';

/**
 * Input required to process an XP transaction.
 */
export interface XpTransactionInput {
  userId: string;
  amount: number;
  reason: XpTransactionReason;
  sourceType: XpSourceType;
  sourceId: string;
  transaction?: Transaction;
}

/**
 * Result returned after processing an XP transaction.
 */
export interface XpTransactionResult {
  userId: string;
  requestedAmount: number;
  appliedAmount: number;
  previousXp: number;
  currentXp: number;
  previousLevel: number;
  currentLevel: number;
  levelUp: boolean;
  duplicate: boolean;
}

/**
 * Student gamification profile response.
 */
export interface GamificationProfileResponse {
  userId: string;
  xp: number;
  level: number;
  xpForNextLevel: number;
  xpProgress: number;
}

/**
 * Badge eligibility information.
 */
export interface BadgeEligibility {
  userId: string;
  badgeCode: string;
  eligible: boolean;
}

/**
 * Habit streak information.
 */
export interface HabitStreakResult {
  userId: string;
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  scheduledDaysOnly: true;
}
