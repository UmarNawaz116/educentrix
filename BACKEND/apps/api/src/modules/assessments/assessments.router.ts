import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import {
  createAssessmentHandler,
  updateAssessmentHandler,
  deleteAssessmentHandler,
  listSectionAssessmentsHandler,
  getAssessmentHandler,
  listTeacherSectionsHandler,
  listStudentSectionsHandler,
} from './assessments.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/sections/{sectionId}/assessments:
 *   post:
 *     summary: Create an assessment for a section (owning teacher or admin)
 *     tags: [Assessments]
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
 *             required: [type, title, dueDate, maxMarks]
 *             properties:
 *               type: { type: string, enum: [assignment, quiz, lab, reading] }
 *               title: { type: string }
 *               description: { type: string, nullable: true }
 *               dueDate: { type: string, format: date-time }
 *               maxMarks: { type: number, minimum: 0.01 }
 *     responses:
 *       201: { description: Assessment created }
 *       400: { description: Validation error or past dueDate }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 *   get:
 *     summary: List assessments in a section (owning teacher, admin, or enrolled student)
 *     tags: [Assessments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [assignment, quiz, lab, reading] }
 *       - in: query
 *         name: upcoming
 *         schema: { type: string, enum: ['true', 'false'] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated list of assessments }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 */
router.post(
  '/sections/:sectionId/assessments',
  authenticate,
  requireRole('teacher', 'admin'),
  createAssessmentHandler,
);
router.get('/sections/:sectionId/assessments', authenticate, listSectionAssessmentsHandler);

/**
 * @openapi
 * /api/v1/assessments/{id}:
 *   get:
 *     summary: Get assessment by id (owning teacher, admin, or enrolled student)
 *     tags: [Assessments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Assessment details }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 *   patch:
 *     summary: Update assessment (type is immutable; changing dueDate does not retroactively change isLate of existing submissions)
 *     tags: [Assessments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Assessment updated }
 *       400: { description: Validation error or attempt to change type }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 *       409: { description: maxMarks below highest awarded mark }
 *   delete:
 *     summary: Delete assessment (blocked with 409 if submissions or quiz records exist)
 *     tags: [Assessments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204: { description: Deleted }
 *       403: { description: Forbidden }
 *       404: { description: Assessment not found }
 *       409: { description: Submissions or quiz records exist }
 */
router.get('/assessments/:id', authenticate, getAssessmentHandler);
router.patch(
  '/assessments/:id',
  authenticate,
  requireRole('teacher', 'admin'),
  updateAssessmentHandler,
);
router.delete(
  '/assessments/:id',
  authenticate,
  requireRole('teacher', 'admin'),
  deleteAssessmentHandler,
);

/**
 * @openapi
 * /api/v1/teacher/sections:
 *   get:
 *     summary: List sections taught by the authenticated teacher with student counts
 *     tags: [Teacher]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Teacher sections with studentCount }
 *       403: { description: Forbidden }
 */
router.get('/teacher/sections', authenticate, requireRole('teacher'), listTeacherSectionsHandler);

/**
 * @openapi
 * /api/v1/student/sections:
 *   get:
 *     summary: List sections the authenticated student is enrolled in
 *     tags: [Student]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Enrolled sections with course and teacher info }
 *       403: { description: Forbidden }
 */
router.get('/student/sections', authenticate, requireRole('student'), listStudentSectionsHandler);

export default router;

