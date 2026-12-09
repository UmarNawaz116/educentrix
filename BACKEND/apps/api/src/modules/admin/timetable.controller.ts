import { Request, Response } from 'express';
import { z } from 'zod';
import {
  CreateTimetableSlotBodySchema,
  UpdateTimetableSlotBodySchema,
} from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import {
  listTimetableSlots,
  createTimetableSlot,
  updateTimetableSlot,
  deleteTimetableSlot,
} from './timetable.service.js';

const UuidParam = z.string().uuid();

export async function listTimetableHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const slots = await listTimetableSlots(sectionId.data);
  res.json(slots);
}

export async function createTimetableHandler(req: Request, res: Response): Promise<void> {
  const sectionId = UuidParam.safeParse(req.params.id);
  if (!sectionId.success) {
    badRequest(res, undefined, 'Invalid section id.');
    return;
  }
  const parsed = CreateTimetableSlotBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const slot = await createTimetableSlot(sectionId.data, parsed.data);
  res.status(201).json(slot);
}

export async function updateTimetableHandler(req: Request, res: Response): Promise<void> {
  const slotId = UuidParam.safeParse(req.params.slotId);
  if (!slotId.success) {
    badRequest(res, undefined, 'Invalid slot id.');
    return;
  }
  const parsed = UpdateTimetableSlotBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const slot = await updateTimetableSlot(slotId.data, parsed.data);
  res.json(slot);
}

export async function deleteTimetableHandler(req: Request, res: Response): Promise<void> {
  const slotId = UuidParam.safeParse(req.params.slotId);
  if (!slotId.success) {
    badRequest(res, undefined, 'Invalid slot id.');
    return;
  }
  await deleteTimetableSlot(slotId.data);
  res.status(204).send();
}

