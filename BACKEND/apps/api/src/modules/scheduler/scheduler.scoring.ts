
/**
 * EduCentrix â€” Phase 6, Stage 1
 * Smart Assessment Scheduler: Scoring Engine
 *
 * Responsibilities:
 * - Weighted assessment workload calculation
 * - Two-day proximity weighting
 * - Per-student workload evaluation
 * - 75th percentile section workload
 * - Best / Moderate / Avoid recommendation bands
 * - Candidate date ranking
 *
 * Pure functions only. No database access or side effects.
 */

import {
  SCHEDULER_WEIGHTS,
  SCHEDULER_WINDOW_DAYS,
  SCHEDULER_SECTION_PERCENTILE,
  SCHEDULER_PROXIMITY_MULTIPLIERS,
  SCHEDULER_BAND_PERCENTILES,
} from '../../config/constants.js';

// â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type SchedulerAssessmentType =
  | 'assignment'
  | 'quiz'
  | 'lab'
  | 'reading';

export type RecommendationBand =
  | 'best'
  | 'moderate'
  | 'avoid'
  | 'unavailable';

export interface WorkloadAssessment {
  id?: string;
  type: SchedulerAssessmentType;
  dueDate: string | Date;
}

export interface ProposedAssessment {
  id?: string;
  type: SchedulerAssessmentType;
}

export interface StudentWorkload {
  studentId: string;
  assessments: WorkloadAssessment[];
}

export const DEFAULT_SCHEDULER_OVERLOAD_THRESHOLD = 10;

export interface CandidateDateScore {
  date: string;
  p75Workload: number | null;
  averageWorkload: number | null;
  recommendation: RecommendationBand;
  isOverloaded?: boolean;
  overloadWarning?: string | null;
  alternativeDates?: string[];
}

export interface SchedulerScoringInput {
  students: StudentWorkload[];
  proposedAssessment: ProposedAssessment;
  startDate: string;
  windowDays?: number;
  overloadThreshold?: number;
}

// â”€â”€ Date Utilities â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function parseCalendarDate(value: string | Date): Date {
  const dateString =
    value instanceof Date
      ? value.toISOString().slice(0, 10)
      : value.slice(0, 10);

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

  if (!match) {
    throw new Error('Invalid calendar date');
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error('Invalid calendar date');
  }

  return date;
}

function formatCalendarDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function daysBetween(
  firstDate: string | Date,
  secondDate: string | Date,
): number {
  const first = parseCalendarDate(firstDate).getTime();
  const second = parseCalendarDate(secondDate).getTime();

  return Math.round(
    Math.abs(second - first) / (24 * 60 * 60 * 1000),
  );
}

// â”€â”€ Assessment Weights â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function getAssessmentWeight(
  type: SchedulerAssessmentType,
): number {
  return SCHEDULER_WEIGHTS[type];
}

// â”€â”€ Proximity Weighting â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function getProximityMultiplier(distance: number): number {
  if (distance === 0) {
    return SCHEDULER_PROXIMITY_MULTIPLIERS[0];
  }

  if (distance === 1) {
    return SCHEDULER_PROXIMITY_MULTIPLIERS[1];
  }

  if (distance === 2) {
    return SCHEDULER_PROXIMITY_MULTIPLIERS[2];
  }

  return 0;
}

// â”€â”€ Student Workload â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * Calculates one student's workload for a proposed assessment date.
 *
 * Existing assessments:
 * - Same day: 100% weight
 * - One day away: 50% weight
 * - Two days away: 25% weight
 * - More than two days away: 0%
 *
 * The proposed assessment receives its full workload weight.
 *
 * Duplicate assessment IDs are counted only once.
 */

export function calculateStudentWorkload(
  existingAssessments: WorkloadAssessment[],
  proposedAssessment: ProposedAssessment,
  candidateDate: string,
): number {
  parseCalendarDate(candidateDate);

  const countedIds = new Set<string>();

  let totalWorkload = getAssessmentWeight(
    proposedAssessment.type,
  );

  for (const assessment of existingAssessments) {
    // Avoid counting the proposed assessment twice.
    if (
      assessment.id &&
      assessment.id === proposedAssessment.id
    ) {
      continue;
    }

    // Deduplicate existing assessments.
    if (assessment.id && countedIds.has(assessment.id)) {
      continue;
    }

    if (assessment.id) {
      countedIds.add(assessment.id);
    }

    const distance = daysBetween(
      assessment.dueDate,
      candidateDate,
    );

    const multiplier = getProximityMultiplier(distance);

    if (multiplier === 0) {
      continue;
    }

    totalWorkload +=
      getAssessmentWeight(assessment.type) * multiplier;
  }

  return Number(totalWorkload.toFixed(4));
}

// â”€â”€ Percentile Calculation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * Calculates a percentile using linear interpolation.
 *
 * Example:
 * [1, 2, 3, 4], P75 = 3.25
 */

export function calculatePercentile(
  values: number[],
  percentile: number,
): number {
  if (values.length === 0) {
    throw new Error(
      'Cannot calculate percentile of empty data',
    );
  }

  if (
    !Number.isFinite(percentile) ||
    percentile < 0 ||
    percentile > 1
  ) {
    throw new Error(
      'Percentile must be between 0 and 1',
    );
  }

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error(
      'Percentile values must be finite numbers',
    );
  }

  const sorted = [...values].sort((a, b) => a - b);

  if (sorted.length === 1) {
    return sorted[0];
  }

  const position = (sorted.length - 1) * percentile;

  const lowerIndex = Math.floor(position);
  const upperIndex = Math.ceil(position);

  if (lowerIndex === upperIndex) {
    return sorted[lowerIndex];
  }

  const fraction = position - lowerIndex;

  return (
    sorted[lowerIndex] +
    (sorted[upperIndex] - sorted[lowerIndex]) * fraction
  );
}

// â”€â”€ Recommendation Bands â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * Assigns relative recommendation bands.
 *
 * Best: lowest 25% of workload scores.
 * Moderate: above P25 and up to P75.
 * Avoid: above P75.
 *
 * Equal scores are classified as Moderate.
 */

export function assignRecommendationBands(
  scores: number[],
): RecommendationBand[] {
  if (scores.length === 0) {
    return [];
  }

  if (scores.some((score) => !Number.isFinite(score))) {
    throw new Error(
      'Recommendation scores must be finite numbers',
    );
  }

  const minimum = Math.min(...scores);
  const maximum = Math.max(...scores);

  if (minimum === maximum) {
    return scores.map(() => 'moderate');
  }

  const bestBoundary = calculatePercentile(
    scores,
    SCHEDULER_BAND_PERCENTILES.best,
  );

  const moderateBoundary = calculatePercentile(
    scores,
    SCHEDULER_BAND_PERCENTILES.moderate,
  );

  return scores.map((score) => {
    if (score <= bestBoundary) {
      return 'best';
    }

    if (score <= moderateBoundary) {
      return 'moderate';
    }

    return 'avoid';
  });
}

// â”€â”€ Candidate Date Scoring â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * Evaluates every candidate date in the planning window.
 *
 * For each date:
 * 1. Calculates workload for every enrolled student.
 * 2. Calculates average workload for diagnostics.
 * 3. Calculates P75 workload for section evaluation.
 * 4. Assigns a relative recommendation band.
 */

export function scoreCandidateDates(
  input: SchedulerScoringInput,
): CandidateDateScore[] {
  const {
    students,
    proposedAssessment,
    startDate,
    windowDays = SCHEDULER_WINDOW_DAYS,
    overloadThreshold = DEFAULT_SCHEDULER_OVERLOAD_THRESHOLD,
  } = input;

  if (
    !Number.isInteger(windowDays) ||
    windowDays < 1 ||
    windowDays > SCHEDULER_WINDOW_DAYS
  ) {
    throw new Error(
      `Planning window must be between 1 and ${SCHEDULER_WINDOW_DAYS} days`,
    );
  }

  if (
    !Number.isFinite(overloadThreshold) ||
    overloadThreshold < 0
  ) {
    throw new Error(
      'Overload threshold must be a finite non-negative number',
    );
  }

  const start = parseCalendarDate(startDate);

  if (students.length === 0) {
    return Array.from(
      { length: windowDays },
      (_, index): CandidateDateScore => {
        const date = new Date(start);

        date.setUTCDate(date.getUTCDate() + index);

        return {
          date: formatCalendarDate(date),
          p75Workload: null,
          averageWorkload: null,
          recommendation: 'unavailable',
          isOverloaded: false,
          overloadWarning: null,
          alternativeDates: [],
        };
      },
    );
  }

  const results: CandidateDateScore[] = [];

  for (let index = 0; index < windowDays; index++) {
    const candidate = new Date(start);

    candidate.setUTCDate(candidate.getUTCDate() + index);

    const candidateDate = formatCalendarDate(candidate);

    const studentScores = students.map((student) =>
      calculateStudentWorkload(
        student.assessments,
        proposedAssessment,
        candidateDate,
      ),
    );

    const total = studentScores.reduce(
      (sum, score) => sum + score,
      0,
    );

    const averageWorkload = Number(
      (total / studentScores.length).toFixed(4),
    );

    const p75Workload = Number(
      calculatePercentile(
        studentScores,
        SCHEDULER_SECTION_PERCENTILE,
      ).toFixed(4),
    );

    results.push({
      date: candidateDate,
      p75Workload,
      averageWorkload,
      recommendation: 'moderate',
    });
  }

  const bands = assignRecommendationBands(
    results.map((result) => result.p75Workload!),
  );

  const scoredResults = results.map((result, index) => {
    const isOverloaded =
      result.p75Workload !== null &&
      result.p75Workload >= overloadThreshold;

    return {
      ...result,
      recommendation: bands[index],
      isOverloaded,
      overloadWarning: isOverloaded
        ? `Overload warning: P75 workload ${result.p75Workload} meets or exceeds the configured threshold of ${overloadThreshold}.`
        : null,
      alternativeDates: [] as string[],
    };
  });

  const safeAlternativeDates = rankCandidateDates(
    scoredResults.filter(
      (result) => result.isOverloaded !== true,
    ),
  )
    .slice(0, 3)
    .map((result) => result.date);

  return scoredResults.map((result) => ({
    ...result,
    alternativeDates: result.isOverloaded
      ? safeAlternativeDates
          .filter((date) => date !== result.date)
          .slice(0, 3)
      : [],
  }));
}

// â”€â”€ Candidate Ranking â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/**
 * Ranks candidate dates by ascending P75 workload.
 *
 * Lower section workload receives a better ranking.
 * Unavailable dates are placed last.
 * Dates break ties deterministically.
 */

export function rankCandidateDates(
  scores: CandidateDateScore[],
): CandidateDateScore[] {
  return [...scores].sort((a, b) => {
    if (a.p75Workload === null && b.p75Workload === null) {
      return a.date.localeCompare(b.date);
    }

    if (a.p75Workload === null) {
      return 1;
    }

    if (b.p75Workload === null) {
      return -1;
    }

    if (a.isOverloaded !== b.isOverloaded) {
      return a.isOverloaded === true ? 1 : -1;
    }

    if (a.p75Workload !== b.p75Workload) {
      return a.p75Workload - b.p75Workload;
    }

    return a.date.localeCompare(b.date);
  });
}
