import type { Request, Response, NextFunction } from 'express';
import {
  getGamificationProfile,
  getXpHistory,
  GamificationProfileError,
  GamificationInputError,
} from './gamification.profile.service.js';

export async function getMyGamificationProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user!.id;

    const profile = await getGamificationProfile(userId);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    if (error instanceof GamificationProfileError) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
}

export async function getMyXpHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user!.id;

    const page = req.query.page === undefined
      ? 1
      : Number(req.query.page);

    const limit = req.query.limit === undefined
      ? 20
      : Number(req.query.limit);

    const history = await getXpHistory(userId, { page, limit });

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    if (error instanceof GamificationInputError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
}
