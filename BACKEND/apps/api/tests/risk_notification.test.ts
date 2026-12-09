import { describe, it, expect, beforeEach } from 'vitest';

import db from '../src/db/models/index.js';

import {
  createRiskNotifications,
} from '../src/modules/risk/risk.notification.service.js';

import type {
  RiskMonitoringResult,
} from '../src/modules/risk/risk.monitoring.service.js';

import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

describe('Phase 6 Stage 4B: Risk Notifications', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  const weekStart = '2026-12-14';

  function createMonitoringResult(
    studentId: string,
    eventType: 'new_high_risk' | 'risk_escalated' = 'risk_escalated',
  ): RiskMonitoringResult {
    const previousLabel = eventType === 'new_high_risk' ? null : 'low';
    const currentLabel = eventType === 'new_high_risk' ? 'high' : 'medium';

    return {
      weekStart,
      previousWeekStart: '2026-12-07',
      studentsReviewed: 1,
      escalationsDetected: 1,
      newHighRiskStudents: eventType === 'new_high_risk' ? 1 : 0,
      events: [{
        studentId,
        weekStart,
        previousWeekStart: '2026-12-07',
        previousLabel,
        currentLabel,
        eventType,
      }],
    };
  }

  it('creates a notification for the affected student', async () => {
    const student = await createTestUser({
      email: 'notification_student@test.com',
      role: 'student',
    });

    const result = await createRiskNotifications(
      createMonitoringResult(student.id),
    );

    const notification = await db.Notification.findOne({
      where: { userId: student.id },
    });

    expect(notification).not.toBeNull();
    expect(notification!.type).toBe('academic');
    expect(notification!.title).toBe('Academic Risk Level Increased');
    expect(notification!.referenceType).toBe('student_risk');
    expect(notification!.referenceId).toBe(student.id);
    expect(notification!.dedupeKey).toBe(
      `risk:${weekStart}:risk_escalated:student:${student.id}`,
    );

    expect(result.studentNotificationsCreated).toBe(1);
    expect(result.notificationsCreated).toBe(1);
  });

  it('creates a notification for the responsible teacher', async () => {
    const teacher = await createTestUser({
      email: 'notification_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'notification_teacher_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);

    const result = await createRiskNotifications(
      createMonitoringResult(student.id),
    );

    const teacherNotification = await db.Notification.findOne({
      where: { userId: teacher.id },
    });

    expect(teacherNotification).not.toBeNull();
    expect(teacherNotification!.title).toBe(
      'Student Academic Risk Alert',
    );
    expect(teacherNotification!.type).toBe('academic');
    expect(teacherNotification!.referenceId).toBe(student.id);
    expect(teacherNotification!.body).toContain('Previous level: low');
    expect(teacherNotification!.body).toContain('Current level: medium');

    expect(result.teacherNotificationsCreated).toBe(1);
    expect(result.notificationsCreated).toBe(2);
  });

  it('creates only one teacher notification across multiple sections', async () => {
    const teacher = await createTestUser({
      email: 'notification_multi_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'notification_multi_student@test.com',
      role: 'student',
    });

    const firstCourse = await createTestCourse();
    const secondCourse = await createTestCourse();

    const firstSection = await createTestSection(
      firstCourse,
      teacher.id,
    );

    const secondSection = await createTestSection(
      secondCourse,
      teacher.id,
    );

    await enrollStudent(student.id, firstSection);
    await enrollStudent(student.id, secondSection);

    const result = await createRiskNotifications(
      createMonitoringResult(student.id),
    );

    const teacherNotifications = await db.Notification.findAll({
      where: { userId: teacher.id },
    });

    expect(teacherNotifications).toHaveLength(1);
    expect(result.teacherNotificationsCreated).toBe(1);
    expect(result.notificationsCreated).toBe(2);
  });

  it('does not create duplicate notifications when executed repeatedly', async () => {
    const teacher = await createTestUser({
      email: 'notification_repeat_teacher@test.com',
      role: 'teacher',
    });

    const student = await createTestUser({
      email: 'notification_repeat_student@test.com',
      role: 'student',
    });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await enrollStudent(student.id, sectionId);

    const monitoring = createMonitoringResult(student.id);

    const firstResult = await createRiskNotifications(monitoring);
    const secondResult = await createRiskNotifications(monitoring);

    const notifications = await db.Notification.findAll({
      where: {
        referenceId: student.id,
      },
    });

    expect(firstResult.notificationsCreated).toBe(2);
    expect(secondResult.notificationsCreated).toBe(0);
    expect(secondResult.duplicatesSkipped).toBe(2);
    expect(notifications).toHaveLength(2);
  });

  it('notifies a student even when no teacher or section is assigned', async () => {
    const student = await createTestUser({
      email: 'notification_no_section@test.com',
      role: 'student',
    });

    const result = await createRiskNotifications(
      createMonitoringResult(student.id),
    );

    const notifications = await db.Notification.findAll({
      where: { userId: student.id },
    });

    expect(notifications).toHaveLength(1);
    expect(result.studentNotificationsCreated).toBe(1);
    expect(result.teacherNotificationsCreated).toBe(0);
    expect(result.notificationsCreated).toBe(1);
  });

  it('creates the correct message for a newly identified high-risk student', async () => {
    const student = await createTestUser({
      email: 'notification_new_high@test.com',
      role: 'student',
    });

    await createRiskNotifications(
      createMonitoringResult(student.id, 'new_high_risk'),
    );

    const notification = await db.Notification.findOne({
      where: { userId: student.id },
    });

    expect(notification).not.toBeNull();
    expect(notification!.title).toBe('Academic Risk Alert');
    expect(notification!.body).toContain('high-risk status');
    expect(notification!.dedupeKey).toBe(
      `risk:${weekStart}:new_high_risk:student:${student.id}`,
    );
  });
});
