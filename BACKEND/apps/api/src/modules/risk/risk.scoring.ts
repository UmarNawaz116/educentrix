
import {
  RISK_THRESHOLDS,
  RISK_WEIGHTS,
  RISK_HIGH_THRESHOLD,
  RISK_MEDIUM_THRESHOLD,
} from '../../config/constants.js';

export interface RiskScoringInput {
  submissionRate: number;
  lateSubmissionRate: number;
  missedQuizzes: number;
  quizPerformance: number;
  assignmentMarks: number;
  participationScore: number;
  habitAdherence?: number;
}

export const RISK_FEATURE_WEIGHTS = {
  submissionRate: 0.4,
  lateSubmissionRate: 0.075,
  missedQuizzes: 0.075,
  quizPerformance: 0.075,
  assignmentMarks: 0.075,
  participationScore: 0.3,
} as const;

export type RiskLabel = 'low' | 'medium' | 'high';

export interface RiskScoringResult {
  score: number;
  label: RiskLabel;
  components: {
    submissionRate: number;
    lateSubmissionRate: number;
    missedQuizzes: number;
    quizPerformance: number;
    assignmentMarks: number;
    participationScore: number;
  };
  signals: {
    submissionRateBelowThreshold: boolean;
    participationBelowThreshold: boolean;
    habitAdherenceBelowThreshold: boolean | null;
  };
}

function validatePercentage(name: string, value: number): void {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    throw new Error(`${name} must be between 0 and 100.`);
  }
}

export function classifyRiskLabel(score: number): RiskLabel {
  if (
    !Number.isFinite(score) ||
    score < 0 ||
    score > 1
  ) {
    throw new Error('Risk score must be between 0 and 1.');
  }

  if (score > RISK_HIGH_THRESHOLD) {
    return 'high';
  }

  if (score > RISK_MEDIUM_THRESHOLD) {
    return 'medium';
  }

  return 'low';
}

export function calculateRiskScore(
  input: RiskScoringInput,
): RiskScoringResult {
  const {
    submissionRate,
    lateSubmissionRate,
    missedQuizzes,
    quizPerformance,
    assignmentMarks,
    participationScore,
    habitAdherence,
  } = input;

  validatePercentage('submissionRate', submissionRate);
  validatePercentage('lateSubmissionRate', lateSubmissionRate);
  validatePercentage('missedQuizzes', missedQuizzes);
  validatePercentage('quizPerformance', quizPerformance);
  validatePercentage('assignmentMarks', assignmentMarks);
  validatePercentage('participationScore', participationScore);

  if (habitAdherence !== undefined) {
    validatePercentage('habitAdherence', habitAdherence);
  }

  const components = {
    submissionRate: (100 - submissionRate) / 100,
    lateSubmissionRate: lateSubmissionRate / 100,
    missedQuizzes: missedQuizzes / 100,
    quizPerformance: (100 - quizPerformance) / 100,
    assignmentMarks: (100 - assignmentMarks) / 100,
    participationScore: (100 - participationScore) / 100,
  };

  const score =
    components.submissionRate * RISK_FEATURE_WEIGHTS.submissionRate +
    components.lateSubmissionRate * RISK_FEATURE_WEIGHTS.lateSubmissionRate +
    components.missedQuizzes * RISK_FEATURE_WEIGHTS.missedQuizzes +
    components.quizPerformance * RISK_FEATURE_WEIGHTS.quizPerformance +
    components.assignmentMarks * RISK_FEATURE_WEIGHTS.assignmentMarks +
    components.participationScore * RISK_FEATURE_WEIGHTS.participationScore;

  return {
    score: Number(score.toFixed(10)),
    label: classifyRiskLabel(score),
    components,
    signals: {
      submissionRateBelowThreshold:
        submissionRate < RISK_THRESHOLDS.submissionRate * 100,

      participationBelowThreshold:
        participationScore < RISK_THRESHOLDS.participation,

      habitAdherenceBelowThreshold:
        habitAdherence === undefined
          ? null
          : habitAdherence < RISK_THRESHOLDS.habitAdherence * 100,
    },
  };
}
