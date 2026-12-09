import { Request, Response } from 'express';
import { z } from 'zod';
import { CreateMaterialBodySchema, ListMaterialsQuerySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import { createMaterial, listMaterials, deleteMaterial } from './materials.service.js';

const UuidParam = z.string().uuid();

export async function createMaterialHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }

  const parsed = CreateMaterialBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  if (!req.file) {
    badRequest(res, undefined, 'File upload (field "file") is required.');
    return;
  }

  const material = await createMaterial(req.user!, sectionId.data, parsed.data.title, {
    buffer:       req.file.buffer,
    originalName: req.file.originalname,
    mimeType:     req.file.mimetype,
  });
  res.status(201).json(material);
}

export async function listMaterialsHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }

  const parsed = ListMaterialsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const result = await listMaterials(req.user!, sectionId.data, parsed.data);
  res.json(result);
}

export async function deleteMaterialHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid material id.');
    return;
  }

  await deleteMaterial(req.user!, id.data);
  res.status(204).send();
}

