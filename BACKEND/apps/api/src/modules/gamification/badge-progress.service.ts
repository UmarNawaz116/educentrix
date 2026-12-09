import { Op, type Transaction } from 'sequelize';
import db from '../../db/models/index.js';
import type { BadgeEvaluationInput } from './badge.service.js';

interface HabitLogForStreak {
  date: string;
  status: 'COMPLETED' | 'MISSED';
}

interface HabitForStreak {
  id: string;
  scheduleDays: number[];
}

export type BadgeProgress = Omit<
  BadgeEvaluationInput,
  'userId' | 'transaction'
>;

function validateReferenceDate(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('referenceDate must use YYYY-MM-DD format.');
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (date.toISOString().slice(0, 10) !== value) {
    throw new Error('referenceDate must be a valid calendar date.');
  }
}

/**
 * Calculate the longest consecutive scheduled-day habit streak.
 * Only COMPLETED scheduled days count toward the streak.
 * MISSED or absent scheduled days break the streak.
 */
function calculateLongestHabitStreak(
  scheduleDays: number[],
  logs: HabitLogForStreak[],
  referenceDate: string,
): number {
  if (logs.length === 0) return 0;

  const [year, month, day] = referenceDate.split('-').map(Number);

  const reference = new Date(
    Date.UTC(year, month - 1, day),
  );

  const firstDate = logs.reduce(
    (earliest, log) =>
      log.date < earliest ? log.date : earliest,
    logs[0].date,
  );

  const [firstYear, firstMonth, firstDay] =
    firstDate.split('-').map(Number);

  const cursor = new Date(
    Date.UTC(firstYear, firstMonth - 1, firstDay),
  );

  const scheduledDays = new Set(scheduleDays);
  const logsByDate = new Map(
    logs.map((log) => [log.date, log.status]),
  );

  let runningStreak = 0;
  let longestStreak = 0;

  while (cursor <= reference) {
    const currentDate = cursor.toISOString().slice(0, 10);

    if (scheduledDays.has(cursor.getUTCDay())) {
      if (logsByDate.get(currentDate) === 'COMPLETED') {
        runningStreak += 1;
        longestStreak = Math.max(
          longestStreak,
          runningStreak,
        );
      } else {
        runningStreak = 0;
      }
    }

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return longestStreak;
}

/**
 * Centralized badge progress calculation.
 *
 * All database reads participate in the caller's transaction.
 */
export async function getBadgeProgress(
  userId: string,
  referenceDate: string,
  transaction: Transaction,
): Promise<BadgeProgress> {
  validateReferenceDate(referenceDate);

  const submissions = await db.Submission.findAll({
    where: { studentId: userId },
    attributes: ['id', 'isLate', 'submittedAt'],
    order: [
      ['submittedAt', 'DESC'],
      ['id', 'DESC'],
    ],
    transaction,
  });

  let consecutiveOnTimeSubmissions = 0;

  for (const submission of submissions) {
    if (submission.isLate) break;
    consecutiveOnTimeSubmissions += 1;
  }

  const completedStudyBlocks = await db.PlannerBlock.count({
    where: {
      userId,
      completedAt: { [Op.not]: null },
    },
    transaction,
  });

  const habits = await db.Habit.findAll({
    where: { userId },
    attributes: ['id', 'scheduleDays'],
    transaction,
  }) as unknown as HabitForStreak[];

  let longestHabitStreak = 0;

  for (const habit of habits) {
    const logs = await db.HabitLog.findAll({
      where: {
        habitId: habit.id,
        date: { [Op.lte]: referenceDate },
      },
      attributes: ['date', 'status'],
      order: [['date', 'ASC']],
      transaction,
    }) as unknown as HabitLogForStreak[];

    longestHabitStreak = Math.max(
      longestHabitStreak,
      calculateLongestHabitStreak(
        habit.scheduleDays,
        logs,
        referenceDate,
      ),
    );
  }

  return {
    submissionCount: submissions.length,
    consecutiveOnTimeSubmissions,
    longestHabitStreak,
    completedStudyBlocks,
  };
}

export default {
  getBadgeProgress,
};
