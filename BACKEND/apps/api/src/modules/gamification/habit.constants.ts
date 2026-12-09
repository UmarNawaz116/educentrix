/**
 * Educentrix - Phase 7
 * Stage 5: Habit Engine Rules
 */

export const HABIT_XP_RULES = {
  COMPLETION: 10,
  MISSED_DEADLINE: -20,
  SEVEN_DAY_STREAK_BONUS: 50,
} as const;

export const HABIT_LIMITS = {
  MINIMUM_XP: 0,
  SEVEN_DAY_STREAK: 7,
  THIRTY_DAY_STREAK: 30,
} as const;

/**
 * Weekday numbering:
 * 0 = Sunday
 * 1 = Monday
 * 2 = Tuesday
 * 3 = Wednesday
 * 4 = Thursday
 * 5 = Friday
 * 6 = Saturday
 */
export const HABIT_SCHEDULE_RULES = {
  MINIMUM_SCHEDULED_DAYS: 1,
  MAXIMUM_SCHEDULED_DAYS: 7,
  WEEKDAY_MIN: 0,
  WEEKDAY_MAX: 6,
  STREAK_CALCULATION: 'SCHEDULED_DAYS_ONLY',
  COMPLETION_FREQUENCY: 'ONCE_PER_HABIT_PER_SCHEDULED_DAY',
  MISSED_DEDUCTION_FREQUENCY: 'ONCE_PER_HABIT_PER_SCHEDULED_DAY',
} as const;