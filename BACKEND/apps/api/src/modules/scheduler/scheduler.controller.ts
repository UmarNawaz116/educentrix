
import type { Request, Response, NextFunction } from 'express';

import {
  generateRecommendations,
  chooseRecommendation,
  listSchedulerHistory,
  SchedulerServiceError,
} from './scheduler.service.js';

import type {
  SchedulerAssessmentType,
} from './scheduler.scoring.js';

const VALID_ASSESSMENT_TYPES: SchedulerAssessmentType[] = [
  'assignment',
  'quiz',
  'lab',
  'reading',
];

function getRouteParam(
  value: string | string[] | undefined,
): string | null {
  if (typeof value !== 'string' || !value.trim()) {
    return null;
  }

  return value.trim();
}

function handleServiceError(
  error: unknown,
  res: Response,
  next: NextFunction,
): void {
  if (error instanceof SchedulerServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

/**
 * POST /sections/:sectionId/scheduler/recommendations
 */
export async function createRecommendations(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sectionId = getRouteParam(req.params.sectionId);
    const teacherId = req.user?.id;

    if (!sectionId) {
      res.status(400).json({
        success: false,
        message: 'Invalid section ID.',
      });
      return;
    }

    if (!teacherId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const {
      assessmentType,
      startDate,
      windowDays,
    } = req.body ?? {};

    if (
      typeof assessmentType !== 'string' ||
      !VALID_ASSESSMENT_TYPES.includes(
        assessmentType as SchedulerAssessmentType,
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid assessmentType.',
      });
      return;
    }

    if (typeof startDate !== 'string') {
      res.status(400).json({
        success: false,
        message: 'startDate is required in YYYY-MM-DD format.',
      });
      return;
    }

    if (
      windowDays !== undefined &&
      !Number.isInteger(windowDays)
    ) {
      res.status(400).json({
        success: false,
        message: 'windowDays must be an integer.',
      });
      return;
    }

    const result = await generateRecommendations({
      sectionId,
      teacherId,
      assessmentType: assessmentType as SchedulerAssessmentType,
      startDate,
      windowDays,
    });

    res.status(201).json({
      success: true,
      message: 'Scheduler recommendations generated successfully.',
      data: result,
    });
  } catch (error) {
    handleServiceError(error, res, next);
  }
}

/**
 * POST /sections/:sectionId/scheduler/:logId/choose
 */
export async function chooseRecommendationHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sectionId = getRouteParam(req.params.sectionId);
    const logId = getRouteParam(req.params.logId);
    const teacherId = req.user?.id;

    if (!sectionId || !logId) {
      res.status(400).json({
        success: false,
        message: 'Invalid section ID or scheduler log ID.',
      });
      return;
    }

    if (!teacherId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const { chosenDate } = req.body ?? {};

    if (typeof chosenDate !== 'string') {
      res.status(400).json({
        success: false,
        message: 'chosenDate is required in YYYY-MM-DD format.',
      });
      return;
    }

    const result = await chooseRecommendation({
      sectionId,
      teacherId,
      logId,
      chosenDate,
    });

    res.status(200).json({
      success: true,
      message: 'Scheduler date selected successfully.',
      data: result,
    });
  } catch (error) {
    handleServiceError(error, res, next);
  }
}

/**
 * GET /sections/:sectionId/scheduler/history
 */
export async function schedulerHistoryHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sectionId = getRouteParam(req.params.sectionId);
    const teacherId = req.user?.id;

    if (!sectionId) {
      res.status(400).json({
        success: false,
        message: 'Invalid section ID.',
      });
      return;
    }

    if (!teacherId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const result = await listSchedulerHistory({
      sectionId,
      teacherId,
    });

    res.status(200).json({
      success: true,
      message: 'Scheduler history retrieved successfully.',
      data: result,
    });
  } catch (error) {
    handleServiceError(error, res, next);
  }
}
