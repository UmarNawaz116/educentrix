import { Op } from 'sequelize';
import db from '../../db/models/index.js';
import {
  processMissedDeadline,
} from './missed-deadline.service.js';

export interface GamificationAutomationResult {
  executedAt: string;
  effectiveFrom: string;
  assessmentsChecked: number;
  studentsChecked: number;
  penaltiesApplied: number;
  duplicatesSkipped: number;
  ineligibleSkipped: number;
  failed: number;
  totalXpDeducted: number;
}

export interface GamificationAutomationOptions {
  effectiveFrom: Date;
  asOf?: Date;
}

/**
 * Process eligible academic deadlines.
 *
 * effectiveFrom prevents unintended retrospective penalties
 * for assessments that expired before gamification activation.
 *
 * Each student-assessment pair is processed independently.
 * The existing XP ledger provides duplicate protection.
 */
export async function runGamificationAutomation(
  options: GamificationAutomationOptions,
): Promise<GamificationAutomationResult> {
  const asOf = options.asOf ?? new Date();
  const effectiveFrom = options.effectiveFrom;

  if (
    !(asOf instanceof Date) ||
    !Number.isFinite(asOf.getTime())
  ) {
    throw new Error('asOf must be a valid Date.');
  }

  if (
    !(effectiveFrom instanceof Date) ||
    !Number.isFinite(effectiveFrom.getTime())
  ) {
    throw new Error('effectiveFrom must be a valid Date.');
  }

  if (effectiveFrom.getTime() > asOf.getTime()) {
    throw new Error('effectiveFrom cannot be later than asOf.');
  }

  const result: GamificationAutomationResult = {
    executedAt: asOf.toISOString(),
    effectiveFrom: effectiveFrom.toISOString(),
    assessmentsChecked: 0,
    studentsChecked: 0,
    penaltiesApplied: 0,
    duplicatesSkipped: 0,
    ineligibleSkipped: 0,
    failed: 0,
    totalXpDeducted: 0,
  };

  const assessments = await db.Assessment.findAll({
    where: {
      type: {
        [Op.in]: ['assignment', 'lab'],
      },
      dueDate: {
        [Op.gte]: effectiveFrom,
        [Op.lt]: asOf,
      },
    },
    attributes: ['id', 'sectionId', 'dueDate'],
    order: [
      ['dueDate', 'ASC'],
      ['id', 'ASC'],
    ],
  });

  result.assessmentsChecked = assessments.length;

  for (const assessment of assessments) {
    const enrollments = await db.Enrollment.findAll({
      where: {
        sectionId: assessment.sectionId,
        createdAt: {
          [Op.lte]: assessment.dueDate,
        },
      },
      attributes: ['studentId'],
      order: [['studentId', 'ASC']],
    });

    for (const enrollment of enrollments) {
      result.studentsChecked++;

      try {
        const outcome = await processMissedDeadline(
          enrollment.studentId,
          assessment.id,
          asOf,
        );

        switch (outcome.status) {
          case 'applied':
            result.penaltiesApplied++;
            result.totalXpDeducted += Math.abs(
              outcome.appliedAmount,
            );
            break;

          case 'duplicate':
            result.duplicatesSkipped++;
            break;

          case 'skipped':
            result.ineligibleSkipped++;
            break;
        }
      } catch (error) {
        result.failed++;

        console.error(
          '[Gamification Automation] Failed to process deadline:',
          {
            assessmentId: assessment.id,
            userId: enrollment.studentId,
            error,
          },
        );
      }
    }
  }

  console.info(
    '[Gamification Automation] Completed:',
    result,
  );

  return result;
}
