import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { upsertQuizRecordsHandler, getQuizRecordsHandler } from './quizzes.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/assessments/{id}/quiz-records:
 *   put:
 *     summary: Bulk upsert quiz attendance and scores (owning teacher or admin, max 500 items)
 *     tags: [Quiz Records]
 *     security:
 *       - bearerAuth: []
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
 *             type: array
 *             minItems: 1
 *             maxItems: 500
 *             items:
 *               type: object
 *               required: [studentId, attended]
 *               properties:
 *                 studentId: { type: string, format: uuid }
 *                 attended: { type: boolean }
 *                 score: { type: number, minimum: 0, nullable: true }
 *     responses:
 *       200: { description: Quiz records upserted }
 *       400: { description: Validation error (per-row report) }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 *       409: { description: Assessment is not of type quiz }
 *   get:
 *     summary: Get quiz records (all rows for owning teacher/admin; own row only for student)
 *     tags: [Quiz Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Quiz records list (teacher/admin) or single record (student) }
 *       403: { description: Forbidden }
 *       404: { description: Assessment or student quiz record not found }
 */
router.put(
  '/assessments/:id/quiz-records',
  authenticate,
  requireRole('teacher', 'admin'),
  upsertQuizRecordsHandler,
);
router.get('/assessments/:id/quiz-records', authenticate, getQuizRecordsHandler);

export default router;

