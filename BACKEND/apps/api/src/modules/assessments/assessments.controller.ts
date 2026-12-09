import { Request, Response } from 'express';
import { z } from 'zod';
import {
  CreateAssessmentBodySchema,
  UpdateAssessmentBodySchema,
  ListAssessmentsQuerySchema,
} from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import {
  createAssessment,
  updateAssessment,
  deleteAssessment,
  listSectionAssessments,
  getAssessmentById,
  listTeacherSections,
  listStudentSections,
} from './assessments.service.js';

const UuidParam = z.string().uuid();

export async function createAssessmentHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }
  const parsed = CreateAssessmentBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const assessment = await createAssessment(req.user!, sectionId.data, parsed.data);
  res.status(201).json(assessment);
}

export async function updateAssessmentHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }
  const parsed = UpdateAssessmentBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const updated = await updateAssessment(req.user!, id.data, parsed.data);
  res.json(updated);
}

export async function deleteAssessmentHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }
  await deleteAssessment(req.user!, id.data);
  res.status(204).send();
}

export async function listSectionAssessmentsHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }
  const parsed = ListAssessmentsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const result = await listSectionAssessments(req.user!, sectionId.data, parsed.data);
  res.json(result);
}

export async function getAssessmentHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }
  const assessment = await getAssessmentById(req.user!, id.data);
  res.json(assessment);
}

export async function listTeacherSectionsHandler(req: Request, res: Response): Promise<void> {
  const sections = await listTeacherSections(req.user!.id);
  res.json(sections);
}

export async function listStudentSectionsHandler(req: Request, res: Response): Promise<void> {
  const sections = await listStudentSections(req.user!.id);
  res.json(sections);
}

