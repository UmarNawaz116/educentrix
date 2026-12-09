import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import {
  upsertParticipationHandler,
  listParticipationHandler,
} from './participation.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/sections/{sectionId}/participation:
 *   put:
 *     summary: Upsert weekly participation scores (owning teacher or admin, max 500 items)
 *     tags: [Participation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [weekStart, scores]
 *             properties:
 *               weekStart: { type: string, format: date, description: Monday in UTC (YYYY-MM-DD) }
 *               scores:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 500
 *                 items:
 *                   type: object
 *                   required: [studentId, score]
 *                   properties:
 *                     studentId: { type: string, format: uuid }
 *                     score: { type: integer, minimum: 0, maximum: 100 }
 *     responses:
 *       200: { description: Participation scores upserted }
 *       400: { description: Non-Monday weekStart, non-enrolled student, or invalid score }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 *   get:
 *     summary: Get weekly participation scores for a section (owning teacher or admin)
 *     tags: [Participation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: weekStart
 *         required: true
 *         schema: { type: string, format: date, description: Monday in UTC (YYYY-MM-DD) }
 *     responses:
 *       200: { description: Weekly participation scores }
 *       400: { description: Invalid or non-Monday weekStart }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 */
router.put(
  '/sections/:sectionId/participation',
  authenticate,
  requireRole('teacher', 'admin'),
  upsertParticipationHandler,
);
router.get(
  '/sections/:sectionId/participation',
  authenticate,
  requireRole('teacher', 'admin'),
  listParticipationHandler,
);

export default router;

