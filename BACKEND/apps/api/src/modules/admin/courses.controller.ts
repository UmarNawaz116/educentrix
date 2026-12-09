import { Request, Response } from 'express';
import { z } from 'zod';
import { CreateCourseBodySchema, UpdateCourseBodySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import {
  createCourse,
  listCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from './courses.service.js';

const UuidParam = z.string().uuid();

export async function createCourseHandler(req: Request, res: Response): Promise<void> {
  const parsed = CreateCourseBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const course = await createCourse(parsed.data);
  res.status(201).json(course);
}

export async function listCoursesHandler(_req: Request, res: Response): Promise<void> {
  const courses = await listCourses();
  res.json(courses);
}

export async function getCourseHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid course id.');
    return;
  }
  const course = await getCourseById(id.data);
  res.json(course);
}

export async function updateCourseHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid course id.');
    return;
  }
  const parsed = UpdateCourseBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const course = await updateCourse(id.data, parsed.data);
  res.json(course);
}

export async function deleteCourseHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid course id.');
    return;
  }
  await deleteCourse(id.data);
  res.status(204).send();
}

