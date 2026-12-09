import { Request, Response } from 'express';
import {
  LoginBodySchema,
  UpdateMeBodySchema,
  ChangePasswordBodySchema,
} from '@educentrix/shared';
import { login, updateMe, changePassword } from './auth.service.js';
import { badRequest, unauthorized } from '../../middleware/errors.js';

/**
 * POST /api/v1/auth/login
 * Returns a JWT + safe user object, or a generic 401 for ANY failure.
 */
export async function loginHandler(req: Request, res: Response): Promise<void> {
  const parsed = LoginBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const { email, password } = parsed.data;
  const result = await login(email, password);

  if (!result) {
    unauthorized(res);
    return;
  }

  res.json(result);
}

/**
 * GET /api/v1/auth/me
 * Returns the authenticated user's profile (no passwordHash).
 * The `authenticate` middleware already re-loaded the DB user and attached
 * it to req.user, so we just return it.
 */
export function meHandler(req: Request, res: Response): void {
  // req.user is guaranteed by authenticate middleware
  res.json(req.user);
}

/**
 * PATCH /api/v1/auth/me
 * Allows an authenticated user to update their name only.
 */
export async function updateMeHandler(req: Request, res: Response): Promise<void> {
  const parsed = UpdateMeBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const updated = await updateMe(req.user!.id, parsed.data.name);
  res.json(updated);
}

/**
 * POST /api/v1/auth/change-password
 * Allows an authenticated user to change their password.
 */
export async function changePasswordHandler(req: Request, res: Response): Promise<void> {
  const parsed = ChangePasswordBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  await changePassword(req.user!.id, parsed.data.currentPassword, parsed.data.newPassword);
  res.json({ ok: true });
}

