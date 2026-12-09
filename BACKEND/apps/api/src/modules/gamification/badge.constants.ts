/**
 * Educentrix - Phase 7
 * Centralized Badge Catalogue
 */

import { BADGE_CODES } from './gamification.constants.js';

export interface BadgeDefinition {
  code: string;
  name: string;
  description: string;
}

export const BADGE_DEFINITIONS: readonly BadgeDefinition[] = [
  {
    code: BADGE_CODES.FIRST_SUBMISSION,
    name: 'First Submission',
    description: 'Awarded after submitting your first assignment.',
  },
  {
    code: BADGE_CODES.FIVE_ON_TIME_SUBMISSIONS,
    name: 'Five On-Time Submissions',
    description: 'Awarded after five consecutive on-time submissions.',
  },
  {
    code: BADGE_CODES.SEVEN_DAY_STREAK,
    name: 'Seven-Day Streak',
    description: 'Awarded after completing habits for seven consecutive scheduled days.',
  },
  {
    code: BADGE_CODES.THIRTY_DAY_STREAK,
    name: 'Thirty-Day Streak',
    description: 'Awarded after completing habits for thirty consecutive scheduled days.',
  },
  {
    code: BADGE_CODES.TEN_STUDY_BLOCKS,
    name: 'Ten Study Blocks',
    description: 'Awarded after completing ten planned study blocks.',
  },
] as const;