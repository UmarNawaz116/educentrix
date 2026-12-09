import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadSingleFile } from '../../middleware/upload.js';
import {
  submitAssessmentHandler,
  getMySubmissionHandler,
  listSubmissionsRosterHandler,
  gradeSubmissionHandler,
} from './submissions.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/assessments/{id}/submission:
 *   post:
 *     summary: Submit or resubmit a file for an assignment or lab (enrolled student only)
 *     tags: [Submissions]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: Resubmission updated }
 *       201: { description: Submission created }
 *       400: { description: Missing or invalid file type }
 *       403: { description: Not enrolled or wrong role }
 *       404: { description: Assessment not found }
 *       409: { description: NOT_SUBMITTABLE (quiz/reading) or already graded }
 *       413: { description: File exceeds 10 MB limit }
 */
router.post(
  '/assessments/:id/submission',
  authenticate,
  requireRole('student'),
  uploadSingleFile('file'),
  submitAssessmentHandler,
);

/**
 * @openapi
 * /api/v1/assessments/{id}/submission/me:
 *   get:
 *     summary: Get the authenticated student's own submission for an assessment
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Student submission }
 *       403: { description: Not enrolled }
 *       404: { description: Assessment or submission not found }
 */
router.get(
  '/assessments/:id/submission/me',
  authenticate,
  requireRole('student'),
  getMySubmissionHandler,
);

/**
 * @openapi
 * /api/v1/assessments/{id}/submissions:
 *   get:
 *     summary: Get submission roster for all enrolled students (owning teacher or admin)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: One row per enrolled student with status (submitted, late, missing, graded) }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 */
router.get(
  '/assessments/:id/submissions',
  authenticate,
  requireRole('teacher', 'admin'),
  listSubmissionsRosterHandler,
);

/**
 * @openapi
 * /api/v1/submissions/{id}/grade:
 *   put:
 *     summary: Grade or regrade a student submission (owning teacher or admin)
 *     tags: [Submissions]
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
 *             type: object
 *             required: [marks]
 *             properties:
 *               marks: { type: number, minimum: 0 }
 *               feedback: { type: string, maxLength: 2000, nullable: true }
 *     responses:
 *       200: { description: Submission graded }
 *       400: { description: Invalid marks or feedback > 2000 chars }
 *       403: { description: Forbidden }
 *       404: { description: Submission not found }
 */
router.put(
  '/submissions/:id/grade',
  authenticate,
  requireRole('teacher', 'admin'),
  gradeSubmissionHandler,
);

export default router;

