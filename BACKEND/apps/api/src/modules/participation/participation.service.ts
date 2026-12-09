import { Op } from 'sequelize';
import { UpsertParticipationBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import type { AuthUser } from '../../middleware/authenticate.js';
import { assertTeacherOwnsSection, HttpError } from '../auth/guards.js';

async function assertSectionExists(sectionId: string): Promise<void> {
  const section = await db.Section.findByPk(sectionId, { attributes: ['id'] });
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }
}

export async function upsertParticipation(
  user: AuthUser,
  sectionId: string,
  input: UpsertParticipationBody,
) {
  await assertSectionExists(sectionId);
  await assertTeacherOwnsSection(user, sectionId);

  const seen = new Set<string>();
  const errors: Array<{ index: number; studentId: string; message: string }> = [];

  const candidateIds = Array.from(new Set(input.scores.map((s) => s.studentId)));
  const enrollments = await db.Enrollment.findAll({
    where: { sectionId, studentId: { [Op.in]: candidateIds } },
    attributes: ['studentId'],
  });
  const enrolledSet = new Set(enrollments.map((e) => e.studentId));

  input.scores.forEach((item, index) => {
    if (seen.has(item.studentId)) {
      errors.push({ index, studentId: item.studentId, message: 'Duplicate studentId in payload.' });
    } else {
      seen.add(item.studentId);
    }
    if (!enrolledSet.has(item.studentId)) {
      errors.push({
        index,
        studentId: item.studentId,
        message: 'Student is not enrolled in this section.',
      });
    }
  });

  if (errors.length > 0) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Participation validation failed.', errors);
  }

  return sequelize.transaction(async (transaction) => {
    const rows = input.scores.map((s) => ({
      studentId: s.studentId,
      sectionId,
      weekStart: input.weekStart,
      score:     s.score,
      enteredBy: user.id,
    }));

    await db.ParticipationScore.bulkCreate(rows, {
      conflictAttributes: ['studentId', 'sectionId', 'weekStart'],
      updateOnDuplicate: ['score', 'enteredBy', 'updatedAt'],
      transaction,
    });

    const saved = await db.ParticipationScore.findAll({
      where: {
        sectionId,
        weekStart: input.weekStart,
        studentId: { [Op.in]: candidateIds },
      },
      order: [['createdAt', 'ASC']],
      transaction,
    });

    return saved.map((r) => r.get({ plain: true }));
  });
}

export async function listParticipation(
  user: AuthUser,
  sectionId: string,
  weekStart: string,
) {
  await assertSectionExists(sectionId);
  await assertTeacherOwnsSection(user, sectionId);

  const rows = await db.ParticipationScore.findAll({
    where: { sectionId, weekStart },
    include: [
      {
        model: db.User,
        as: 'student',
        attributes: ['id', 'name', 'email', 'regNo'],
      },
    ],
    order: [['createdAt', 'ASC']],
  });

  return rows.map((r) => r.get({ plain: true }));
}

