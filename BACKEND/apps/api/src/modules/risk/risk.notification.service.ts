import { QueryTypes } from 'sequelize';
import sequelize from '../../db/sequelize.js';
import db from '../../db/models/index.js';
import type { RiskMonitoringResult } from './risk.monitoring.service.js';

interface TeacherRecipientRow {
  teacherId: string;
}

export interface RiskNotificationResult {
  weekStart: string;
  eventsProcessed: number;
  notificationsCreated: number;
  studentNotificationsCreated: number;
  teacherNotificationsCreated: number;
  duplicatesSkipped: number;
}

function describeRiskChange(
  event: RiskMonitoringResult['events'][number],
): { title: string; body: string } {
  if (event.eventType === 'new_high_risk') {
    return {
      title: 'Academic Risk Alert',
      body: 'Your latest academic assessment indicates a high-risk status. Please review your academic progress and contact your teacher for support.',
    };
  }

  return {
    title: 'Academic Risk Level Increased',
    body: `Your academic risk level increased from ${event.previousLabel} to ${event.currentLabel}. Please review your progress and discuss improvement steps with your teacher.`,
  };
}

/**
 * Phase 6 Stage 4B
 *
 * Creates academic notifications for students and their teachers
 * when weekly academic risk monitoring detects an escalation.
 *
 * Uses deterministic dedupe keys to make repeated execution safe.
 */
export async function createRiskNotifications(
  monitoring: RiskMonitoringResult,
): Promise<RiskNotificationResult> {
  const result: RiskNotificationResult = {
    weekStart: monitoring.weekStart,
    eventsProcessed: monitoring.events.length,
    notificationsCreated: 0,
    studentNotificationsCreated: 0,
    teacherNotificationsCreated: 0,
    duplicatesSkipped: 0,
  };

  for (const event of monitoring.events) {
    const message = describeRiskChange(event);

    const studentDedupeKey =
      `risk:${event.weekStart}:${event.eventType}:student:${event.studentId}`;

    const [, studentCreated] = await db.Notification.findOrCreate({
      where: { dedupeKey: studentDedupeKey },
      defaults: {
        userId: event.studentId,
        type: 'academic',
        title: message.title,
        body: message.body,
        referenceType: 'student_risk',
        referenceId: event.studentId,
        dedupeKey: studentDedupeKey,
        readAt: null,
      },
    });

    if (studentCreated) {
      result.notificationsCreated++;
      result.studentNotificationsCreated++;
    } else {
      result.duplicatesSkipped++;
    }

    // Find distinct active teachers responsible for this student.
    const teachers = await sequelize.query<TeacherRecipientRow>(
      `
      SELECT DISTINCT s."teacherId" AS "teacherId"
      FROM "Sections" s
      INNER JOIN "Enrollments" e
        ON e."sectionId" = s.id
      INNER JOIN "Users" t
        ON t.id = s."teacherId"
      WHERE e."studentId" = :studentId
        AND t.role = 'teacher'
        AND t."isActive" = TRUE
      ORDER BY s."teacherId" ASC
      `,
      {
        replacements: { studentId: event.studentId },
        type: QueryTypes.SELECT,
      },
    );

    for (const teacher of teachers) {
      const teacherDedupeKey =
        `risk:${event.weekStart}:${event.eventType}:teacher:${teacher.teacherId}:${event.studentId}`;

      const [, teacherCreated] = await db.Notification.findOrCreate({
        where: { dedupeKey: teacherDedupeKey },
        defaults: {
          userId: teacher.teacherId,
          type: 'academic',
          title: 'Student Academic Risk Alert',
          body:
            `A student in your section has experienced an academic risk change. ` +
            `Previous level: ${event.previousLabel ?? 'No previous snapshot'}. ` +
            `Current level: ${event.currentLabel}. ` +
            `Please review the student's academic progress.`,
          referenceType: 'student_risk',
          referenceId: event.studentId,
          dedupeKey: teacherDedupeKey,
          readAt: null,
        },
      });

      if (teacherCreated) {
        result.notificationsCreated++;
        result.teacherNotificationsCreated++;
      } else {
        result.duplicatesSkipped++;
      }
    }
  }

  return result;
}
