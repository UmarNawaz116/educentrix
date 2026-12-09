import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { JwtPayload, LoginResponse } from '@educentrix/shared';
import { BCRYPT_ROUNDS, JWT_EXPIRES_IN } from '../../config/constants.js';
import db from '../../db/models/index.js';
import { HttpError } from './guards.js';

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getBcryptRounds(): number {
  if (process.env.NODE_ENV === 'test' && process.env.BCRYPT_ROUNDS) {
    const parsed = Number(process.env.BCRYPT_ROUNDS);
    if (Number.isInteger(parsed) && parsed >= 4) {
      return parsed;
    }
  }
  return BCRYPT_ROUNDS;
}

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, getBcryptRounds());
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Sign a JWT for the given user. Reads JWT_SECRET from env (already validated at startup). */
export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/** Verify and decode a JWT. Throws if invalid or expired. */
export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
  return decoded as JwtPayload;
}

// ── Login ─────────────────────────────────────────────────────────────────────

/**
 * Attempt login. Returns token + safe user object on success.
 * Returns null for EVERY failure reason (unknown email, wrong password,
 * inactive account) — callers must respond with the same generic 401.
 */
export async function login(
  email: string,
  password: string,
): Promise<LoginResponse | null> {
  const { User } = db;

  const user = await User.findOne({ where: { email } });
  if (!user || !user.isActive) return null;

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;

  const token = signToken({ sub: user.id, role: user.role });

  return {
    token,
    user: {
      id:    user.id,
      name:  user.name,
      email: user.email,
      role:  user.role,
    },
  };
}

// ── Self-service ──────────────────────────────────────────────────────────────

/**
 * Update only the authenticated user's display name.
 * Never returns passwordHash.
 */
export async function updateMe(userId: string, name: string) {
  const user = await db.User.findByPk(userId);
  if (!user || !user.isActive) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Invalid credentials.');
  }

  await user.update({ name });
  const plain = user.get({ plain: true }) as unknown as Record<string, unknown>;
  delete plain.passwordHash;
  return plain;
}

/**
 * Change password for the authenticated user.
 * Verifies currentPassword, ensures newPassword differs, and stores bcrypt hash.
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await db.User.findByPk(userId);
  if (!user || !user.isActive) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Invalid credentials.');
  }

  const matches = await verifyPassword(currentPassword, user.passwordHash);
  if (!matches) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Current password is incorrect.');
  }

  if (currentPassword === newPassword) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'New password must differ from current password.');
  }

  const passwordHash = await hashPassword(newPassword);
  await user.update({ passwordHash });
}

