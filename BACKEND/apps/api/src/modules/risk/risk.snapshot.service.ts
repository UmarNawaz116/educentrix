
import { QueryTypes } from 'sequelize';

import sequelize from '../../db/sequelize.js';
import db from '../../db/models/index.js';
import type {
  RiskSnapshotCreationAttributes,
} from '../../db/models/riskSnapshot.model.js';
import { getStudentRiskMetrics } from './risk.service.js';
import { calculateRiskScore } from './risk.scoring.js';

interface EnrolledStudentRow {
  studentId: string;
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

export interface GenerateRiskSnapshotsResult {
  weekStart: string;
  totalEnrolledStudents: number;
  assessedStudents: number;
  skippedStudents: number;
  snapshotsSaved: number;
}

/**
 * Phase 6 Stage 3C
 *
 * Generates and persists weekly academic risk snapshots.
 *
 * Rules:
 * - Only active enrolled students are evaluated.
 * - Students without sufficient academic evidence are skipped.
 * - Existing snapshots are updated using studentId + weekStart.
 * - Previous reporting weeks remain untouched.
 * - Snapshot persistence is transactional.
 */
export async function generateWeeklyRiskSnapshots(
  weekStart: string,
  asOf: Date = new Date(),
): Promise<GenerateRiskSnapshotsResult> {
  validateWeekStart(weekStart);

  if (
    !(asOf instanceof Date) ||
    !Number.isFinite(asOf.getTime())
  ) {
    throw new Error('asOf must be a valid Date.');
  }

  // 1. Retrieve distinct active students with enrollments.

  const students = await sequelize.query<EnrolledStudentRow>(
    `
    SELECT DISTINCT
      e."studentId" AS "studentId"

    FROM "Enrollments" e

    INNER JOIN "Users" u
      ON u.id = e."studentId"

    WHERE u.role = 'student'
      AND u."isActive" = TRUE

    ORDER BY e."studentId" ASC
    `,
    {
      type: QueryTypes.SELECT,
    },
  );

  const snapshots: RiskSnapshotCreationAttributes[] = [];

  let skippedStudents = 0;

  // 2. Collect metrics and calculate risk for each student.

  for (const student of students) {
    const metrics = await getStudentRiskMetrics(
      student.studentId,
      weekStart,
      asOf,
    );

    if (!metrics.isAssessable) {
      skippedStudents++;
      continue;
    }

    const risk = calculateRiskScore({
      submissionRate: metrics.submissionRate,
      lateSubmissionRate: metrics.lateSubmissionRate,
      missedQuizzes: metrics.missedQuizzes,
      quizPerformance: metrics.quizPerformance,
      assignmentMarks: metrics.assignmentMarks,
      participationScore: metrics.participationScore,
    });

    snapshots.push({
      studentId: student.studentId,
      weekStart,
      label: risk.label,

      submissionRate: metrics.submissionRate,
      lateSubmissionRate: metrics.lateSubmissionRate,
      missedQuizzes: metrics.missedQuizzes,
      quizPerformance: metrics.quizPerformance,
      assignmentMarks: metrics.assignmentMarks,
      participationScore: metrics.participationScore,
    });
  }

  // 3. Persist all assessable snapshots atomically.

  if (snapshots.length > 0) {
    await sequelize.transaction(async (transaction) => {
      await db.RiskSnapshot.bulkCreate(snapshots, {
        conflictAttributes: ['studentId', 'weekStart'],

        updateOnDuplicate: [
          'label',
          'submissionRate',
          'lateSubmissionRate',
          'missedQuizzes',
          'quizPerformance',
          'assignmentMarks',
          'participationScore',
          'updatedAt',
        ],

        transaction,
      });
    });
  }

  // 4. Return generation summary.

  return {
    weekStart,
    totalEnrolledStudents: students.length,
    assessedStudents: snapshots.length,
    skippedStudents,
    snapshotsSaved: snapshots.length,
  };
}
