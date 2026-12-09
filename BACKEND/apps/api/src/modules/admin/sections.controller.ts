import { Request, Response } from 'express';
import { z } from 'zod';
import { CreateSectionBodySchema, UpdateSectionBodySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import {
  createSection,
  listSections,
  getSectionById,
  updateSection,
  deleteSection,
} from './sections.service.js';

const UuidParam = z.string().uuid();

export async function createSectionHandler(req: Request, res: Response): Promise<void> {
  const parsed = CreateSectionBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const section = await createSection(parsed.data);
  res.status(201).json(section);
}

export async function listSectionsHandler(_req: Request, res: Response): Promise<void> {
  const sections = await listSections();
  res.json(sections);
}

export async function getSectionHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const section = await getSectionById(id.data);
  res.json(section);
}

export async function updateSectionHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const parsed = UpdateSectionBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const section = await updateSection(id.data, parsed.data);
  res.json(section);
}

export async function deleteSectionHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  await deleteSection(id.data);
  res.status(204).send();
}

