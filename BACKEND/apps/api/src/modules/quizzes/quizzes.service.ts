import { Op } from 'sequelize';
import { UpsertQuizRecordsBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import type { AuthUser } from '../../middleware/authenticate.js';
import {
  assertTeacherOwnsSection,
  assertStudentEnrolled,
  HttpError,
} from '../auth/guards.js';

export interface QuizRowError {
  index: number;
  studentId: string;
  field: string;
  message: string;
}

export async function upsertQuizRecords(
  user: AuthUser,
  assessmentId: string,
  items: UpsertQuizRecordsBody,
) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertTeacherOwnsSection(user, assessment.sectionId);

  if (assessment.type !== 'quiz') {
    throw new HttpError(409, 'CONFLICT', 'Quiz records can only be recorded for quiz assessments.');
  }

  const maxMarks = Number(assessment.maxMarks);
  const errors: QuizRowError[] = [];
  const seenStudents = new Set<string>();

  const candidateIds = Array.from(new Set(items.map((i) => i.studentId)));
  const enrollments = await db.Enrollment.findAll({
    where: { sectionId: assessment.sectionId, studentId: { [Op.in]: candidateIds } },
    attributes: ['studentId'],
  });
  const enrolledSet = new Set(enrollments.map((e) => e.studentId));

  items.forEach((item, index) => {
    if (seenStudents.has(item.studentId)) {
      errors.push({
        index,
        studentId: item.studentId,
        field: 'studentId',
        message: 'Duplicate studentId in payload.',
      });
    } else {
      seenStudents.add(item.studentId);
    }

    if (!enrolledSet.has(item.studentId)) {
      errors.push({
        index,
        studentId: item.studentId,
        field: 'studentId',
        message: 'Student is not enrolled in this section.',
      });
    }

    if (item.score !== undefined && item.score !== null && item.score > maxMarks) {
      errors.push({
        index,
        studentId: item.studentId,
        field: 'score',
        message: `score (${item.score}) cannot exceed maxMarks (${maxMarks}).`,
      });
    }
  });

  if (errors.length > 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Quiz records validation failed.', errors);
  }

  return sequelize.transaction(async (transaction) => {
    const rows = items.map((item) => ({
      assessmentId,
      studentId: item.studentId,
      attended:  item.attended,
      score:     item.attended ? (item.score ?? null) : null,
    }));

    await db.QuizRecord.bulkCreate(rows, {
      conflictAttributes: ['assessmentId', 'studentId'],
      updateOnDuplicate: ['attended', 'score', 'updatedAt'],
      transaction,
    });

    const saved = await db.QuizRecord.findAll({
      where: { assessmentId, studentId: { [Op.in]: candidateIds } },
      order: [['createdAt', 'ASC']],
      transaction,
    });

    return saved.map((r) => r.get({ plain: true }));
  });
}

export async function getQuizRecords(user: AuthUser, assessmentId: string) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  if (user.role === 'student') {
    await assertStudentEnrolled(user, assessment.sectionId);
    const record = await db.QuizRecord.findOne({
      where: { assessmentId, studentId: user.id },
    });
    if (!record) {
      throw new HttpError(404, 'NOT_FOUND', 'Quiz record not found.');
    }
    return record.get({ plain: true });
  }

  await assertTeacherOwnsSection(user, assessment.sectionId);

  const records = await db.QuizRecord.findAll({
    where: { assessmentId },
    include: [
      {
        model: db.User,
        as: 'student',
        attributes: ['id', 'name', 'email', 'regNo'],
      },
    ],
    order: [['createdAt', 'ASC']],
  });

  return records.map((r) => r.get({ plain: true }));
}

