import { Request, Response } from 'express';
import { z } from 'zod';
import {
  UpsertParticipationBodySchema,
  ListParticipationQuerySchema,
} from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import { upsertParticipation, listParticipation } from './participation.service.js';

const UuidParam = z.string().uuid();

export async function upsertParticipationHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }

  const parsed = UpsertParticipationBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const result = await upsertParticipation(req.user!, sectionId.data, parsed.data);
  res.json(result);
}

export async function listParticipationHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.sectionId);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid sectionId.');
    return;
  }

  const parsed = ListParticipationQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const result = await listParticipation(req.user!, sectionId.data, parsed.data.weekStart);
  res.json(result);
}

