import { Op } from 'sequelize';
import { CreateCourseBody, UpdateCourseBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import { HttpError } from '../auth/guards.js';

export async function createCourse(input: CreateCourseBody) {
  const existing = await db.Course.findOne({ where: { code: input.code } });
  if (existing) {
    throw new HttpError(409, 'CONFLICT', `Course with code "${input.code}" already exists.`);
  }
  const course = await db.Course.create(input);
  return course.get({ plain: true });
}

export async function listCourses() {
  const courses = await db.Course.findAll({ order: [['code', 'ASC']] });
  return courses.map((c) => c.get({ plain: true }));
}

export async function getCourseById(id: string) {
  const course = await db.Course.findByPk(id);
  if (!course) {
    throw new HttpError(404, 'NOT_FOUND', 'Course not found.');
  }
  return course.get({ plain: true });
}

export async function updateCourse(id: string, input: UpdateCourseBody) {
  const course = await db.Course.findByPk(id);
  if (!course) {
    throw new HttpError(404, 'NOT_FOUND', 'Course not found.');
  }

  if (input.code !== undefined && input.code !== course.code) {
    const dup = await db.Course.findOne({
      where: { code: input.code, id: { [Op.ne]: id } },
    });
    if (dup) {
      throw new HttpError(409, 'CONFLICT', `Course with code "${input.code}" already exists.`);
    }
  }

  await course.update(input);
  return course.get({ plain: true });
}

export async function deleteCourse(id: string): Promise<void> {
  const course = await db.Course.findByPk(id);
  if (!course) {
    throw new HttpError(404, 'NOT_FOUND', 'Course not found.');
  }

  const sectionCount = await db.Section.count({ where: { courseId: id } });
  if (sectionCount > 0) {
    throw new HttpError(409, 'CONFLICT', 'Cannot delete a course that has sections.');
  }

  await course.destroy();
}

