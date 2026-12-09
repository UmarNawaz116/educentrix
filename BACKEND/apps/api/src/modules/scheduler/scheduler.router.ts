
import { Router } from 'express';
import {
  authenticate,
  requireRole,
} from '../../middleware/authenticate.js';

import {
  createRecommendations,
  chooseRecommendationHandler,
  schedulerHistoryHandler,
} from './scheduler.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/sections/{sectionId}/scheduler/recommendations:
 *   post:
 *     summary: Generate workload-based assessment date recommendations
 *     tags: [Scheduler]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [assessmentType, startDate]
 *             properties:
 *               assessmentType:
 *                 type: string
 *                 enum: [assignment, quiz, lab, reading]
 *               startDate:
 *                 type: string
 *                 format: date
 *               windowDays:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 14
 *     responses:
 *       201:
 *         description: Recommendations generated
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Teacher role required
 *       404:
 *         description: Section not found or access denied
 */
router.post(
  '/sections/:sectionId/scheduler/recommendations',
  authenticate,
  requireRole('teacher'),
  createRecommendations,
);

/**
 * @openapi
 * /api/v1/sections/{sectionId}/scheduler/{logId}/choose:
 *   post:
 *     summary: Select one of the recommended assessment dates
 *     tags: [Scheduler]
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
 *         name: logId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [chosenDate]
 *             properties:
 *               chosenDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Date selected successfully
 *       400:
 *         description: Invalid or non-recommended date
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Teacher role required
 *       404:
 *         description: Recommendation not found
 *       409:
 *         description: Date already selected
 */
router.post(
  '/sections/:sectionId/scheduler/:logId/choose',
  authenticate,
  requireRole('teacher'),
  chooseRecommendationHandler,
);

/**
 * @openapi
 * /api/v1/sections/{sectionId}/scheduler/history:
 *   get:
 *     summary: Retrieve scheduler recommendation history
 *     tags: [Scheduler]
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
 *         description: Scheduler history retrieved
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Teacher role required
 *       404:
 *         description: Section not found or access denied
 */
router.get(
  '/sections/:sectionId/scheduler/history',
  authenticate,
  requireRole('teacher'),
  schedulerHistoryHandler,
);

export default router;
