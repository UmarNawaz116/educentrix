import {
  generateWeeklyRiskSnapshots,
  type GenerateRiskSnapshotsResult,
} from './risk.snapshot.service.js';

import {
  monitorWeeklyRiskChanges,
  type RiskMonitoringResult,
} from './risk.monitoring.service.js';

import {
  createRiskNotifications,
  type RiskNotificationResult,
} from './risk.notification.service.js';

export interface WeeklyRiskAutomationResult {
  weekStart: string;
  executedAt: string;
  snapshots: GenerateRiskSnapshotsResult;
  monitoring: RiskMonitoringResult;
  notifications: RiskNotificationResult;
}

/**
 * Returns the Monday of the most recently completed
 * reporting week using UTC.
 *
 * The current week is never processed prematurely.
 */
export function getPreviousCompletedWeekStart(
  asOf: Date = new Date(),
): string {
  if (
    !(asOf instanceof Date) ||
    !Number.isFinite(asOf.getTime())
  ) {
    throw new Error('asOf must be a valid Date.');
  }

  const date = new Date(asOf);

  const daysSinceMonday = (date.getUTCDay() + 6) % 7;

  date.setUTCDate(
    date.getUTCDate() - daysSinceMonday - 7,
  );

  return date.toISOString().slice(0, 10);
}

/**
 * Phase 6 Stage 4C
 *
 * Complete automated weekly academic risk workflow.
 *
 * Execution order:
 * 1. Generate weekly risk snapshots.
 * 2. Detect newly high-risk and escalated students.
 * 3. Create student and teacher notifications.
 */
export async function runWeeklyRiskAutomation(
  asOf: Date = new Date(),
): Promise<WeeklyRiskAutomationResult> {
  if (
    !(asOf instanceof Date) ||
    !Number.isFinite(asOf.getTime())
  ) {
    throw new Error('asOf must be a valid Date.');
  }

  const weekStart = getPreviousCompletedWeekStart(asOf);

  console.info(
    `[Risk Automation] Starting week ${weekStart}`,
  );

  const snapshots = await generateWeeklyRiskSnapshots(
    weekStart,
    asOf,
  );

  const monitoring: RiskMonitoringResult =
    await monitorWeeklyRiskChanges(weekStart);

  const notifications: RiskNotificationResult =
    await createRiskNotifications(monitoring);

  const result: WeeklyRiskAutomationResult = {
    weekStart,
    executedAt: asOf.toISOString(),
    snapshots,
    monitoring,
    notifications,
  };

  console.info('[Risk Automation] Completed:', {
    weekStart,
    assessedStudents: snapshots.assessedStudents,
    skippedStudents: snapshots.skippedStudents,
    escalationsDetected: monitoring.escalationsDetected,
    notificationsCreated: notifications.notificationsCreated,
    duplicatesSkipped: notifications.duplicatesSkipped,
  });

  return result;
}
