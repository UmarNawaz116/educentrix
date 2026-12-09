import type { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import db from '../../db/models/index.js';
import { assertTeacherOwnsSection, HttpError } from '../auth/guards.js';

function getParam(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : null;
}

export async function getMyLatestRisk(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const snapshot = await db.RiskSnapshot.findOne({
      where: { studentId: req.user!.id },
      order: [['weekStart', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      message: 'Latest student risk retrieved successfully.',
      data: snapshot?.get({ plain: true }) ?? null,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyRiskHistory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const snapshots = await db.RiskSnapshot.findAll({
      where: { studentId: req.user!.id },
      order: [['weekStart', 'DESC']],
    });

    res.json({
      success: true,
      message: 'Student risk history retrieved successfully.',
      data: snapshots.map((item) => item.get({ plain: true })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getSectionRisk(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sectionId = getParam(req.params.sectionId);

    if (!sectionId) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Invalid section ID.');
    }

    await assertTeacherOwnsSection(req.user!, sectionId);

    const enrollments = await db.Enrollment.findAll({
      where: { sectionId },
      attributes: ['studentId'],
    });

    const studentIds = enrollments.map((item) => item.studentId);

    if (studentIds.length === 0) {
      res.json({
        success: true,
        message: 'No enrolled students found.',
        data: [],
      });
      return;
    }

    const snapshots = await db.RiskSnapshot.findAll({
      where: { studentId: { [Op.in]: studentIds } },
      include: [{
        model: db.User,
        as: 'student',
        attributes: ['id', 'name', 'email', 'regNo'],
      }],
      order: [
        ['weekStart', 'DESC'],
        ['createdAt', 'DESC'],
      ],
    });

    const latestByStudent = new Map<string, Record<string, unknown>>();

    for (const snapshot of snapshots) {
      const row = snapshot.get({ plain: true }) as Record<string, any>;

      if (!latestByStudent.has(row.studentId)) {
        latestByStudent.set(row.studentId, row);
      }
    }

    res.json({
      success: true,
      message: 'Section risk summary retrieved successfully.',
      data: Array.from(latestByStudent.values()),
    });
  } catch (error) {
    next(error);
  }
}

export async function getSectionStudentRisk(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sectionId = getParam(req.params.sectionId);
    const studentId = getParam(req.params.studentId);

    if (!sectionId || !studentId) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'Invalid section ID or student ID.',
      );
    }

    await assertTeacherOwnsSection(req.user!, sectionId);

    const enrollment = await db.Enrollment.findOne({
      where: { sectionId, studentId },
      attributes: ['id'],
    });

    if (!enrollment) {
      throw new HttpError(
        404,
        'NOT_FOUND',
        'Student is not enrolled in this section.',
      );
    }

    const snapshot = await db.RiskSnapshot.findOne({
      where: { studentId },
      order: [['weekStart', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      message: 'Student risk details retrieved successfully.',
      data: snapshot?.get({ plain: true }) ?? null,
    });
  } catch (error) {
    next(error);
  }
}
