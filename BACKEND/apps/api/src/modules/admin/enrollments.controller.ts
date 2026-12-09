import { Request, Response } from 'express';
import { z } from 'zod';
import { CreateEnrollmentsBodySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import { extractCsvText } from '../../utils/csv.js';
import {
  getSectionRoster,
  enrollStudents,
  removeEnrollment,
  importEnrollmentsCsv,
} from './enrollments.service.js';

const UuidParam = z.string().uuid();

export async function getRosterHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const roster = await getSectionRoster(sectionId.data);
  res.json(roster);
}

export async function enrollStudentsHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const parsed = CreateEnrollmentsBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const isSingle = Boolean(parsed.data.studentId && !parsed.data.studentIds);
  const ids = parsed.data.studentIds ?? [parsed.data.studentId!];

  const result = await enrollStudents(sectionId.data, ids, isSingle);
  res.status(201).json(result);
}

export async function removeEnrollmentHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  const studentId = UuidParam.safeParse(req.params.studentId);
  if (!sectionId.success || !studentId.success) {
    badRequest(res, undefined, 'Invalid sectionId or studentId.');
    return;
  }
  await removeEnrollment(sectionId.data, studentId.data);
  res.status(204).send();
}

export async function importEnrollmentsHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const csvText = extractCsvText(req);
  if (!csvText) {
    badRequest(res, undefined, 'CSV payload is required.');
    return;
  }
  const dryRun = req.query.dryRun === 'true';
  const result = await importEnrollmentsCsv(sectionId.data, csvText, dryRun);
  res.status(dryRun ? 200 : 201).json(result);
}

