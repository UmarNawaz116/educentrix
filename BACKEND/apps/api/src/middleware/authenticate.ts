import { Request, Response, NextFunction } from 'express';
import { JwtPayload } from '@educentrix/shared';
import { verifyToken } from '../modules/auth/auth.service.js';
import { unauthorized, forbidden } from './errors.js';
import db from '../db/models/index.js';
import type { UserAttributes } from '../db/models/user.model.js';

// ── Typed DB user attached to every authenticated request ─────────────────────
export type AuthUser = Omit<UserAttributes, 'passwordHash'>;

declare global {
  namespace Express {
    interface Request {
      /** DB-loaded user record (no passwordHash). Set by `authenticate`. */
      user?: AuthUser;
    }
  }
}

/**
 * Verifies the Bearer token, then re-loads the user from the DB on every
 * request.  Returns 401 if:
 *   - the token is missing, malformed, or expired
 *   - the user no longer exists
 *   - the user is inactive (isActive = false)
 *
 * `req.user` is the full DB row minus passwordHash.
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    unauthorized(res);
    return;
  }

  let payload: JwtPayload;
  try {
    payload = verifyToken(authHeader.slice(7));
  } catch {
    unauthorized(res);
    return;
  }

  // Re-load from DB — the source of truth for role and isActive
  const user = await db.User.findByPk(payload.sub, {
    attributes: { exclude: ['passwordHash'] },
  });

  if (!user || !user.isActive) {
    unauthorized(res);
    return;
  }

  req.user = user.get({ plain: true }) as AuthUser;
  next();
}

/**
 * Restricts access to the given roles.  Reads role from `req.user` (the
 * DB-loaded record), so a stale or tampered token role claim is ignored.
 *
 * Must be used AFTER `authenticate`.
 *
 * @example router.get('/admin-only', authenticate, requireRole('admin'), handler)
 */
export function requireRole(
  ...roles: AuthUser['role'][]
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      forbidden(res);
      return;
    }
    next();
  };
}
