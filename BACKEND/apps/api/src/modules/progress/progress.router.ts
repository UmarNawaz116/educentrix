import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { getStudentProgressHandler } from './progress.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/student/progress:
 *   get:
 *     summary: Get academic progress summary for the authenticated student
 *     description: >
 *       Returns pooled overall and per-section submission & quiz statistics plus
 *       assessments due in the next 14 days.
 *       "due so far" = dueDate <= now (assignment & lab only).
 *       averageMarksPct = pooled mean of marks/maxMarks*100 over graded submissions only (null if none).
 *       quizzes = attended vs missed from QuizRecords (unrecorded quizzes are not counted as missed);
 *       averageQuizPct = pooled mean of score/maxMarks*100 over attended quizzes with non-null score (null if none).
 *       Upcoming quiz/reading items always have status "pending".
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Student progress summary }
 *       401: { description: Unauthorized }
 *       403: { description: Student role required }
 */
router.get('/student/progress', authenticate, requireRole('student'), getStudentProgressHandler);

export default router;

