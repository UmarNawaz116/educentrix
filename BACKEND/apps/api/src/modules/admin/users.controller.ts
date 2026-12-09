import { Request, Response } from 'express';
import {
  CreateUserBodySchema,
  UpdateUserBodySchema,
  ResetPasswordBodySchema,
  ListUsersQuerySchema,
} from '@educentrix/shared';
import { z } from 'zod';
import { badRequest } from '../../middleware/errors.js';
import { extractCsvText } from '../../utils/csv.js';
import {
  createUser,
  listUsers,
  getUserById,
  updateUser,
  resetUserPassword,
  importStudentsCsv,
} from './users.service.js';

const UuidParam = z.string().uuid();

export async function createUserHandler(req: Request, res: Response): Promise<void> {
  const parsed = CreateUserBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const result = await createUser(parsed.data);
  res.status(201).json(result);
}

export async function listUsersHandler(req: Request, res: Response): Promise<void> {
  const parsed = ListUsersQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const result = await listUsers(parsed.data);
  res.json(result);
}

export async function getUserHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid user id.');
    return;
  }
  const user = await getUserById(id.data);
  res.json(user);
}

export async function updateUserHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid user id.');
    return;
  }
  const parsed = UpdateUserBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const updated = await updateUser(req.user!.id, id.data, parsed.data);
  res.json(updated);
}

export async function resetPasswordHandler(req: Request, res: Response): Promise<void> {
  const id = UuidParam.safeParse(req.params.id);
  if (!id.success) {
    badRequest(res, undefined, 'Invalid user id.');
    return;
  }
  const parsed = ResetPasswordBodySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }
  const result = await resetUserPassword(id.data, parsed.data.password);
  res.json(result);
}

export async function importUsersHandler(req: Request, res: Response): Promise<void> {
  const csvText = extractCsvText(req);
  if (!csvText) {
    badRequest(res, undefined, 'CSV payload is required.');
    return;
  }
  const dryRun = req.query.dryRun === 'true';
  const result = await importStudentsCsv(csvText, dryRun);
  res.status(dryRun ? 200 : 201).json(result);
}

