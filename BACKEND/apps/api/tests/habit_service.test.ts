import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { Op, QueryTypes } from 'sequelize';
import db from '../src/db/models/index.js';
import sequelize from '../src/db/sequelize.js';
import habitService, { HabitServiceError } from '../src/modules/gamification/habit.service.js';
import type { CreateHabitInput } from '../src/modules/gamification/habit.types.js';
import {
  createTestCourse,
  createTestSection,
  createTestUser,
  testPool,
  truncateAll,
} from './helpers.js';

let userCounter = 0;

async function createStudent(): Promise<string> {
  const user = await createTestUser({
    email: `habit_${Date.now()}_${userCounter++}@test.com`,
  });
  await db.GamificationProfile.create({ userId: user.id });
  return user.id;
}

async function createHabit(
  userId: string,
  scheduleDays = [0, 1, 2, 3, 4, 5, 6],
  name = 'Daily reading',
): Promise<string> {
  const result = await habitService.createHabit({ userId, name, scheduleDays });
  return result.habitId;
}

function addDays(date: string, days: number): string {
  const shifted = new Date(`${date}T00:00:00.000Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

async function completeRange(
  userId: string,
  habitId: string,
  firstDate: string,
  count: number,
): Promise<void> {
  for (let offset = 0; offset < count; offset += 1) {
    await habitService.completeHabit({ userId, habitId, date: addDays(firstDate, offset) });
  }
}

describe('Habit Engine service', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
    await sequelize.close();
  });

  it('creates a habit with its schedule and empty streak', async () => {
    const userId = await createStudent();
    const habit = await habitService.createHabit({
      userId,
      name: '  Read  ',
      scheduleDays: [1, 3, 5],
    });

    expect(habit).toMatchObject({
      name: 'Read',
      scheduleDays: [1, 3, 5],
      currentStreak: 0,
      longestStreak: 0,
      archived: false,
    });
    expect((await db.Habit.findByPk(habit.habitId))?.scheduleDays).toEqual([1, 3, 5]);
  });

  it('updates habit names and an unlogged schedule', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [1, 3]);
    const updated = await habitService.updateHabit({
      userId,
      habitId,
      name: 'Exercise',
      scheduleDays: [2, 4],
    });

    expect(updated).toMatchObject({ name: 'Exercise', scheduleDays: [2, 4] });
  });

  it('archives a habit and makes the archived state visible', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await habitService.archiveHabit(userId, habitId);

    expect((await habitService.getMyHabits(userId))[0].archived).toBe(true);
  });

  it('isolates habit reads and writes to the owning student', async () => {
    const ownerId = await createStudent();
    const otherId = await createStudent();
    const habitId = await createHabit(ownerId);

    expect(await habitService.getMyHabits(otherId)).toEqual([]);
    await expect(habitService.updateHabit({ userId: otherId, habitId, name: 'Stolen' }))
      .rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(habitService.completeHabit({
      userId: otherId,
      habitId,
      date: '2026-01-01',
    })).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it.each([
    [],
    [1, 1],
    [-1],
    [7],
    [0, 1, 2, 3, 4, 5, 6, 0],
  ])('rejects invalid weekday schedules', async (scheduleDays) => {
    const userId = await createStudent();
    await expect(habitService.createHabit({
      userId,
      name: 'Invalid schedule',
      scheduleDays,
    })).rejects.toBeInstanceOf(HabitServiceError);
  });

  it('accepts a schedule containing all seven unique weekdays', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [6, 0, 5, 1, 4, 2, 3]);

    expect((await db.Habit.findByPk(habitId))?.scheduleDays).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('completes a habit on a scheduled date and awards ten XP', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [4]);
    const result = await habitService.completeHabit({ userId, habitId, date: '2026-01-01' });

    expect(result).toMatchObject({
      completed: true,
      duplicate: false,
      xpAwarded: 10,
      streak: { currentStreak: 1, longestStreak: 1, completedToday: true },
      streakBonusAwarded: false,
    });
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(10);
    expect((await db.HabitLog.findOne({ where: { habitId } }))?.status).toBe('COMPLETED');
  });

  it('rejects completion on an unscheduled weekday', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [1]);

    await expect(habitService.completeHabit({ userId, habitId, date: '2026-01-01' }))
      .rejects.toMatchObject({ code: 'NOT_SCHEDULED' });
  });

  it('does not award XP or create a second log for duplicate completion', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const input = { userId, habitId, date: '2026-01-01' };
    await habitService.completeHabit(input);
    const duplicate = await habitService.completeHabit(input);

    expect(duplicate).toMatchObject({ duplicate: true, xpAwarded: 0 });
    expect(await db.HabitLog.count({ where: { habitId } })).toBe(1);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('counts only scheduled weekdays in a streak', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [1, 3, 5]);
    await completeRange(userId, habitId, '2026-01-05', 1);
    await habitService.completeHabit({ userId, habitId, date: '2026-01-07' });
    await habitService.completeHabit({ userId, habitId, date: '2026-01-09' });

    const streak = await habitService.calculateStreak(userId, habitId, '2026-01-10');
    expect(streak).toMatchObject({ currentStreak: 3, longestStreak: 3, completedToday: false });
  });

  it('does not break a streak on non-scheduled calendar days', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId, [1, 3, 5]);
    await habitService.completeHabit({ userId, habitId, date: '2026-01-05' });
    await habitService.completeHabit({ userId, habitId, date: '2026-01-07' });
    await habitService.completeHabit({ userId, habitId, date: '2026-01-09' });

    expect((await habitService.calculateStreak(userId, habitId, '2026-01-10')).currentStreak).toBe(3);
  });

  it('breaks a streak on a missed scheduled date', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await habitService.completeHabit({ userId, habitId, date: '2026-01-01' });
    await habitService.completeHabit({ userId, habitId, date: '2026-01-02' });
    await habitService.markMissed({ userId, habitId, date: '2026-01-03' });

    expect(await habitService.calculateStreak(userId, habitId, '2026-01-03')).toMatchObject({
      currentStreak: 0,
      longestStreak: 2,
      completedToday: false,
    });
  });

  it('awards the seven-day streak bonus exactly when the seventh scheduled completion is reached', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2026-01-01', 6);
    const seventh = await habitService.completeHabit({
      userId,
      habitId,
      date: '2026-01-07',
    });

    expect(seventh).toMatchObject({ xpAwarded: 60, streakBonusAwarded: true });
    expect((await db.XpTransaction.findOne({
      where: { userId, sourceType: 'HABIT_STREAK' },
    }))?.amount).toBe(50);
  });

  it('does not repeat the seven-day bonus on days eight, nine, or ten', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2026-01-01', 7);
    const eighth = await habitService.completeHabit({ userId, habitId, date: '2026-01-08' });
    const ninth = await habitService.completeHabit({ userId, habitId, date: '2026-01-09' });
    const tenth = await habitService.completeHabit({ userId, habitId, date: '2026-01-10' });

    expect([eighth, ninth, tenth].map((result) => result.streakBonusAwarded)).toEqual([
      false,
      false,
      false,
    ]);
    expect(await db.XpTransaction.count({ where: { userId, sourceType: 'HABIT_STREAK' } })).toBe(1);
  });

  it('awards a new seven-day bonus after a missed day breaks the previous streak', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2026-01-01', 7);
    await habitService.markMissed({ userId, habitId, date: '2026-01-08' });
    await completeRange(userId, habitId, '2026-01-09', 6);
    const secondSeventh = await habitService.completeHabit({ userId, habitId, date: '2026-01-15' });

    expect(secondSeventh).toMatchObject({ streak: { currentStreak: 7 }, streakBonusAwarded: true });
    expect(await db.XpTransaction.count({ where: { userId, sourceType: 'HABIT_STREAK' } })).toBe(2);
  });

  it('deducts missed-deadline XP once and records the actual amount', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await db.GamificationProfile.update({ xp: 100 }, { where: { userId } });
    const result = await habitService.markMissed({ userId, habitId, date: '2026-01-01' });

    expect(result).toMatchObject({ missed: true, duplicate: false, xpDeducted: 20, currentXp: 80 });
    expect((await db.XpTransaction.findOne({ where: { userId } }))?.amount).toBe(-20);
  });

  it('prevents a duplicate missed deadline deduction', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const input = { userId, habitId, date: '2026-01-01' };
    await habitService.markMissed(input);
    const duplicate = await habitService.markMissed(input);

    expect(duplicate).toMatchObject({ duplicate: true, xpDeducted: 0, currentXp: 0 });
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('protects the XP zero floor and reports the applied deduction', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await db.GamificationProfile.update({ xp: 10 }, { where: { userId } });
    const result = await habitService.markMissed({ userId, habitId, date: '2026-01-01' });

    expect(result).toMatchObject({ xpDeducted: 10, currentXp: 0 });
    expect((await db.XpTransaction.findOne({ where: { userId } }))?.amount).toBe(-10);
  });

  it('rolls back habit log and XP changes with a caller-owned transaction', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const transaction = await sequelize.transaction();
    await habitService.completeHabit({ userId, habitId, date: '2026-01-01', transaction });
    await transaction.rollback();

    expect(await db.HabitLog.count({ where: { habitId } })).toBe(0);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(0);
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(0);
  });

  it('commits habit logs, XP, and badges through an external transaction', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const transaction = await sequelize.transaction();
    await habitService.completeHabit({ userId, habitId, date: '2026-01-01', transaction });
    const rows = await sequelize.query<{ value: number }>('SELECT 1 AS value', {
      transaction,
      type: QueryTypes.SELECT,
    });
    await transaction.commit();

    expect(rows[0].value).toBe(1);
    expect(await db.HabitLog.count({ where: { habitId } })).toBe(1);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
  });

  it('serializes concurrent completion requests into one log and one XP award', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const input = { userId, habitId, date: '2026-01-01' };
    const results = await Promise.all([
      habitService.completeHabit(input),
      habitService.completeHabit(input),
    ]);

    expect(results.filter((result) => result.duplicate)).toHaveLength(1);
    expect(await db.HabitLog.count({ where: { habitId } })).toBe(1);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(10);
  });

  it('serializes concurrent missed requests into one log and one deduction', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await db.GamificationProfile.update({ xp: 100 }, { where: { userId } });
    const input = { userId, habitId, date: '2026-01-01' };
    const results = await Promise.all([
      habitService.markMissed(input),
      habitService.markMissed(input),
    ]);

    expect(results.filter((result) => result.duplicate)).toHaveLength(1);
    expect(await db.HabitLog.count({ where: { habitId } })).toBe(1);
    expect(await db.XpTransaction.count({ where: { userId } })).toBe(1);
    expect((await db.GamificationProfile.findOne({ where: { userId } }))?.xp).toBe(80);
  });

  it('prevents schedule changes after the first log but still permits renaming', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await habitService.completeHabit({ userId, habitId, date: '2026-01-01' });

    await expect(habitService.updateHabit({ userId, habitId, scheduleDays: [1, 2] }))
      .rejects.toMatchObject({ code: 'SCHEDULE_IMMUTABLE' });
    await expect(habitService.updateHabit({ userId, habitId, name: 'Renamed' }))
      .resolves.toMatchObject({ name: 'Renamed' });
  });

  it('rejects completion and missed-day entries for archived habits', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await habitService.archiveHabit(userId, habitId);

    await expect(habitService.completeHabit({ userId, habitId, date: '2026-01-01' }))
      .rejects.toMatchObject({ code: 'ARCHIVED' });
    await expect(habitService.markMissed({ userId, habitId, date: '2026-01-01' }))
      .rejects.toMatchObject({ code: 'ARCHIVED' });
  });

  it('does not allow a completed date to be marked missed', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await habitService.completeHabit({ userId, habitId, date: '2026-01-01' });

    await expect(habitService.markMissed({ userId, habitId, date: '2026-01-01' }))
      .rejects.toMatchObject({ code: 'DATE_ALREADY_COMPLETED' });
  });

  it('calculates streaks correctly across month and year boundaries', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2025-12-30', 5);

    expect(await habitService.calculateStreak(userId, habitId, '2026-01-03')).toMatchObject({
      currentStreak: 5,
      longestStreak: 5,
      completedToday: true,
    });
  });

  it('rejects invalid calendar dates and malformed IDs', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);

    await expect(habitService.calculateStreak(userId, habitId, '2026-02-30'))
      .rejects.toBeInstanceOf(HabitServiceError);
    await expect(habitService.calculateStreak('not-a-uuid', habitId, '2026-01-01'))
      .rejects.toBeInstanceOf(HabitServiceError);
  });

  it('integrates streak badges using persisted submission and planner progress', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2026-01-01', 7);

    const badge = await db.Badge.findOne({ where: { code: 'SEVEN_DAY_STREAK' } });
    expect(badge).not.toBeNull();
    expect(await db.UserBadge.count({ where: { userId, badgeId: badge?.id } })).toBe(1);
    expect(await db.Submission.count({ where: { studentId: userId } })).toBe(0);
    expect(await db.PlannerBlock.count({ where: { userId, completedAt: { [Op.not]: null } } })).toBe(0);
  });

  it('derives submission streak and completed-block badge metrics from persisted records', async () => {
    const userId = await createStudent();
    const teacher = await createTestUser({
      role: 'teacher',
      email: `habit_teacher_${Date.now()}_${userCounter++}@test.com`,
    });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    for (let index = 0; index < 6; index += 1) {
      const assessment = await db.Assessment.create({
        sectionId,
        createdBy: teacher.id,
        type: 'assignment',
        title: `Metric assessment ${index}`,
        description: null,
        dueDate: new Date(`2026-02-${String(index + 1).padStart(2, '0')}T12:00:00.000Z`),
        maxMarks: 100,
      });
      await db.Submission.create({
        assessmentId: assessment.id,
        studentId: userId,
        fileUrl: 'https://test.invalid/file',
        filePublicId: `habit-metric-${index}`,
        submittedAt: new Date(`2026-02-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`),
        isLate: index === 5,
      });
    }

    for (let index = 0; index < 10; index += 1) {
      await db.PlannerBlock.create({
        userId,
        title: `Completed block ${index}`,
        startAt: new Date('2026-01-01T10:00:00.000Z'),
        endAt: new Date('2026-01-01T11:00:00.000Z'),
        completedAt: new Date('2026-01-01T11:00:00.000Z'),
      });
    }

    const habitId = await createHabit(userId);
    await completeRange(userId, habitId, '2026-01-01', 7);

    const ownedCodes = (await db.UserBadge.findAll({
      where: { userId },
      include: [{ model: db.Badge, as: 'badge', attributes: ['code'] }],
    })).map((userBadge) => (userBadge.get('badge') as { code: string }).code);
    expect(ownedCodes).toContain('FIRST_SUBMISSION');
    expect(ownedCodes).toContain('SEVEN_DAY_STREAK');
    expect(ownedCodes).toContain('TEN_STUDY_BLOCKS');
    expect(ownedCodes).not.toContain('FIVE_ON_TIME_SUBMISSIONS');
  });

  it('uses the database default COMPLETED status for historical-compatible log creation', async () => {
    const userId = await createStudent();
    const habitId = await createHabit(userId);
    const log = await db.HabitLog.create({ habitId, date: '2026-01-01' });

    expect(log.status).toBe('COMPLETED');
  });
});