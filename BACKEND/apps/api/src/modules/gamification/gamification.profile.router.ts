import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import {
  getMyGamificationProfile,
  getMyXpHistory,
} from './gamification.profile.controller.js';

const router = Router();

const student = [authenticate, requireRole('student')] as const;

/**
 * @openapi
 * /api/v1/gamification/me:
 *   get:
 *     summary: Get gamification profile for the authenticated student
 *     tags: [Gamification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student XP, level, progress and earned badges
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Student role required
 *       404:
 *         description: Gamification profile not found
 */
router.get(
  '/gamification/me',
  ...student,
  getMyGamificationProfile,
);

/**
 * @openapi
 * /api/v1/gamification/xp-history:
 *   get:
 *     summary: Get paginated XP transaction history
 *     tags: [Gamification]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Student XP history
 *       400:
 *         description: Invalid pagination parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Student role required
 */
router.get(
  '/gamification/xp-history',
  ...student,
  getMyXpHistory,
);

export default router;
