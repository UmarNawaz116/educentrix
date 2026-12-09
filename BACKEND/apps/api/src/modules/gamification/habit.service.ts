import { Op, QueryTypes, type Transaction } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import badgeService from './badge.service.js';
import { getBadgeProgress } from './badge-progress.service.js';
import { HABIT_LIMITS, HABIT_SCHEDULE_RULES, HABIT_XP_RULES } from './habit.constants.js';
import type {
  CompleteHabitInput,
  CreateHabitInput,
  HabitCompletionResult,
  HabitMissResult,
  HabitServiceContract,
  HabitStreakResult,
  HabitSummary,
  MissHabitInput,
  UpdateHabitInput,
} from './habit.types.js';
import xpService from './xp.service.js';

type LogStatus = 'COMPLETED' | 'MISSED';

interface HabitLogRow {
  id: string;
  date: string;
  status: LogStatus;
}

interface HabitRecord {
  id: string;
  userId: string;
  name: string;
  scheduleDays: number[];
  archivedAt: Date | null;
  update(
    values: Record<string, unknown>,
    options?: { transaction?: Transaction },
  ): Promise<unknown>;
}

interface StreakMetrics {
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
}

export class HabitServiceError extends Error {
  constructor(
    public readonly code:
      | 'INVALID_INPUT'
      | 'NOT_FOUND'
      | 'FORBIDDEN'
      | 'ARCHIVED'
      | 'NOT_SCHEDULED'
      | 'DATE_ALREADY_MISSED'
      | 'DATE_ALREADY_COMPLETED'
      | 'SCHEDULE_IMMUTABLE',
    message: string,
  ) {
    super(message);
    this.name = 'HabitServiceError';
  }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseDateOnly(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HabitServiceError('INVALID_INPUT', 'date must use YYYY-MM-DD format.');
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.toISOString().slice(0, 10) !== value) {
    throw new HabitServiceError('INVALID_INPUT', 'date must be a valid calendar date.');
  }
  return date;
}

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function shiftDate(date: Date, days: number): Date {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted;
}

function utcToday(): string {
  return formatDateOnly(new Date());
}

function validateId(value: string, field: string): void {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new HabitServiceError('INVALID_INPUT', `${field} must be a valid UUID.`);
  }
}

function validateName(name: string): string {
  if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 150) {
    throw new HabitServiceError('INVALID_INPUT', 'Habit name must contain 1 to 150 characters.');
  }
  return name.trim();
}

function validateScheduleDays(days: number[]): number[] {
  if (
    !Array.isArray(days) ||
    days.length < HABIT_SCHEDULE_RULES.MINIMUM_SCHEDULED_DAYS ||
    days.length > HABIT_SCHEDULE_RULES.MAXIMUM_SCHEDULED_DAYS ||
    days.some((day) =>
      !Number.isInteger(day) ||
      day < HABIT_SCHEDULE_RULES.WEEKDAY_MIN ||
      day > HABIT_SCHEDULE_RULES.WEEKDAY_MAX,
    ) ||
    new Set(days).size !== days.length
  ) {
    throw new HabitServiceError(
      'INVALID_INPUT',
      'scheduleDays must contain one to seven unique weekdays numbered 0 through 6.',
    );
  }
  return [...days].sort((left, right) => left - right);
}

function validateUserAndHabitIds(userId: string, habitId: string): void {
  validateId(userId, 'userId');
  validateId(habitId, 'habitId');
}

async function assertStudent(userId: string, transaction?: Transaction): Promise<void> {
  validateId(userId, 'userId');
  const user = await db.User.findOne({
    where: { id: userId },
    attributes: ['id', 'role'],
    transaction,
  });
  if (!user) {
    throw new HabitServiceError('NOT_FOUND', 'Student not found.');
  }
  if (user.role !== 'student') {
    throw new HabitServiceError('FORBIDDEN', 'Only students can manage habits.');
  }
}

async function findOwnedHabit(
  userId: string,
  habitId: string,
  transaction?: Transaction,
  lock = false,
): Promise<HabitRecord> {
  validateUserAndHabitIds(userId, habitId);
  const habit = await db.Habit.findOne({
    where: { id: habitId, userId },
    transaction,
    ...(lock && transaction ? { lock: transaction.LOCK.UPDATE } : {}),
  });
  if (!habit) {
    throw new HabitServiceError('NOT_FOUND', 'Habit not found.');
  }
  return habit as unknown as HabitRecord;
}

async function getLogs(
  habitId: string,
  referenceDate: string,
  transaction?: Transaction,
): Promise<HabitLogRow[]> {
  return db.HabitLog.findAll({
    where: { habitId, date: { [Op.lte]: referenceDate } },
    attributes: ['id', 'date', 'status'],
    order: [['date', 'ASC']],
    transaction,
  }) as unknown as Promise<HabitLogRow[]>;
}

function calculateMetrics(
  scheduleDays: number[],
  logs: HabitLogRow[],
  referenceDate: string,
): StreakMetrics {
  const reference = parseDateOnly(referenceDate);
  const scheduledDays = new Set(scheduleDays);
  const logByDate = new Map(logs.map((log) => [log.date, log]));
  const completedToday = logByDate.get(referenceDate)?.status === 'COMPLETED';

  let longestStreak = 0;
  let runningStreak = 0;
  if (logs.length > 0) {
    let cursor = parseDateOnly(logs[0].date);
    while (cursor <= reference) {
      const currentDate = formatDateOnly(cursor);
      if (scheduledDays.has(cursor.getUTCDay())) {
        if (logByDate.get(currentDate)?.status === 'COMPLETED') {
          runningStreak += 1;
          longestStreak = Math.max(longestStreak, runningStreak);
        } else {
          runningStreak = 0;
        }
      }
      cursor = shiftDate(cursor, 1);
    }
  }

  let currentStreak = 0;
  if (logs.length > 0) {
    let cursor = reference;
    while (true) {
      const currentDate = formatDateOnly(cursor);
      if (scheduledDays.has(cursor.getUTCDay())) {
        if (logByDate.get(currentDate)?.status !== 'COMPLETED') break;
        currentStreak += 1;
      }
      cursor = shiftDate(cursor, -1);
      if (currentDate <= logs[0].date) break;
    }
  }

  return { currentStreak, longestStreak, completedToday };
}

async function getStreak(
  habit: HabitRecord,
  referenceDate: string,
  transaction?: Transaction,
): Promise<HabitStreakResult> {
  parseDateOnly(referenceDate);
  const logs = await getLogs(habit.id, referenceDate, transaction);
  const metrics = calculateMetrics(habit.scheduleDays, logs, referenceDate);
  return {
    habitId: habit.id,
    currentStreak: metrics.currentStreak,
    longestStreak: metrics.longestStreak,
    completedToday: metrics.completedToday,
    scheduledDaysOnly: true,
  };
}

async function toSummary(
  habit: HabitRecord,
  referenceDate: string,
  transaction?: Transaction,
): Promise<HabitSummary> {
  const streak = await getStreak(habit, referenceDate, transaction);
  return {
    habitId: habit.id,
    name: habit.name,
    scheduleDays: [...habit.scheduleDays],
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    archived: habit.archivedAt !== null,
  };
}

async function insertLog(
  habitId: string,
  date: string,
  status: LogStatus,
  transaction: Transaction,
): Promise<HabitLogRow | undefined> {
  const rows = await sequelize.query<HabitLogRow>(
    `INSERT INTO "HabitLogs" ("habitId", "date", "status", "createdAt", "updatedAt")
     VALUES ($habitId, $date, $status, NOW(), NOW())
     ON CONFLICT ("habitId", "date") DO NOTHING
     RETURNING "id", "date", "status"`,
    {
      bind: { habitId, date, status },
      transaction,
      type: QueryTypes.SELECT,
    },
  );
  return rows[0];
}

async function evaluateBadges(
  userId: string,
  referenceDate: string,
  transaction: Transaction,
): Promise<void> {
  const progress = await getBadgeProgress(userId, referenceDate, transaction);
  await badgeService.evaluateAndAward({ userId, ...progress, transaction });
}

async function processCompletion(
  input: CompleteHabitInput,
  transaction: Transaction,
): Promise<HabitCompletionResult> {
  const habit = await findOwnedHabit(input.userId, input.habitId, transaction, true);
  if (habit.archivedAt) {
    throw new HabitServiceError('ARCHIVED', 'Archived habits cannot be completed.');
  }
  const date = parseDateOnly(input.date);
  if (!habit.scheduleDays.includes(date.getUTCDay())) {
    throw new HabitServiceError('NOT_SCHEDULED', 'This date is not scheduled for the habit.');
  }

  const existing = await db.HabitLog.findOne({
    where: { habitId: habit.id, date: input.date },
    transaction,
  });
  if (existing) {
    if (existing.status === 'MISSED') {
      throw new HabitServiceError('DATE_ALREADY_MISSED', 'This scheduled day was already marked missed.');
    }
    return {
      habitId: habit.id,
      date: input.date,
      completed: true,
      duplicate: true,
      xpAwarded: 0,
      streak: await getStreak(habit, input.date, transaction),
      streakBonusAwarded: false,
    };
  }

  const before = calculateMetrics(
    habit.scheduleDays,
    await getLogs(habit.id, formatDateOnly(shiftDate(date, -1)), transaction),
    formatDateOnly(shiftDate(date, -1)),
  );
  let log = await insertLog(habit.id, input.date, 'COMPLETED', transaction);
  if (!log) {
    const racedLog = await db.HabitLog.findOne({
      where: { habitId: habit.id, date: input.date },
      transaction,
    });
    if (racedLog?.status === 'COMPLETED') {
      return {
        habitId: habit.id,
        date: input.date,
        completed: true,
        duplicate: true,
        xpAwarded: 0,
        streak: await getStreak(habit, input.date, transaction),
        streakBonusAwarded: false,
      };
    }
    throw new HabitServiceError('DATE_ALREADY_MISSED', 'This scheduled day was already marked missed.');
  }

  const completionXp = await xpService.processTransaction({
    userId: input.userId,
    amount: HABIT_XP_RULES.COMPLETION,
    reason: 'HABIT_COMPLETED',
    sourceType: 'HABIT_COMPLETION',
    sourceId: log.id,
    transaction,
  });

  const streak = await getStreak(habit, input.date, transaction);
  let totalXpAwarded = completionXp.appliedAmount;
  let streakBonusAwarded = false;
  if (
    before.currentStreak < HABIT_LIMITS.SEVEN_DAY_STREAK &&
    streak.currentStreak >= HABIT_LIMITS.SEVEN_DAY_STREAK
  ) {
    const bonus = await xpService.processTransaction({
      userId: input.userId,
      amount: HABIT_XP_RULES.SEVEN_DAY_STREAK_BONUS,
      reason: 'SEVEN_DAY_HABIT_STREAK',
      sourceType: 'HABIT_STREAK',
      sourceId: log.id,
      transaction,
    });
    totalXpAwarded += bonus.appliedAmount;
    streakBonusAwarded = true;
  }

  if (
    before.currentStreak !== streak.currentStreak ||
    before.longestStreak !== streak.longestStreak
  ) {
    await evaluateBadges(input.userId, input.date, transaction);
  }

  return {
    habitId: habit.id,
    date: input.date,
    completed: true,
    duplicate: false,
    xpAwarded: totalXpAwarded,
    streak,
    streakBonusAwarded,
  };
}

async function processMiss(
  input: MissHabitInput,
  transaction: Transaction,
): Promise<HabitMissResult> {
  const habit = await findOwnedHabit(input.userId, input.habitId, transaction, true);
  if (habit.archivedAt) {
    throw new HabitServiceError('ARCHIVED', 'Archived habits cannot be marked missed.');
  }
  const date = parseDateOnly(input.date);
  if (!habit.scheduleDays.includes(date.getUTCDay())) {
    throw new HabitServiceError('NOT_SCHEDULED', 'This date is not scheduled for the habit.');
  }

  const existing = await db.HabitLog.findOne({
    where: { habitId: habit.id, date: input.date },
    transaction,
  });
  if (existing?.status === 'COMPLETED') {
    throw new HabitServiceError('DATE_ALREADY_COMPLETED', 'A completed date cannot be marked missed.');
  }
  if (existing?.status === 'MISSED') {
    const profile = await db.GamificationProfile.findOne({
      where: { userId: input.userId },
      transaction,
    });
    if (!profile) throw new Error('Gamification profile is required for habit XP.');
    return {
      habitId: habit.id,
      date: input.date,
      missed: true,
      duplicate: true,
      xpDeducted: 0,
      currentXp: profile.xp,
    };
  }

  const before = calculateMetrics(
    habit.scheduleDays,
    await getLogs(habit.id, formatDateOnly(shiftDate(date, -1)), transaction),
    formatDateOnly(shiftDate(date, -1)),
  );
  const log = await insertLog(habit.id, input.date, 'MISSED', transaction);
  if (!log) {
    const racedLog = await db.HabitLog.findOne({
      where: { habitId: habit.id, date: input.date },
      transaction,
    });
    if (racedLog?.status === 'MISSED') {
      const profile = await db.GamificationProfile.findOne({
        where: { userId: input.userId },
        transaction,
      });
      if (!profile) throw new Error('Gamification profile is required for habit XP.');
      return {
        habitId: habit.id,
        date: input.date,
        missed: true,
        duplicate: true,
        xpDeducted: 0,
        currentXp: profile.xp,
      };
    }
    throw new HabitServiceError('DATE_ALREADY_COMPLETED', 'A completed date cannot be marked missed.');
  }

  const xpResult = await xpService.processTransaction({
    userId: input.userId,
    amount: HABIT_XP_RULES.MISSED_DEADLINE,
    reason: 'MISSED_DEADLINE',
    sourceType: 'MISSED_DEADLINE',
    sourceId: log.id,
    transaction,
  });

  const after = await getStreak(habit, input.date, transaction);
  if (
    before.currentStreak !== after.currentStreak ||
    before.longestStreak !== after.longestStreak
  ) {
    await evaluateBadges(input.userId, input.date, transaction);
  }

  return {
    habitId: habit.id,
    date: input.date,
    missed: true,
    duplicate: false,
    xpDeducted: Math.abs(xpResult.appliedAmount),
    currentXp: xpResult.currentXp,
  };
}

async function withTransaction<T>(
  transaction: Transaction | undefined,
  operation: (transaction: Transaction) => Promise<T>,
): Promise<T> {
  if (transaction) return operation(transaction);
  return sequelize.transaction(operation);
}

export const habitService: HabitServiceContract = {
  async createHabit(input: CreateHabitInput): Promise<HabitSummary> {
    validateId(input?.userId, 'userId');
    const name = validateName(input.name);
    const scheduleDays = validateScheduleDays(input.scheduleDays);
    return sequelize.transaction(async (transaction) => {
      await assertStudent(input.userId, transaction);
      const habit = await db.Habit.create(
        { userId: input.userId, name, scheduleDays },
        { transaction },
      );
      return toSummary(habit as unknown as HabitRecord, utcToday(), transaction);
    });
  },

  async updateHabit(input: UpdateHabitInput): Promise<HabitSummary> {
    validateUserAndHabitIds(input?.userId, input?.habitId);
    if (input.name === undefined && input.scheduleDays === undefined) {
      throw new HabitServiceError('INVALID_INPUT', 'At least one habit field must be provided.');
    }
    const name = input.name === undefined ? undefined : validateName(input.name);
    const scheduleDays = input.scheduleDays === undefined
      ? undefined
      : validateScheduleDays(input.scheduleDays);

    return sequelize.transaction(async (transaction) => {
      await assertStudent(input.userId, transaction);
      const habit = await findOwnedHabit(input.userId, input.habitId, transaction, true);
      if (scheduleDays && scheduleDays.join(',') !== [...habit.scheduleDays].sort((a, b) => a - b).join(',')) {
        const logCount = await db.HabitLog.count({ where: { habitId: habit.id }, transaction });
        if (logCount > 0) {
          throw new HabitServiceError(
            'SCHEDULE_IMMUTABLE',
            'A habit schedule cannot change after its first log.',
          );
        }
      }
      await habit.update(
        {
          ...(name !== undefined ? { name } : {}),
          ...(scheduleDays !== undefined ? { scheduleDays } : {}),
        },
        { transaction },
      );
      return toSummary(habit as unknown as HabitRecord, utcToday(), transaction);
    });
  },

  async archiveHabit(userId: string, habitId: string): Promise<void> {
    validateUserAndHabitIds(userId, habitId);
    await sequelize.transaction(async (transaction) => {
      await assertStudent(userId, transaction);
      const habit = await findOwnedHabit(userId, habitId, transaction, true);
      if (!habit.archivedAt) {
        await habit.update({ archivedAt: new Date() }, { transaction });
      }
    });
  },

  async getMyHabits(userId: string): Promise<HabitSummary[]> {
    validateId(userId, 'userId');
    await assertStudent(userId);
    const habits = await db.Habit.findAll({
      where: { userId },
      order: [['createdAt', 'ASC'], ['id', 'ASC']],
    });
    const referenceDate = utcToday();
    return Promise.all(
      (habits as unknown as HabitRecord[]).map((habit) => toSummary(habit, referenceDate)),
    );
  },

  async completeHabit(input: CompleteHabitInput): Promise<HabitCompletionResult> {
    validateUserAndHabitIds(input?.userId, input?.habitId);
    parseDateOnly(input.date);
    await assertStudent(input.userId, input.transaction);
    return withTransaction(input.transaction, (transaction) => processCompletion(input, transaction));
  },

  async markMissed(input: MissHabitInput): Promise<HabitMissResult> {
    validateUserAndHabitIds(input?.userId, input?.habitId);
    parseDateOnly(input.date);
    await assertStudent(input.userId, input.transaction);
    return withTransaction(input.transaction, (transaction) => processMiss(input, transaction));
  },

  async calculateStreak(
    userId: string,
    habitId: string,
    referenceDate: string,
  ): Promise<HabitStreakResult> {
    validateUserAndHabitIds(userId, habitId);
    parseDateOnly(referenceDate);
    await assertStudent(userId);
    const habit = await findOwnedHabit(userId, habitId);
    return getStreak(habit, referenceDate);
  },
};

export default habitService;
