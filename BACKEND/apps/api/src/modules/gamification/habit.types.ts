/**
 * Educentrix - Phase 7
 * Stage 5: Habit Engine Types
 */

import type { Transaction } from 'sequelize';

export interface CreateHabitInput {
  userId: string;
  name: string;
  scheduleDays: number[];
}

export interface UpdateHabitInput {
  habitId: string;
  userId: string;
  name?: string;
  scheduleDays?: number[];
}

export interface CompleteHabitInput {
  habitId: string;
  userId: string;
  date: string;
  transaction?: Transaction;
}

export interface MissHabitInput {
  habitId: string;
  userId: string;
  date: string;
  transaction?: Transaction;
}

export interface HabitStreakResult {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  scheduledDaysOnly: true;
}

export interface HabitCompletionResult {
  habitId: string;
  date: string;
  completed: boolean;
  duplicate: boolean;
  xpAwarded: number;
  streak: HabitStreakResult;
  streakBonusAwarded: boolean;
}

export interface HabitMissResult {
  habitId: string;
  date: string;
  missed: boolean;
  duplicate: boolean;
  xpDeducted: number;
  currentXp: number;
}

export interface HabitSummary {
  habitId: string;
  name: string;
  scheduleDays: number[];
  currentStreak: number;
  longestStreak: number;
  archived: boolean;
}

export interface HabitServiceContract {
  createHabit(input: CreateHabitInput): Promise<HabitSummary>;
  updateHabit(input: UpdateHabitInput): Promise<HabitSummary>;
  archiveHabit(userId: string, habitId: string): Promise<void>;
  getMyHabits(userId: string): Promise<HabitSummary[]>;
  completeHabit(input: CompleteHabitInput): Promise<HabitCompletionResult>;
  markMissed(input: MissHabitInput): Promise<HabitMissResult>;
  calculateStreak(
    userId: string,
    habitId: string,
    referenceDate: string,
  ): Promise<HabitStreakResult>;
}