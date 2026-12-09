import { Op, fn, col } from 'sequelize';
import {
  CreateAssessmentBody,
  UpdateAssessmentBody,
  ListAssessmentsQuery,
} from '@educentrix/shared';
import db from '../../db/models/index.js';
import type { AuthUser } from '../../middleware/authenticate.js';
import {
  assertTeacherOwnsSection,
  assertStudentEnrolled,
  HttpError,
} from '../auth/guards.js';

async function assertSectionExists(sectionId: string): Promise<void> {
  const section = await db.Section.findByPk(sectionId, { attributes: ['id'] });
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }
}

async function assertCanReadSection(user: AuthUser, sectionId: string): Promise<void> {
  await assertSectionExists(sectionId);
  if (user.role === 'admin') return;
  if (user.role === 'teacher') {
    await assertTeacherOwnsSection(user, sectionId);
    return;
  }
  await assertStudentEnrolled(user, sectionId);
}

export async function createAssessment(
  user: AuthUser,
  sectionId: string,
  input: CreateAssessmentBody,
) {
  await assertSectionExists(sectionId);
  await assertTeacherOwnsSection(user, sectionId);

  const dueDate = new Date(input.dueDate);
  if (dueDate.getTime() <= Date.now()) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'dueDate must be in the future.');
  }

  const assessment = await db.Assessment.create({
    sectionId,
    createdBy:   user.id,
    type:        input.type,
    title:       input.title,
    description: input.description ?? null,
    dueDate,
    maxMarks:    input.maxMarks,
  });

  return assessment.get({ plain: true });
}

export async function updateAssessment(
  user: AuthUser,
  assessmentId: string,
  input: UpdateAssessmentBody,
) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertTeacherOwnsSection(user, assessment.sectionId);

  if (input.maxMarks !== undefined) {
    const [subMaxRow, quizMaxRow] = await Promise.all([
      db.Submission.findOne({
        where: { assessmentId, marks: { [Op.ne]: null } },
        attributes: [[fn('MAX', col('marks')), 'maxMarks']],
        raw: true,
      }) as Promise<{ maxMarks: string | number | null } | null>,
      db.QuizRecord.findOne({
        where: { assessmentId, score: { [Op.ne]: null } },
        attributes: [[fn('MAX', col('score')), 'maxScore']],
        raw: true,
      }) as Promise<{ maxScore: string | number | null } | null>,
    ]);

    const highestSub = subMaxRow?.maxMarks !== null && subMaxRow?.maxMarks !== undefined
      ? Number(subMaxRow.maxMarks)
      : 0;
    const highestQuiz = quizMaxRow?.maxScore !== null && quizMaxRow?.maxScore !== undefined
      ? Number(quizMaxRow.maxScore)
      : 0;
    const highestAwarded = Math.max(highestSub, highestQuiz);

    if (input.maxMarks < highestAwarded) {
      throw new HttpError(
        409,
        'CONFLICT',
        `maxMarks (${input.maxMarks}) cannot be less than highest awarded mark (${highestAwarded}).`,
      );
    }
  }

  await assessment.update({
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.dueDate !== undefined ? { dueDate: new Date(input.dueDate) } : {}),
    ...(input.maxMarks !== undefined ? { maxMarks: input.maxMarks } : {}),
  });

  return assessment.get({ plain: true });
}

export async function deleteAssessment(user: AuthUser, assessmentId: string): Promise<void> {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertTeacherOwnsSection(user, assessment.sectionId);

  const [subCount, quizCount] = await Promise.all([
    db.Submission.count({ where: { assessmentId } }),
    db.QuizRecord.count({ where: { assessmentId } }),
  ]);

  if (subCount > 0 || quizCount > 0) {
    throw new HttpError(
      409,
      'CONFLICT',
      'Cannot delete an assessment that has submissions or quiz records.',
    );
  }

  await assessment.destroy();
}

export async function listSectionAssessments(
  user: AuthUser,
  sectionId: string,
  query: ListAssessmentsQuery,
) {
  await assertCanReadSection(user, sectionId);

  const where: Record<string, unknown> = { sectionId };
  if (query.type !== undefined) {
    where.type = query.type;
  }
  if (query.upcoming) {
    where.dueDate = { [Op.gte]: new Date() };
  }

  const offset = (query.page - 1) * query.limit;
  const { rows, count } = await db.Assessment.findAndCountAll({
    where,
    order: [['dueDate', 'ASC']],
    limit: query.limit,
    offset,
  });

  return {
    items: rows.map((a) => a.get({ plain: true })),
    total: count,
    page: query.page,
    limit: query.limit,
  };
}

export async function getAssessmentById(user: AuthUser, assessmentId: string) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertCanReadSection(user, assessment.sectionId);
  return assessment.get({ plain: true });
}

export async function listTeacherSections(teacherId: string) {
  const sections = await db.Section.findAll({
    where: { teacherId },
    include: [{ model: db.Course, as: 'course' }],
    order: [['semester', 'DESC'], ['name', 'ASC']],
  });

  const sectionIds = sections.map((s) => s.id);
  const counts = sectionIds.length > 0
    ? ((await db.Enrollment.findAll({
        where: { sectionId: { [Op.in]: sectionIds } },
        attributes: ['sectionId', [fn('COUNT', col('id')), 'studentCount']],
        group: ['sectionId'],
        raw: true,
      })) as unknown as Array<{ sectionId: string; studentCount: string | number }>)
    : [];

  const countMap = new Map(counts.map((c) => [c.sectionId, Number(c.studentCount)]));

  return sections.map((s) => ({
    ...s.get({ plain: true }),
    studentCount: countMap.get(s.id) ?? 0,
  }));
}

export async function listStudentSections(studentId: string) {
  const enrollments = await db.Enrollment.findAll({
    where: { studentId },
    include: [
      {
        model: db.Section,
        as: 'section',
        include: [
          { model: db.Course, as: 'course' },
          {
            model: db.User,
            as: 'teacher',
            attributes: { exclude: ['passwordHash'] },
          },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return enrollments.map((e) => {
    const plain = e.get({ plain: true }) as unknown as { section: unknown };
    return plain.section;
  });
}
