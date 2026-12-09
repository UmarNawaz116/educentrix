
import { describe, it, expect, beforeEach } from 'vitest';

import db from '../src/db/models/index.js';

import {
  monitorWeeklyRiskChanges,
} from '../src/modules/risk/risk.monitoring.service.js';

import {
  truncateAll,
  createTestUser,
} from './helpers.js';

describe('Phase 6 Stage 4A: Automated Risk Monitoring', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  async function createSnapshot(
    studentId: string,
    weekStart: string,
    label: 'low' | 'medium' | 'high',
  ) {
    return db.RiskSnapshot.create({
      studentId,
      weekStart,
      label,
      submissionRate: 80,
      lateSubmissionRate: 10,
      missedQuizzes: 10,
      quizPerformance: 80,
      assignmentMarks: 80,
      participationScore: 80,
    });
  }

  it('detects low to medium risk escalation', async () => {
    const student = await createTestUser({
      email: 'monitor1@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 'low');
    await createSnapshot(student.id, '2026-12-14', 'medium');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.studentsReviewed).toBe(1);
    expect(result.escalationsDetected).toBe(1);
    expect(result.events[0].eventType).toBe('risk_escalated');
    expect(result.events[0].previousLabel).toBe('low');
    expect(result.events[0].currentLabel).toBe('medium');
  });

  it('detects medium to high risk escalation', async () => {
    const student = await createTestUser({
      email: 'monitor2@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 'medium');
    await createSnapshot(student.id, '2026-12-14', 'high');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.escalationsDetected).toBe(1);
    expect(result.events[0].eventType).toBe('risk_escalated');
  });

  it('detects newly identified high-risk students', async () => {
    const student = await createTestUser({
      email: 'monitor3@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-14', 'high');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.newHighRiskStudents).toBe(1);
    expect(result.events[0].eventType).toBe('new_high_risk');
    expect(result.events[0].previousLabel).toBeNull();
  });

  it('does not flag unchanged high-risk students', async () => {
    const student = await createTestUser({
      email: 'monitor4@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 'high');
    await createSnapshot(student.id, '2026-12-14', 'high');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.escalationsDetected).toBe(0);
    expect(result.events).toHaveLength(0);
  });

  it('does not flag improving students', async () => {
    const student = await createTestUser({
      email: 'monitor5@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 'high');
    await createSnapshot(student.id, '2026-12-14', 'medium');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.escalationsDetected).toBe(0);
  });

  it('does not flag unchanged low-risk students', async () => {
    const student = await createTestUser({
      email: 'monitor6@test.com',
      role: 'student',
    });

    await createSnapshot(student.id, '2026-12-07', 'low');
    await createSnapshot(student.id, '2026-12-14', 'low');

    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.events).toHaveLength(0);
  });

  it('rejects invalid weekStart dates', async () => {
    await expect(
      monitorWeeklyRiskChanges('2026-02-30'),
    ).rejects.toThrow('weekStart must be a valid calendar date.');
  });

  it('returns an empty result when no snapshots exist', async () => {
    const result = await monitorWeeklyRiskChanges('2026-12-14');

    expect(result.studentsReviewed).toBe(0);
    expect(result.escalationsDetected).toBe(0);
    expect(result.events).toHaveLength(0);
  });
});
