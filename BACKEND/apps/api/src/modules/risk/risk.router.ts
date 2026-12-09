import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';

import {
  getMyLatestRisk,
  getMyRiskHistory,
  getSectionRisk,
  getSectionStudentRisk,
} from './risk.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/student/risk:
 *   get:
 *     summary: Get latest academic risk snapshot for authenticated student
 *     tags: [Student Risk]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Latest risk snapshot or null if unavailable
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Student role required
 */
router.get(
  '/student/risk',
  authenticate,
  requireRole('student'),
  getMyLatestRisk,
);

/**
 * @openapi
 * /api/v1/student/risk/history:
 *   get:
 *     summary: Get weekly academic risk history
 *     tags: [Student Risk]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Weekly risk history
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Student role required
 */
router.get(
  '/student/risk/history',
  authenticate,
  requireRole('student'),
  getMyRiskHistory,
);

/**
 * @openapi
 * /api/v1/sections/{sectionId}/risk:
 *   get:
 *     summary: Get latest academic risk snapshots for students in a section
 *     tags: [Student Risk]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Section risk summary
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Section access denied
 *       404:
 *         description: Section not found
 */
router.get(
  '/sections/:sectionId/risk',
  authenticate,
  requireRole('teacher', 'admin'),
  getSectionRisk,
);

/**
 * @openapi
 * /api/v1/sections/{sectionId}/risk/{studentId}:
 *   get:
 *     summary: Get latest risk snapshot for an enrolled student
 *     tags: [Student Risk]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Student risk details
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Section access denied
 *       404:
 *         description: Student or section not found
 */
router.get(
  '/sections/:sectionId/risk/:studentId',
  authenticate,
  requireRole('teacher', 'admin'),
  getSectionStudentRisk,
);

export default router;
