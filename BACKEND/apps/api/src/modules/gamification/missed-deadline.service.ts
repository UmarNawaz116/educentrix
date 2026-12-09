import { Op } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import xpService from './xp.service.js';
import { XP_RULES } from './gamification.constants.js';
import {
  ensureAcademicGamificationProfile,
} from './academic-gamification.service.js';


export interface MissedDeadlineResult {
  assessmentId: string;
  userId: string;
  status: 'applied' | 'duplicate' | 'skipped';
  appliedAmount: number;
}

/**
 * Process a missed academic deadline for one student.
 *
 * Only assignment and lab assessments are eligible.
 * The existing XP ledger guarantees idempotency.
 */
export async function processMissedDeadline(
  userId: string,
  assessmentId: string,
  now = new Date(),
): Promise<MissedDeadlineResult> {
  const skipped: MissedDeadlineResult = {
    assessmentId,
    userId,
    status: 'skipped',
    appliedAmount: 0,
  };

  return sequelize.transaction(async (transaction) => {
    const user = await db.User.findByPk(userId, {
      transaction,
    });

    if (!user || user.role !== 'student' || !user.isActive) {
      return skipped;
    }

    const assessment = await db.Assessment.findByPk(
      assessmentId,
      { transaction },
    );

    if (!assessment) {
      return skipped;
    }

    if (
      assessment.type !== 'assignment' &&
      assessment.type !== 'lab'
    ) {
      return skipped;
    }

    if (new Date(assessment.dueDate).getTime() >= now.getTime()) {
      return skipped;
    }

    const enrollment = await db.Enrollment.findOne({
      where: {
        studentId: userId,
        sectionId: assessment.sectionId,
        createdAt: {
          [Op.lte]: assessment.dueDate,
        },
      },
      transaction,
    });

    if (!enrollment) {
      return skipped;
    }

    await ensureAcademicGamificationProfile(
      userId,
      transaction,
    );

    const onTimeSubmission = await db.Submission.findOne({
      where: {
        assessmentId,
        studentId: userId,
        isLate: false,
      },
      transaction,
    });

    if (onTimeSubmission) {
      return skipped;
    }

    // An earlier on-time submission may have been replaced
    // by a late resubmission. Preserve its earned eligibility.
    const submission = await db.Submission.findOne({
      where: {
        assessmentId,
        studentId: userId,
      },
      transaction,
    });

    if (submission) {
      const earlierReward = await db.XpTransaction.findOne({
        where: {
          userId,
          sourceType: 'SUBMISSION',
          sourceId: submission.id,
          reason: 'ON_TIME_SUBMISSION',
        },
        transaction,
      });

      if (earlierReward) {
        return skipped;
      }
    }

    const result = await xpService.processTransaction({
      userId,
      amount: XP_RULES.MISSED_DEADLINE,
      reason: 'MISSED_DEADLINE',
      sourceType: 'MISSED_DEADLINE',
      sourceId: assessmentId,
      transaction,
    });

    return {
      assessmentId,
      userId,
      status: result.duplicate ? 'duplicate' : 'applied',
      appliedAmount: result.appliedAmount,
    };
  });
}

