/**
 * Ownership / access guards.
 *
 * These are pure service-layer functions that throw structured HTTP errors
 * (compatible with the middleware error helpers) rather than sending responses
 * directly, so they can be called from any service or controller.
 *
 * Usage:
 *   await assertTeacherOwnsSection(req.user, sectionId);
 *   await assertStudentEnrolled(req.user, sectionId);
 */

import db from '../../db/models/index.js';
import type { AuthUser } from '../../middleware/authenticate.js';

// ── Typed errors that controllers/middleware can inspect ──────────────────────

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

// ── Guards ────────────────────────────────────────────────────────────────────

/**
 * Assert that `user` is either:
 *   - admin (always passes), OR
 *   - the teacher assigned to `sectionId`.
 *
 * Throws HttpError 404 if the section does not exist.
 * Throws HttpError 403 if the user is not authorised.
 */
export async function assertTeacherOwnsSection(
  user: AuthUser,
  sectionId: string,
): Promise<void> {
  // Admins can always pass the teacher guard
  if (user.role === 'admin') return;

  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  if (user.role !== 'teacher' || section.teacherId !== user.id) {
    throw new HttpError(403, 'FORBIDDEN', 'You do not own this section.');
  }
}

/**
 * Assert that `user` is enrolled in `sectionId` as a student.
 *
 * Throws HttpError 404 if the section does not exist.
 * Throws HttpError 403 if the user is not enrolled.
 */
export async function assertStudentEnrolled(
  user: AuthUser,
  sectionId: string,
): Promise<void> {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const enrollment = await db.Enrollment.findOne({
    where: { studentId: user.id, sectionId },
  });

  if (!enrollment) {
    throw new HttpError(403, 'FORBIDDEN', 'You are not enrolled in this section.');
  }
}

