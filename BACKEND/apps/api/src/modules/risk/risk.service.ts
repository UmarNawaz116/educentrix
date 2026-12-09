
import { QueryTypes } from 'sequelize';
import sequelize from '../../db/sequelize.js';

export interface StudentRiskMetrics {
  weekStart: string;
  submissionRate: number;
  lateSubmissionRate: number;
  missedQuizzes: number;
  quizPerformance: number;
  assignmentMarks: number;
  participationScore: number;

  isAssessable: boolean;

  evidence: {
    assessmentsDue: number;
    submissionsReceived: number;
    lateSubmissions: number;
    quizzesDue: number;
    quizzesRecorded: number;
    quizzesMissed: number;
    gradedAssignments: number;
    gradedQuizzes: number;
    participationRecords: number;
  };
}

interface SubmissionAggregate {
  dueCount: number | string;
  submittedCount: number | string;
  lateCount: number | string;
  averageMarks: number | string | null;
  gradedCount: number | string;
}

interface QuizAggregate {
  dueCount: number | string;
  recordedCount: number | string;
  missedCount: number | string;
  averagePerformance: number | string | null;
  gradedCount: number | string;
}

interface ParticipationAggregate {
  averageScore: number | string | null;
  recordCount: number | string;
}

function toNumber(value: number | string | null): number {
  if (value === null) return 0;

  const result = Number(value);

  return Number.isFinite(result) ? result : 0;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function validateWeekStart(value: string): void {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new Error('weekStart must use YYYY-MM-DD format.');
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
    throw new Error('weekStart must be a valid calendar date.');
  }
}

/**
 * EduCentrix — Phase 6, Stage 3B
 *
 * Collects six academic indicators for one student
 * over a seven-day reporting period.
 *
 * Rules:
 * - Only assessments due within the reporting week
 *   and on or before asOf are included.
 * - Missing submissions count as outstanding work.
 * - Unrecorded quizzes are NOT automatically missed.
 * - Only graded work contributes to performance averages.
 * - Missing evidence is distinguished from poor performance.
 */
export async function getStudentRiskMetrics(
  studentId: string,
  weekStart: string,
  asOf: Date = new Date(),
): Promise<StudentRiskMetrics> {
  if (!studentId || !studentId.trim()) {
    throw new Error('studentId is required.');
  }

  validateWeekStart(weekStart);

  if (
    !(asOf instanceof Date) ||
    !Number.isFinite(asOf.getTime())
  ) {
    throw new Error('asOf must be a valid Date.');
  }

  const replacements = {
    studentId,
    weekStart,
    asOf,
  };

  // 1. Assignment and lab submission statistics.

  const [submission] = await sequelize.query<SubmissionAggregate>(
    `
    SELECT
      COUNT(a.id)::int AS "dueCount",

      COUNT(sub.id)::int AS "submittedCount",

      COUNT(sub.id) FILTER (
        WHERE sub."isLate" = TRUE
      )::int AS "lateCount",

      COUNT(sub.id) FILTER (
        WHERE sub."gradedAt" IS NOT NULL
          AND sub.marks IS NOT NULL
      )::int AS "gradedCount",

      AVG(
        (sub.marks::numeric / NULLIF(a."maxMarks"::numeric, 0)) * 100
      ) FILTER (
        WHERE sub."gradedAt" IS NOT NULL
          AND sub.marks IS NOT NULL
          AND a."maxMarks" > 0
      )::float AS "averageMarks"

    FROM "Enrollments" e

    INNER JOIN "Assessments" a
      ON a."sectionId" = e."sectionId"
      AND a.type IN ('assignment', 'lab')

    LEFT JOIN "Submissions" sub
      ON sub."assessmentId" = a.id
      AND sub."studentId" = e."studentId"

    WHERE e."studentId" = :studentId

      AND a."dueDate" >= CAST(:weekStart AS date)

      AND a."dueDate" <
        CAST(:weekStart AS date) + INTERVAL '7 days'

      AND a."dueDate" <= :asOf
    `,
    {
      replacements,
      type: QueryTypes.SELECT,
    },
  );

  // 2. Quiz attendance and performance statistics.

  const [quiz] = await sequelize.query<QuizAggregate>(
    `
    SELECT
      COUNT(a.id)::int AS "dueCount",

      COUNT(qr.id)::int AS "recordedCount",

      COUNT(qr.id) FILTER (
        WHERE qr.attended = FALSE
      )::int AS "missedCount",

      COUNT(qr.id) FILTER (
        WHERE qr.attended = TRUE
          AND qr.score IS NOT NULL
      )::int AS "gradedCount",

      AVG(
        (qr.score::numeric / NULLIF(a."maxMarks"::numeric, 0)) * 100
      ) FILTER (
        WHERE qr.attended = TRUE
          AND qr.score IS NOT NULL
          AND a."maxMarks" > 0
      )::float AS "averagePerformance"

    FROM "Enrollments" e

    INNER JOIN "Assessments" a
      ON a."sectionId" = e."sectionId"
      AND a.type = 'quiz'

    LEFT JOIN "QuizRecords" qr
      ON qr."assessmentId" = a.id
      AND qr."studentId" = e."studentId"

    WHERE e."studentId" = :studentId

      AND a."dueDate" >= CAST(:weekStart AS date)

      AND a."dueDate" <
        CAST(:weekStart AS date) + INTERVAL '7 days'

      AND a."dueDate" <= :asOf
    `,
    {
      replacements,
      type: QueryTypes.SELECT,
    },
  );

  // 3. Weekly participation across enrolled sections.

  const [participation] =
    await sequelize.query<ParticipationAggregate>(
      `
      SELECT
        AVG(ps.score)::float AS "averageScore",

        COUNT(ps.id)::int AS "recordCount"

      FROM "Enrollments" e

      LEFT JOIN "ParticipationScores" ps
        ON ps."studentId" = e."studentId"
        AND ps."sectionId" = e."sectionId"
        AND ps."weekStart" = CAST(:weekStart AS date)

      WHERE e."studentId" = :studentId
      `,
      {
        replacements,
        type: QueryTypes.SELECT,
      },
    );

  // 4. Convert database aggregate values.

  const assignmentDue = toNumber(submission.dueCount);
  const submitted = toNumber(submission.submittedCount);
  const late = toNumber(submission.lateCount);

  const quizzesDue = toNumber(quiz.dueCount);
  const quizzesRecorded = toNumber(quiz.recordedCount);
  const quizzesMissed = toNumber(quiz.missedCount);

  const gradedAssignments = toNumber(submission.gradedCount);
  const gradedQuizzes = toNumber(quiz.gradedCount);

  const participationRecords =
    toNumber(participation.recordCount);

  // 5. Calculate normalized indicators.

  const submissionRate =
    assignmentDue > 0
      ? (submitted / assignmentDue) * 100
      : 100;

  const lateSubmissionRate =
    submitted > 0
      ? (late / submitted) * 100
      : 0;

  // Only explicitly recorded missed quizzes count.
  // Unrecorded quizzes are excluded from this denominator.

  const missedQuizRate =
    quizzesRecorded > 0
      ? (quizzesMissed / quizzesRecorded) * 100
      : 0;

  const quizPerformance =
    gradedQuizzes > 0
      ? toNumber(quiz.averagePerformance)
      : 100;

  const assignmentMarks =
    gradedAssignments > 0
      ? toNumber(submission.averageMarks)
      : 100;

  const participationScore =
    participationRecords > 0
      ? toNumber(participation.averageScore)
      : 100;

  // 6. Determine whether actual evidence exists.

  const isAssessable =
    assignmentDue > 0 ||
    quizzesRecorded > 0 ||
    participationRecords > 0;

  // 7. Return normalized metrics and evidence counts.

  return {
    weekStart,

    submissionRate: round2(submissionRate),
    lateSubmissionRate: round2(lateSubmissionRate),
    missedQuizzes: round2(missedQuizRate),
    quizPerformance: round2(quizPerformance),
    assignmentMarks: round2(assignmentMarks),
    participationScore: round2(participationScore),

    isAssessable,

    evidence: {
      assessmentsDue: assignmentDue,
      submissionsReceived: submitted,
      lateSubmissions: late,

      quizzesDue,
      quizzesRecorded,
      quizzesMissed,

      gradedAssignments,
      gradedQuizzes,

      participationRecords,
    },
  };
}
