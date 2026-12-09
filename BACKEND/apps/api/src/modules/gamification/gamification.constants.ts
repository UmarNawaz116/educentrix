
/**
 * EduCentrix - Gamification Engine
 * Phase 7: Centralized XP reward and deduction rules.
 *
 * All XP values must be accessed through these constants.
 * Controllers must never define their own XP values.
 */

export const XP_RULES = {
  ON_TIME_SUBMISSION: 50,
  LATE_SUBMISSION: 0,
  MISSED_DEADLINE: -20,
  HABIT_COMPLETION: 10,
  STUDY_BLOCK_COMPLETION: 15,
  SEVEN_DAY_HABIT_STREAK_BONUS: 50,
} as const;

export const XP_LIMITS = {
  MINIMUM_XP: 0,
} as const;

export const LEVEL_RULES = {
  XP_PER_LEVEL_BASE: 50,
  INITIAL_LEVEL: 1,
} as const;

export const BADGE_CODES = {
  FIRST_SUBMISSION: 'FIRST_SUBMISSION',
  FIVE_ON_TIME_SUBMISSIONS: 'FIVE_ON_TIME_SUBMISSIONS',
  SEVEN_DAY_STREAK: 'SEVEN_DAY_STREAK',
  THIRTY_DAY_STREAK: 'THIRTY_DAY_STREAK',
  TEN_STUDY_BLOCKS: 'TEN_STUDY_BLOCKS',
} as const;

export const HABIT_RULES = {
  XP_AWARD_FREQUENCY: 'ONCE_PER_HABIT_PER_SCHEDULED_DAY',
  STREAK_CALCULATION: 'SCHEDULED_DAYS_ONLY',
} as const;
