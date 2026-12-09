import { Op } from 'sequelize';
import { CreateSectionBody, UpdateSectionBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import { HttpError } from '../auth/guards.js';

async function assertTeacherRole(teacherId: string): Promise<void> {
  const teacher = await db.User.findByPk(teacherId);
  if (!teacher) {
    throw new HttpError(404, 'NOT_FOUND', 'Teacher user not found.');
  }
  if (teacher.role !== 'teacher') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Assigned user must have role=teacher.');
  }
}

export async function createSection(input: CreateSectionBody) {
  const course = await db.Course.findByPk(input.courseId);
  if (!course) {
    throw new HttpError(404, 'NOT_FOUND', 'Course not found.');
  }

  await assertTeacherRole(input.teacherId);

  const dup = await db.Section.findOne({
    where: { courseId: input.courseId, name: input.name, semester: input.semester },
  });
  if (dup) {
    throw new HttpError(409, 'CONFLICT', 'Section with this course, name, and semester already exists.');
  }

  const section = await db.Section.create(input);
  return section.get({ plain: true });
}

export async function listSections() {
  const sections = await db.Section.findAll({
    include: [
      { model: db.Course, as: 'course' },
      { model: db.User, as: 'teacher', attributes: { exclude: ['passwordHash'] } },
    ],
    order: [['semester', 'DESC'], ['name', 'ASC']],
  });
  return sections.map((s) => s.get({ plain: true }));
}

export async function getSectionById(id: string) {
  const section = await db.Section.findByPk(id, {
    include: [
      { model: db.Course, as: 'course' },
      { model: db.User, as: 'teacher', attributes: { exclude: ['passwordHash'] } },
    ],
  });
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }
  return section.get({ plain: true });
}

export async function updateSection(id: string, input: UpdateSectionBody) {
  const section = await db.Section.findByPk(id);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  if (input.courseId !== undefined) {
    const course = await db.Course.findByPk(input.courseId);
    if (!course) {
      throw new HttpError(404, 'NOT_FOUND', 'Course not found.');
    }
  }

  if (input.teacherId !== undefined) {
    await assertTeacherRole(input.teacherId);
  }

  const nextCourseId = input.courseId ?? section.courseId;
  const nextName = input.name ?? section.name;
  const nextSemester = input.semester ?? section.semester;

  const dup = await db.Section.findOne({
    where: {
      courseId: nextCourseId,
      name: nextName,
      semester: nextSemester,
      id: { [Op.ne]: id },
    },
  });
  if (dup) {
    throw new HttpError(409, 'CONFLICT', 'Section with this course, name, and semester already exists.');
  }

  await section.update(input);
  return section.get({ plain: true });
}

export async function deleteSection(id: string): Promise<void> {
  const section = await db.Section.findByPk(id);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const enrollmentCount = await db.Enrollment.count({ where: { sectionId: id } });
  if (enrollmentCount > 0) {
    throw new HttpError(409, 'CONFLICT', 'Cannot delete a section that has enrollments.');
  }

  const assessmentCount = await db.Assessment.count({ where: { sectionId: id } });
  if (assessmentCount > 0) {
    throw new HttpError(409, 'CONFLICT', 'Cannot delete a section that has assessments.');
  }

  await section.destroy();
}

