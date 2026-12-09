import type { Request, Response } from 'express';
import { z } from 'zod';
import { badRequest } from '../../middleware/errors.js';
import plannerService from './planner.service.js';

const UuidSchema = z.string().uuid();
const TimestampSchema = z.string().datetime({ offset: true });

const CreateBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  startAt: TimestampSchema,
  endAt: TimestampSchema,
}).strict();

const UpdateBodySchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  startAt: TimestampSchema.optional(),
  endAt: TimestampSchema.optional(),
}).strict();

const ListQuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  completed: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
}).strict();

export async function createPlannerBlockHandler(req: Request, res: Response): Promise<void> {
  const parsed = CreateBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const block = await plannerService.createBlock({
    userId: req.user!.id,
    ...parsed.data,
  });
  res.status(201).json(block);
}

export async function listPlannerBlocksHandler(req: Request, res: Response): Promise<void> {
  const parsed = ListQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const blocks = await plannerService.listBlocks(req.user!.id, parsed.data);
  res.json(blocks);
}

export async function getPlannerBlockHandler(req: Request, res: Response): Promise<void> {
  const id = UuidSchema.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid planner block id.');
    return;
  }
  res.json(await plannerService.getBlock(req.user!.id, id.data));
}

export async function updatePlannerBlockHandler(req: Request, res: Response): Promise<void> {
  const id = UuidSchema.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid planner block id.');
    return;
  }
  const parsed = UpdateBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  res.json(await plannerService.updateBlock(req.user!.id, id.data, parsed.data));
}

export async function deletePlannerBlockHandler(req: Request, res: Response): Promise<void> {
  const id = UuidSchema.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid planner block id.');
    return;
  }
  await plannerService.deleteBlock(req.user!.id, id.data);
  res.status(204).end();
}

export async function completePlannerBlockHandler(req: Request, res: Response): Promise<void> {
  const id = UuidSchema.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid planner block id.');
    return;
  }
  res.json(await plannerService.completeBlock(req.user!.id, id.data));
}