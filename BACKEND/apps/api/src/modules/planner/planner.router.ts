import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import {
  completePlannerBlockHandler,
  createPlannerBlockHandler,
  deletePlannerBlockHandler,
  getPlannerBlockHandler,
  listPlannerBlocksHandler,
  updatePlannerBlockHandler,
} from './planner.controller.js';

const router = Router();
const student = [authenticate, requireRole('student')] as const;

/**
 * @openapi
 * /api/v1/planner:
 *   post:
 *     summary: Create a study planner block for the authenticated student
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, startAt, endAt]
 *             properties:
 *               title: { type: string, minLength: 1, maxLength: 200 }
 *               startAt: { type: string, format: date-time }
 *               endAt: { type: string, format: date-time }
 *     responses:
 *       201: { description: Planner block created }
 *       400: { description: Invalid input or time range }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 *   get:
 *     summary: List the authenticated student's planner blocks
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: completed
 *         schema: { type: boolean }
 *     responses:
 *       200: { description: Planner blocks ordered by start time }
 *       400: { description: Invalid filter }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 */
router.post('/planner', ...student, createPlannerBlockHandler);
router.get('/planner', ...student, listPlannerBlocksHandler);

/**
 * @openapi
 * /api/v1/planner/{id}:
 *   get:
 *     summary: Get an owned planner block
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Planner block }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 *       404: { description: Planner block not found }
 *   patch:
 *     summary: Update an owned pending planner block
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string, minLength: 1, maxLength: 200 }
 *               startAt: { type: string, format: date-time }
 *               endAt: { type: string, format: date-time }
 *     responses:
 *       200: { description: Planner block updated }
 *       400: { description: Invalid input or time range }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 *       404: { description: Planner block not found }
 *       409: { description: Block already completed }
 *   delete:
 *     summary: Delete an owned pending planner block
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204: { description: Planner block deleted }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 *       404: { description: Planner block not found }
 *       409: { description: Block already completed }
 */
router.get('/planner/:id', ...student, getPlannerBlockHandler);
router.patch('/planner/:id', ...student, updatePlannerBlockHandler);
router.delete('/planner/:id', ...student, deletePlannerBlockHandler);

/**
 * @openapi
 * /api/v1/planner/{id}/complete:
 *   post:
 *     summary: Complete an owned study block and award XP
 *     tags: [Planner]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Completion result; repeated requests are idempotent }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 *       404: { description: Planner block not found }
 */
router.post('/planner/:id/complete', ...student, completePlannerBlockHandler);

export default router;