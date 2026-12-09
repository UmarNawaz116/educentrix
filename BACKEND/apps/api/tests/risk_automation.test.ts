import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';

vi.mock('../src/modules/risk/risk.snapshot.service.js', () => ({
  generateWeeklyRiskSnapshots: vi.fn(),
}));

vi.mock('../src/modules/risk/risk.monitoring.service.js', () => ({
  monitorWeeklyRiskChanges: vi.fn(),
}));

vi.mock('../src/modules/risk/risk.notification.service.js', () => ({
  createRiskNotifications: vi.fn(),
}));

import {
  generateWeeklyRiskSnapshots,
} from '../src/modules/risk/risk.snapshot.service.js';

import {
  monitorWeeklyRiskChanges,
} from '../src/modules/risk/risk.monitoring.service.js';

import {
  createRiskNotifications,
} from '../src/modules/risk/risk.notification.service.js';

import {
  getPreviousCompletedWeekStart,
  runWeeklyRiskAutomation,
} from '../src/modules/risk/risk.automation.service.js';

describe('Phase 6 Stage 4C: Weekly Risk Automation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calculates the previous completed week correctly', () => {
    expect(
      getPreviousCompletedWeekStart(
        new Date('2026-12-20T23:59:59.000Z'),
      ),
    ).toBe('2026-12-07');
  });

  it('handles Monday correctly', () => {
    expect(
      getPreviousCompletedWeekStart(
        new Date('2026-12-21T00:15:00.000Z'),
      ),
    ).toBe('2026-12-14');
  });

  it('rejects invalid dates', () => {
    expect(() =>
      getPreviousCompletedWeekStart(
        new Date('invalid'),
      ),
    ).toThrow('asOf must be a valid Date.');
  });

  it('executes snapshots, monitoring and notifications in order', async () => {
    const executionOrder: string[] = [];

    vi.mocked(generateWeeklyRiskSnapshots)
      .mockImplementation(async (weekStart) => {
        executionOrder.push('snapshots');

        return {
          weekStart,
          totalEnrolledStudents: 10,
          assessedStudents: 8,
          skippedStudents: 2,
          snapshotsSaved: 8,
        };
      });

    vi.mocked(monitorWeeklyRiskChanges)
      .mockImplementation(async (weekStart) => {
        executionOrder.push('monitoring');

        return {
          weekStart,
          previousWeekStart: '2026-12-07',
          studentsReviewed: 8,
          escalationsDetected: 2,
          newHighRiskStudents: 1,
          events: [],
        };
      });

    vi.mocked(createRiskNotifications)
      .mockImplementation(async (monitoring) => {
        executionOrder.push('notifications');

        return {
          weekStart: monitoring.weekStart,
          eventsProcessed: 0,
          notificationsCreated: 0,
          studentNotificationsCreated: 0,
          teacherNotificationsCreated: 0,
          duplicatesSkipped: 0,
        };
      });

    const asOf = new Date('2026-12-20T23:59:59.000Z');

    const result = await runWeeklyRiskAutomation(asOf);

    expect(executionOrder).toEqual([
      'snapshots',
      'monitoring',
      'notifications',
    ]);

    expect(result.weekStart).toBe('2026-12-07');
    expect(result.snapshots.assessedStudents).toBe(8);
    expect(result.monitoring.escalationsDetected).toBe(2);

    expect(generateWeeklyRiskSnapshots).toHaveBeenCalledWith(
      '2026-12-07',
      asOf,
    );

    expect(monitorWeeklyRiskChanges).toHaveBeenCalledWith(
      '2026-12-07',
    );

    expect(createRiskNotifications).toHaveBeenCalledTimes(1);
  });

  it('stops execution if snapshot generation fails', async () => {
    vi.mocked(generateWeeklyRiskSnapshots)
      .mockRejectedValue(new Error('Snapshot generation failed'));

    await expect(
      runWeeklyRiskAutomation(
        new Date('2026-12-20T23:59:59.000Z'),
      ),
    ).rejects.toThrow('Snapshot generation failed');

    expect(monitorWeeklyRiskChanges).not.toHaveBeenCalled();
    expect(createRiskNotifications).not.toHaveBeenCalled();
  });

  it('does not execute monitoring if snapshot generation fails', async () => {
    vi.mocked(generateWeeklyRiskSnapshots)
      .mockRejectedValue(new Error('Database unavailable'));

    await expect(
      runWeeklyRiskAutomation(
        new Date('2026-12-20T23:59:59.000Z'),
      ),
    ).rejects.toThrow('Database unavailable');

    expect(monitorWeeklyRiskChanges).toHaveBeenCalledTimes(0);
    expect(createRiskNotifications).toHaveBeenCalledTimes(0);
  });
});
