
import { describe, expect, it } from 'vitest';

import {
  calculateRiskScore,
  classifyRiskLabel,
  RISK_FEATURE_WEIGHTS,
} from '../src/modules/risk/risk.scoring.js';

import type {
  RiskScoringInput,
} from '../src/modules/risk/risk.scoring.js';

const perfectStudent: RiskScoringInput = {
  submissionRate: 100,
  lateSubmissionRate: 0,
  missedQuizzes: 0,
  quizPerformance: 100,
  assignmentMarks: 100,
  participationScore: 100,
};

const highRiskStudent: RiskScoringInput = {
  submissionRate: 0,
  lateSubmissionRate: 100,
  missedQuizzes: 100,
  quizPerformance: 0,
  assignmentMarks: 0,
  participationScore: 0,
};

describe('Phase 6 Stage 3A: Risk Scoring Engine', () => {
  it('assigns the correct weights to all six indicators', () => {
    expect(RISK_FEATURE_WEIGHTS).toEqual({
      submissionRate: 0.4,
      lateSubmissionRate: 0.075,
      missedQuizzes: 0.075,
      quizPerformance: 0.075,
      assignmentMarks: 0.075,
      participationScore: 0.3,
    });

    const totalWeight = Object.values(
      RISK_FEATURE_WEIGHTS,
    ).reduce((sum, weight) => sum + weight, 0);

    expect(totalWeight).toBeCloseTo(1, 10);
  });

  it('returns zero risk for a student with perfect academic indicators', () => {
    const result = calculateRiskScore(perfectStudent);

    expect(result.score).toBe(0);
    expect(result.label).toBe('low');
  });

  it('returns maximum risk for the worst possible indicators', () => {
    const result = calculateRiskScore(highRiskStudent);

    expect(result.score).toBe(1);
    expect(result.label).toBe('high');
  });

  it('calculates the weighted composite score correctly', () => {
    const result = calculateRiskScore({
      submissionRate: 80,
      lateSubmissionRate: 10,
      missedQuizzes: 20,
      quizPerformance: 70,
      assignmentMarks: 90,
      participationScore: 80,
    });

    expect(result.score).toBe(0.1925);
    expect(result.label).toBe('low');
  });

  it('calculates submission risk inversely', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      submissionRate: 60,
    });

    expect(result.components.submissionRate).toBe(0.4);
  });

  it('calculates late submission risk directly', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      lateSubmissionRate: 25,
    });

    expect(result.components.lateSubmissionRate).toBe(0.25);
  });

  it('calculates missed quiz risk directly', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      missedQuizzes: 40,
    });

    expect(result.components.missedQuizzes).toBe(0.4);
  });

  it('calculates quiz performance risk inversely', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      quizPerformance: 75,
    });

    expect(result.components.quizPerformance).toBe(0.25);
  });

  it('calculates assignment marks risk inversely', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      assignmentMarks: 65,
    });

    expect(result.components.assignmentMarks).toBe(0.35);
  });

  it('calculates participation risk inversely', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      participationScore: 40,
    });

    expect(result.components.participationScore).toBe(0.6);
  });

  it('classifies scores above 0.70 as high risk', () => {
    expect(classifyRiskLabel(0.71)).toBe('high');
    expect(classifyRiskLabel(0.95)).toBe('high');
  });

  it('classifies scores above 0.40 through 0.70 as medium risk', () => {
    expect(classifyRiskLabel(0.41)).toBe('medium');
    expect(classifyRiskLabel(0.7)).toBe('medium');
  });

  it('classifies scores up to and including 0.40 as low risk', () => {
    expect(classifyRiskLabel(0)).toBe('low');
    expect(classifyRiskLabel(0.4)).toBe('low');
  });

  it('detects submission rates below the existing threshold', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      submissionRate: 59,
    });

    expect(result.signals.submissionRateBelowThreshold).toBe(true);
  });

  it('does not flag submission rate exactly at the threshold', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      submissionRate: 60,
    });

    expect(result.signals.submissionRateBelowThreshold).toBe(false);
  });

  it('detects participation below the existing threshold', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      participationScore: 39,
    });

    expect(result.signals.participationBelowThreshold).toBe(true);
  });

  it('does not flag participation exactly at the threshold', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      participationScore: 40,
    });

    expect(result.signals.participationBelowThreshold).toBe(false);
  });

  it('detects low habit adherence as a supporting signal', () => {
    const result = calculateRiskScore({
      ...perfectStudent,
      habitAdherence: 40,
    });

    expect(result.signals.habitAdherenceBelowThreshold).toBe(true);
  });

  it('does not include habit adherence in the six-feature composite', () => {
    const withoutHabit = calculateRiskScore(perfectStudent);

    const withHabit = calculateRiskScore({
      ...perfectStudent,
      habitAdherence: 20,
    });

    expect(withHabit.score).toBe(withoutHabit.score);
    expect(withHabit.label).toBe(withoutHabit.label);
  });

  it('returns null habit signal when habit adherence is not provided', () => {
    const result = calculateRiskScore(perfectStudent);

    expect(result.signals.habitAdherenceBelowThreshold).toBe(null);
  });

  it.each([
    -1,
    101,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ])('rejects invalid submission percentages: %s', (value) => {
    expect(() =>
      calculateRiskScore({
        ...perfectStudent,
        submissionRate: value,
      }),
    ).toThrow();
  });

  it('rejects invalid optional habit adherence', () => {
    expect(() =>
      calculateRiskScore({
        ...perfectStudent,
        habitAdherence: 101,
      }),
    ).toThrow();
  });

  it('rejects risk classification outside the normalized range', () => {
    expect(() => classifyRiskLabel(-0.1)).toThrow();
    expect(() => classifyRiskLabel(1.1)).toThrow();
  });
});
