import { Request, Response } from 'express';
import { z } from 'zod';
import { UpsertQuizRecordsBodySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import { upsertQuizRecords, getQuizRecords } from './quizzes.service.js';

const UuidParam = z.string().uuid();

export async function upsertQuizRecordsHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = UuidParam.safeParse(req.params.id);
  if (!assessmentId.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }

  const parsed = UpsertQuizRecordsBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten());
    return;
  }

  const records = await upsertQuizRecords(req.user!, assessmentId.data, parsed.data);
  res.json(records);
}

export async function getQuizRecordsHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = UuidParam.safeParse(req.params.id);
  if (!assessmentId.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }

  const result = await getQuizRecords(req.user!, assessmentId.data);
  res.json(result);
}

