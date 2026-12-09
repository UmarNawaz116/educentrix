
import { Op } from 'sequelize';

import {
  Section,
  Enrollment,
  Assessment,
  SchedulerLog,
} from '../../db/models/index.js';

import Submission from '../../db/models/submission.model.js';
import QuizRecord from '../../db/models/quizRecord.model.js';

import {
  SCHEDULER_WINDOW_DAYS,
  SCHEDULER_MAX_RECOMMENDATIONS,
} from '../../config/constants.js';

import {
  scoreCandidateDates,
  rankCandidateDates,
  DEFAULT_SCHEDULER_OVERLOAD_THRESHOLD,
  type SchedulerAssessmentType,
  type StudentWorkload,
} from './scheduler.scoring.js';

/**
 * EduCentrix â€” Phase 6, Stage 2
 * Scheduler Service
 *
 * Responsibilities:
 * - Verify teacher ownership of section.
 * - Retrieve enrolled students.
 * - Retrieve existing section assessments.
 * - Retrieve individual student completion records.
 * - Calculate outstanding weighted workloads.
 * - Generate P75-based recommendations.
 * - Rank candidate dates.
 * - Allow teachers to select recommended dates.
 * - Persist recommendation history.
 * - Retrieve scheduler history.
 *
 * Workload uses weighted points, NOT estimated hours.
 */

export class SchedulerServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'SchedulerServiceError';
  }
}

export interface GenerateRecommendationsInput {
  sectionId: string;
  teacherId: string;
  assessmentType: SchedulerAssessmentType;
  startDate: string;
  windowDays?: number;
}

export interface SchedulerRecommendation {
  date: string;
  p75Workload: number | null;
  averageWorkload: number | null;
  recommendation: string;
  isOverloaded: boolean;
  overloadWarning: string | null;
  alternativeDates: string[];
}

export interface ChooseRecommendationInput {
  sectionId: string;
  teacherId: string;
  logId: string;
  chosenDate: string;
}

export interface ListSchedulerHistoryInput {
  sectionId: string;
  teacherId: string;
}

/**
 * Validates YYYY-MM-DD dates without timezone ambiguity.
 */
function parseDateOnly(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new SchedulerServiceError(
      'Invalid date. Expected YYYY-MM-DD.',
      400,
    );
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
    throw new SchedulerServiceError(
      'Invalid calendar date.',
      400,
    );
  }

  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Generates and persists scheduler recommendations.
 */
export async function generateRecommendations(
  input: GenerateRecommendationsInput,
) {
  const {
    sectionId,
    teacherId,
    assessmentType,
    startDate,
    windowDays = SCHEDULER_WINDOW_DAYS,
  } = input;

  // 1. Validate planning window.
  if (
    !Number.isInteger(windowDays) ||
    windowDays < 1 ||
    windowDays > SCHEDULER_WINDOW_DAYS
  ) {
    throw new SchedulerServiceError(
      `Planning window must be between 1 and ${SCHEDULER_WINDOW_DAYS} days.`,
      400,
    );
  }

  // 2. Validate starting date.
  const start = parseDateOnly(startDate);

  // 3. Verify teacher ownership.
  const section = await Section.findOne({
    where: {
      id: sectionId,
      teacherId,
    },
  });

  if (!section) {
    throw new SchedulerServiceError(
      'Section not found or access denied.',
      404,
    );
  }

  // 4. Retrieve enrolled students.
  const enrollments = await Enrollment.findAll({
    where: { sectionId },
    attributes: ['studentId'],
  });

  const studentIds = [
    ...new Set(enrollments.map((item) => item.studentId)),
  ];

  // 5. Calculate assessment retrieval window.
  // Two extra days support Stage 1 proximity weighting.

  const queryStart = new Date(start);
  queryStart.setUTCDate(queryStart.getUTCDate() - 2);

  const queryEnd = new Date(start);
  queryEnd.setUTCDate(
    queryEnd.getUTCDate() + windowDays + 1,
  );

  // 6. Retrieve existing assessments.
  const assessments = await Assessment.findAll({
    where: {
      sectionId,
      dueDate: {
        [Op.between]: [queryStart, queryEnd],
      },
    },
    attributes: ['id', 'type', 'dueDate'],
    order: [['dueDate', 'ASC']],
  });

  // 7. Retrieve individual student completion records.

  const assessmentIds = assessments.map(
    (assessment) => assessment.id,
  );

  const submissionRecords =
    assessmentIds.length > 0 && studentIds.length > 0
      ? await Submission.findAll({
          where: {
            assessmentId: { [Op.in]: assessmentIds },
            studentId: { [Op.in]: studentIds },
          },
          attributes: ['assessmentId', 'studentId'],
        })
      : [];

  const quizRecords =
    assessmentIds.length > 0 && studentIds.length > 0
      ? await QuizRecord.findAll({
          where: {
            assessmentId: { [Op.in]: assessmentIds },
            studentId: { [Op.in]: studentIds },
            attended: true,
          },
          attributes: ['assessmentId', 'studentId'],
        })
      : [];

  // 8. Create completion lookup sets.

  const submittedAssessments = new Set(
    submissionRecords.map(
      (record) => `${record.studentId}:${record.assessmentId}`,
    ),
  );

  const attendedQuizzes = new Set(
    quizRecords.map(
      (record) => `${record.studentId}:${record.assessmentId}`,
    ),
  );

  // 9. Construct individual student workloads.
  //
  // Assignment/Lab:
  // Exclude assessments with an existing submission.
  //
  // Quiz:
  // Exclude quizzes attended by the student.
  //
  // Reading:
  // Remains pending because reading completion
  // tracking is not currently implemented.

  const studentWorkloads: StudentWorkload[] =
    studentIds.map((studentId) => ({
      studentId,

      assessments: assessments
        .filter((assessment) => {
          const key = `${studentId}:${assessment.id}`;

          switch (assessment.type) {
            case 'assignment':
            case 'lab':
              return !submittedAssessments.has(key);

            case 'quiz':
              return !attendedQuizzes.has(key);

            case 'reading':
              return true;

            default:
              return true;
          }
        })
        .map((assessment) => ({
          id: assessment.id,
          type: assessment.type,
          dueDate: assessment.dueDate,
        })),
    }));

  // 10. Generate candidate date scores.
  // Uses weighted workload and the 75th percentile.

  const scores = scoreCandidateDates({
    students: studentWorkloads,
    proposedAssessment: {
      type: assessmentType,
    },
    startDate: formatDate(start),
    windowDays,
    overloadThreshold: DEFAULT_SCHEDULER_OVERLOAD_THRESHOLD,
  });

  // 11. Rank dates by lowest P75 workload.

  const ranked = rankCandidateDates(scores);

  // 12. Select top recommendations.

  const recommendations: SchedulerRecommendation[] =
    ranked
      .slice(0, SCHEDULER_MAX_RECOMMENDATIONS)
      .map((item) => ({
        date: item.date,
        p75Workload: item.p75Workload,
        averageWorkload: item.averageWorkload,
        recommendation: item.recommendation,
        isOverloaded: item.isOverloaded === true,
        overloadWarning: item.overloadWarning ?? null,
        alternativeDates: item.alternativeDates ?? [],
      }));

  // 13. Save recommendation history.

  const schedulerLog = await SchedulerLog.create({
    sectionId,
    teacherId,
    assessmentId: null,
    proposedDate: null,
    recommendedDates: recommendations,
    chosenDate: null,
    loadAtChoice: null,
    overloadWarned: false,
  });

  // 14. Return result.

  return {
    logId: schedulerLog.id,
    sectionId,
    assessmentType,
    startDate: formatDate(start),
    windowDays,
    studentCount: studentIds.length,
    assessmentCount: assessments.length,
    completedSubmissionRecords: submissionRecords.length,
    attendedQuizRecords: quizRecords.length,
    recommendations,
    overloadedDates: scores
      .filter((item) => item.isOverloaded === true)
      .map((item) => ({
        date: item.date,
        p75Workload: item.p75Workload,
        overloadWarning: item.overloadWarning ?? null,
        alternativeDates: item.alternativeDates ?? [],
      })),
  };
}

/**
 * Selects one of the previously recommended dates.
 */
export async function chooseRecommendation(
  input: ChooseRecommendationInput,
) {
  const {
    sectionId,
    teacherId,
    logId,
    chosenDate,
  } = input;

  const selectedDate = parseDateOnly(chosenDate);

  // 1. Find recommendation belonging to this teacher and section.

  const log = await SchedulerLog.findOne({
    where: {
      id: logId,
      sectionId,
      teacherId,
    },
  });

  if (!log) {
    throw new SchedulerServiceError(
      'Scheduler recommendation not found.',
      404,
    );
  }

  // 2. Validate recommendation data.

  const recommendations =
    log.recommendedDates as SchedulerRecommendation[];

  if (!Array.isArray(recommendations)) {
    throw new SchedulerServiceError(
      'Invalid recommendation history.',
      500,
    );
  }

  // 3. Verify selected date was recommended.

  const selected = recommendations.find(
    (item) => item.date === chosenDate,
  );

  if (!selected) {
    throw new SchedulerServiceError(
      'Selected date is not one of the recommended dates.',
      400,
    );
  }

  if (
    selected.p75Workload === null ||
    selected.recommendation === 'unavailable'
  ) {
    throw new SchedulerServiceError(
      'This recommendation has no available workload data.',
      400,
    );
  }

  // 4. Update atomically to prevent duplicate selection.

  const [updatedCount] = await SchedulerLog.update(
    {
      chosenDate: selectedDate,
      loadAtChoice: selected.p75Workload,
      overloadWarned: selected.isOverloaded === true,
    },
    {
      where: {
        id: logId,
        sectionId,
        teacherId,
        chosenDate: null,
      },
    },
  );

  if (updatedCount === 0) {
    throw new SchedulerServiceError(
      'A date has already been selected for this recommendation.',
      409,
    );
  }

  // 5. Return selected date details.

  return {
    logId,
    sectionId,
    chosenDate,
    loadAtChoice: selected.p75Workload,
    recommendation: selected.recommendation,
    isOverloaded: selected.isOverloaded === true,
    overloadWarning: selected.overloadWarning ?? null,
    alternativeDates: selected.alternativeDates ?? [],
    overloadWarned: selected.isOverloaded === true,
  };
}

/**
 * Retrieves scheduler history for a teacher-owned section.
 */
export async function listSchedulerHistory(
  input: ListSchedulerHistoryInput,
) {
  const { sectionId, teacherId } = input;

  // 1. Verify teacher ownership.

  const section = await Section.findOne({
    where: {
      id: sectionId,
      teacherId,
    },
  });

  if (!section) {
    throw new SchedulerServiceError(
      'Section not found or access denied.',
      404,
    );
  }

  // 2. Retrieve recommendation history.

  const logs = await SchedulerLog.findAll({
    where: {
      sectionId,
      teacherId,
    },
    order: [['createdAt', 'DESC']],
  });

  // 3. Return history.

  return {
    sectionId,
    total: logs.length,

    history: logs.map((log) => ({
      logId: log.id,
      assessmentId: log.assessmentId,
      proposedDate: log.proposedDate,
      recommendedDates: log.recommendedDates,
      chosenDate: log.chosenDate,
      loadAtChoice: log.loadAtChoice,
      overloadWarned: log.overloadWarned,
      createdAt: log.createdAt,
    })),
  };
}
