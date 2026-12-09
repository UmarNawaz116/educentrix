
import db from '../../db/models/index.js';
import type { RiskLabel } from './risk.scoring.js';

export type RiskMonitoringEventType =
  | 'new_high_risk'
  | 'risk_escalated';

export interface RiskMonitoringEvent {
  studentId: string;
  weekStart: string;
  previousWeekStart: string;
  previousLabel: RiskLabel | null;
  currentLabel: RiskLabel;
  eventType: RiskMonitoringEventType;
}

export interface RiskMonitoringResult {
  weekStart: string;
  previousWeekStart: string;
  studentsReviewed: number;
  escalationsDetected: number;
  newHighRiskStudents: number;
  events: RiskMonitoringEvent[];
}

function validateWeekStart(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('weekStart must use YYYY-MM-DD format.');
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error('weekStart must be a valid calendar date.');
  }
}

function getPreviousWeekStart(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 7);
  return date.toISOString().slice(0, 10);
}

function getRiskRank(label: RiskLabel): number {
  const ranks: Record<RiskLabel, number> = {
    low: 0,
    medium: 1,
    high: 2,
  };

  return ranks[label];
}

export async function monitorWeeklyRiskChanges(
  weekStart: string,
): Promise<RiskMonitoringResult> {
  validateWeekStart(weekStart);

  const previousWeekStart = getPreviousWeekStart(weekStart);

  const [currentSnapshots, previousSnapshots] = await Promise.all([
    db.RiskSnapshot.findAll({
      where: { weekStart },
      order: [['studentId', 'ASC']],
    }),

    db.RiskSnapshot.findAll({
      where: { weekStart: previousWeekStart },
    }),
  ]);

  const previousByStudent = new Map(
    previousSnapshots.map((snapshot) => [
      snapshot.studentId,
      snapshot,
    ]),
  );

  const events: RiskMonitoringEvent[] = [];

  for (const current of currentSnapshots) {
    const previous = previousByStudent.get(current.studentId);

    const currentLabel = current.label as RiskLabel;
    const previousLabel = previous
      ? previous.label as RiskLabel
      : null;

    let eventType: RiskMonitoringEventType | null = null;

    if (!previous && currentLabel === 'high') {
      eventType = 'new_high_risk';
    } else if (
      previousLabel !== null &&
      getRiskRank(currentLabel) > getRiskRank(previousLabel)
    ) {
      eventType = 'risk_escalated';
    }

    if (!eventType) continue;

    events.push({
      studentId: current.studentId,
      weekStart,
      previousWeekStart,
      previousLabel,
      currentLabel,
      eventType,
    });
  }

  return {
    weekStart,
    previousWeekStart,
    studentsReviewed: currentSnapshots.length,
    escalationsDetected: events.length,
    newHighRiskStudents: events.filter(
      (event) => event.eventType === 'new_high_risk',
    ).length,
    events,
  };
}
