
import { describe, it, expect } from 'vitest';

import {
  calculatePercentile,
  calculateStudentWorkload,
  assignRecommendationBands,
  scoreCandidateDates,
  rankCandidateDates,
  type StudentWorkload,
} from '../src/modules/scheduler/scheduler.scoring.js';

describe('Phase 6 Stage 1: Scheduler Scoring', () => {
  const startDate = '2026-12-10';

  // --------------------------------------------------
  // Assessment weights
  // --------------------------------------------------

  it('calculates assignment weight as 5', () => {
    expect(calculateStudentWorkload([], { type: 'assignment' }, startDate)).toBe(5);
  });

  it('calculates quiz weight as 3', () => {
    expect(calculateStudentWorkload([], { type: 'quiz' }, startDate)).toBe(3);
  });

  it('calculates lab weight as 2', () => {
    expect(calculateStudentWorkload([], { type: 'lab' }, startDate)).toBe(2);
  });

  it('calculates reading weight as 1', () => {
    expect(calculateStudentWorkload([], { type: 'reading' }, startDate)).toBe(1);
  });

  // --------------------------------------------------
  // Proximity weighting
  // --------------------------------------------------

  it('applies full weight to same-day assessments', () => {
    expect(calculateStudentWorkload(
      [{ id: 'a1', type: 'assignment', dueDate: startDate }],
      { type: 'quiz' },
      startDate,
    )).toBe(8);
  });

  it('applies 50% weight to assessments one day away', () => {
    expect(calculateStudentWorkload(
      [{ id: 'a1', type: 'assignment', dueDate: '2026-12-11' }],
      { type: 'quiz' },
      startDate,
    )).toBe(5.5);
  });

  it('applies 25% weight to assessments two days away', () => {
    expect(calculateStudentWorkload(
      [{ id: 'a1', type: 'assignment', dueDate: '2026-12-12' }],
      { type: 'quiz' },
      startDate,
    )).toBe(4.25);
  });

  it('ignores assessments more than two days away', () => {
    expect(calculateStudentWorkload(
      [{ id: 'a1', type: 'assignment', dueDate: '2026-12-13' }],
      { type: 'quiz' },
      startDate,
    )).toBe(3);
  });

  it('does not double-count the proposed assessment', () => {
    expect(calculateStudentWorkload(
      [{ id: 'existing-1', type: 'assignment', dueDate: startDate }],
      { id: 'existing-1', type: 'assignment' },
      startDate,
    )).toBe(5);
  });

  it('deduplicates repeated assessment IDs', () => {
    expect(calculateStudentWorkload(
      [
        { id: 'a1', type: 'assignment', dueDate: startDate },
        { id: 'a1', type: 'assignment', dueDate: startDate },
      ],
      { type: 'quiz' },
      startDate,
    )).toBe(8);
  });

  // --------------------------------------------------
  // Additional proximity validation
  // --------------------------------------------------

  it('applies proximity weighting to assessments before the candidate date', () => {
    expect(calculateStudentWorkload(
      [{ id: 'past-1', type: 'assignment', dueDate: '2026-12-09' }],
      { type: 'quiz' },
      startDate,
    )).toBe(5.5);
  });

  // --------------------------------------------------
  // Percentile calculations
  // --------------------------------------------------

  it('calculates P75 using linear interpolation', () => {
    expect(calculatePercentile([1, 2, 3, 4], 0.75)).toBe(3.25);
  });

  it('rejects empty percentile data', () => {
    expect(() => calculatePercentile([], 0.75))
      .toThrow('Cannot calculate percentile of empty data');
  });

  it('rejects invalid percentile values', () => {
    expect(() => calculatePercentile([1, 2], 1.5))
      .toThrow('Percentile must be between 0 and 1');
  });

  it('rejects non-finite values during percentile calculation', () => {
    expect(() => calculatePercentile([1, NaN, 3], 0.75))
      .toThrow('Percentile values must be finite numbers');
  });

  // --------------------------------------------------
  // Section workload evaluation using P75
  // --------------------------------------------------

  it('calculates section workload using P75 instead of average', () => {
    const students: StudentWorkload[] = [
      { studentId: 's1', assessments: [] },
      {
        studentId: 's2',
        assessments: [{ id: 'a2', type: 'lab', dueDate: startDate }],
      },
      {
        studentId: 's3',
        assessments: [{ id: 'a3', type: 'assignment', dueDate: startDate }],
      },
      {
        studentId: 's4',
        assessments: [
          { id: 'a4', type: 'assignment', dueDate: startDate },
          { id: 'a5', type: 'quiz', dueDate: startDate },
          { id: 'a6', type: 'lab', dueDate: startDate },
        ],
      },
    ];

    const scores = scoreCandidateDates({
      students,
      proposedAssessment: { type: 'reading' },
      startDate,
      windowDays: 1,
    });

    expect(scores[0].p75Workload).toBe(7.25);
    expect(scores[0].averageWorkload).toBe(5.25);
  });

  // --------------------------------------------------
  // Candidate date generation
  // --------------------------------------------------

  it('returns exactly 14 candidate dates', () => {
    const scores = scoreCandidateDates({
      students: [{ studentId: 's1', assessments: [] }],
      proposedAssessment: { type: 'assignment' },
      startDate,
    });

    expect(scores).toHaveLength(14);
    expect(scores[0].date).toBe('2026-12-10');
    expect(scores[13].date).toBe('2026-12-23');
  });

  it('returns unavailable recommendations for empty sections', () => {
    const scores = scoreCandidateDates({
      students: [],
      proposedAssessment: { type: 'assignment' },
      startDate,
    });

    expect(scores).toHaveLength(14);
    expect(scores[0].p75Workload).toBeNull();
    expect(scores[0].recommendation).toBe('unavailable');
  });

  // --------------------------------------------------
  // Recommendation bands
  // --------------------------------------------------

  it('classifies equal scores as moderate', () => {
    expect(assignRecommendationBands([5, 5, 5, 5]))
      .toEqual(['moderate', 'moderate', 'moderate', 'moderate']);
  });

  it('assigns Best, Moderate and Avoid bands correctly', () => {
    expect(assignRecommendationBands([1, 2, 3, 4]))
      .toEqual(['best', 'moderate', 'moderate', 'avoid']);
  });

  // --------------------------------------------------
  // Candidate date ranking
  // --------------------------------------------------

  it('ranks candidate dates by lowest P75 workload', () => {
    const scores = scoreCandidateDates({
      students: [{
        studentId: 's1',
        assessments: [
          { id: 'a1', type: 'assignment', dueDate: startDate },
        ],
      }],
      proposedAssessment: { type: 'quiz' },
      startDate,
    });

    const ranked = rankCandidateDates(scores);

    expect(ranked[0].date).toBe('2026-12-13');
    expect(ranked[0].p75Workload).toBe(3);
  });

  it('places unavailable dates after available dates when ranking', () => {
    const scores = [
      {
        date: '2026-12-10',
        p75Workload: null,
        averageWorkload: null,
        recommendation: 'unavailable' as const,
      },
      {
        date: '2026-12-11',
        p75Workload: 5,
        averageWorkload: 4,
        recommendation: 'moderate' as const,
      },
    ];

    expect(rankCandidateDates(scores).map(item => item.date))
      .toEqual(['2026-12-11', '2026-12-10']);
  });

  // --------------------------------------------------
  // Input validation
  // --------------------------------------------------

  it('rejects planning windows above 14 days', () => {
    expect(() => scoreCandidateDates({
      students: [],
      proposedAssessment: { type: 'assignment' },
      startDate,
      windowDays: 15,
    })).toThrow('Planning window must be between 1 and 14 days');
  });

  it('rejects invalid calendar dates', () => {
    expect(() => scoreCandidateDates({
      students: [],
      proposedAssessment: { type: 'assignment' },
      startDate: '2026-02-30',
    })).toThrow('Invalid calendar date');
  });
});

describe('Absolute overload detection', () => {
  const startDate = '2026-12-10';
  it('detects overloaded dates and provides three safer alternatives', () => {
    const scores = scoreCandidateDates({
      students: [{
        studentId: 'student-1',
        assessments: [{
          id: 'existing-1',
          type: 'assignment',
          dueDate: startDate,
        }],
      }],
      proposedAssessment: { type: 'assignment' },
      startDate,
      windowDays: 4,
      overloadThreshold: 10,
    });

    expect(scores[0].p75Workload).toBe(10);
    expect(scores[0].isOverloaded).toBe(true);
    expect(scores[0].overloadWarning).toContain(
      'Overload warning',
    );

    expect(scores[0].alternativeDates).toEqual([
      '2026-12-13',
      '2026-12-12',
      '2026-12-11',
    ]);

    for (const date of scores[0].alternativeDates ?? []) {
      const alternative = scores.find(
        item => item.date === date,
      );

      expect(alternative?.isOverloaded).toBe(false);
    }
  });

  it('does not mark dates overloaded below the configured threshold', () => {
    const scores = scoreCandidateDates({
      students: [{
        studentId: 'student-1',
        assessments: [],
      }],
      proposedAssessment: { type: 'assignment' },
      startDate,
      overloadThreshold: 10.01,
    });

    expect(scores[0].isOverloaded).toBe(false);
    expect(scores[0].overloadWarning).toBeNull();
  });

  it('rejects invalid overload thresholds', () => {
    expect(() => scoreCandidateDates({
      students: [],
      proposedAssessment: { type: 'assignment' },
      startDate,
      overloadThreshold: -1,
    })).toThrow(
      'Overload threshold must be a finite non-negative number',
    );
  });

  it('prioritizes safe dates over overloaded dates', () => {
    const ranked = rankCandidateDates([
      {
        date: '2026-12-10',
        p75Workload: 5,
        averageWorkload: 5,
        recommendation: 'best',
        isOverloaded: true,
      },
      {
        date: '2026-12-11',
        p75Workload: 8,
        averageWorkload: 7,
        recommendation: 'moderate',
        isOverloaded: false,
      },
    ]);

    expect(ranked[0].date).toBe('2026-12-11');
    expect(ranked[1].date).toBe('2026-12-10');
  });
});
