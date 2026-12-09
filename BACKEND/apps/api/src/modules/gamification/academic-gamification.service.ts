import type { Transaction } from 'sequelize';
import db from '../../db/models/index.js';
import xpService from './xp.service.js';
import { XP_RULES } from './gamification.constants.js';

// Use centralized XP configuration.
export interface AcademicSubmissionXpInput {
  userId: string;
  submissionId: string;
  isLate: boolean;
  transaction: Transaction;
}

/**
 * Ensure that a student has a gamification profile.
 *
 * Existing students normally receive their profile during
 * account creation. This also supports legacy students
 * whose profiles may not exist yet.
 */
export async function ensureAcademicGamificationProfile(
  userId: string,
  transaction: Transaction,
): Promise<void> {
  await db.GamificationProfile.findOrCreate({
    where: { userId },
    defaults: {
      userId,
      xp: 0,
      level: 1,
    },
    transaction,
  });

  const profile = await db.GamificationProfile.findOne({
    where: { userId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!profile) {
    throw new Error('Unable to initialize gamification profile.');
  }
}

/**
 * Award XP for an eligible on-time academic submission.
 *
 * The existing submission ID is used as the event identity,
 * preventing repeated rewards for the same submission.
 */
export async function processAcademicSubmissionXp(
  input: AcademicSubmissionXpInput,
) {
  if (input.isLate) {
    return null;
  }

  return xpService.processTransaction({
    userId: input.userId,
    amount: XP_RULES.ON_TIME_SUBMISSION,
    reason: 'ON_TIME_SUBMISSION',
    sourceType: 'SUBMISSION',
    sourceId: input.submissionId,
    transaction: input.transaction,
  });
}

