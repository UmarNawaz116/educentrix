import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import {
  createUserHandler,
  listUsersHandler,
  getUserHandler,
  updateUserHandler,
  resetPasswordHandler,
  importUsersHandler,
} from './users.controller.js';
import {
  createCourseHandler,
  listCoursesHandler,
  getCourseHandler,
  updateCourseHandler,
  deleteCourseHandler,
} from './courses.controller.js';
import {
  createSectionHandler,
  listSectionsHandler,
  getSectionHandler,
  updateSectionHandler,
  deleteSectionHandler,
} from './sections.controller.js';
import {
  getRosterHandler,
  enrollStudentsHandler,
  removeEnrollmentHandler,
  importEnrollmentsHandler,
} from './enrollments.controller.js';
import {
  listTimetableHandler,
  createTimetableHandler,
  updateTimetableHandler,
  deleteTimetableHandler,
} from './timetable.controller.js';

const router = Router();

// All /api/v1/admin/* routes require an authenticated admin
router.use(authenticate, requireRole('admin'));

/**
 * @openapi
 * /api/v1/admin/ping:
 *   get:
 *     summary: Admin-only liveness probe (RBAC smoke test)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK — caller is an admin
 *       401:
 *         description: Missing or invalid token
 *       403:
 *         description: Caller is not an admin
 */
router.get('/ping', (_req, res) => {
  res.json({ ok: true });
});

// ── Users ─────────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/v1/admin/users:
 *   post:
 *     summary: Create a new user (admin only)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, role]
 *             properties:
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               role: { type: string, enum: [admin, teacher, student] }
 *               regNo: { type: string }
 *     responses:
 *       201:
 *         description: User created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate email or regNo
 *   get:
 *     summary: List users (paginated, filterable)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [admin, teacher, student] }
 *       - in: query
 *         name: isActive
 *         schema: { type: string, enum: ['true', 'false'] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of users (without passwordHash)
 */
router.post('/users', createUserHandler);
router.get('/users', listUsersHandler);

/**
 * @openapi
 * /api/v1/admin/users/import:
 *   post:
 *     summary: Bulk import students from CSV (validate-all-first)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: dryRun
 *         schema: { type: string, enum: ['true', 'false'] }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [csv]
 *             properties:
 *               csv: { type: string }
 *         text/csv:
 *           schema:
 *             type: string
 *     responses:
 *       200:
 *         description: Dry-run validation succeeded
 *       201:
 *         description: Students imported
 *       400:
 *         description: CSV validation error (per-row report; nothing inserted)
 */
router.post('/users/import', importUsersHandler);

/**
 * @openapi
 * /api/v1/admin/users/{id}:
 *   get:
 *     summary: Get user by id
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: User details (no passwordHash)
 *       404:
 *         description: Not found
 *   patch:
 *     summary: Update user details, role, or active status
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: User updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Not found
 *       409:
 *         description: Self-deactivation/demotion, last-admin protection, or duplicate email/regNo
 */
router.get('/users/:id', getUserHandler);
router.patch('/users/:id', updateUserHandler);

/**
 * @openapi
 * /api/v1/admin/users/{id}/reset-password:
 *   post:
 *     summary: Reset a user's password (supplied or generated once)
 *     tags: [Admin Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Password reset
 *       404:
 *         description: User not found
 */
router.post('/users/:id/reset-password', resetPasswordHandler);

// ── Courses ───────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/v1/admin/courses:
 *   post:
 *     summary: Create a course
 *     tags: [Admin Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Course created
 *       409:
 *         description: Duplicate course code
 *   get:
 *     summary: List all courses
 *     tags: [Admin Courses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of courses
 */
router.post('/courses', createCourseHandler);
router.get('/courses', listCoursesHandler);

/**
 * @openapi
 * /api/v1/admin/courses/{id}:
 *   get:
 *     summary: Get course by id
 *     tags: [Admin Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Course details
 *   patch:
 *     summary: Update course
 *     tags: [Admin Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Course updated
 *       409:
 *         description: Duplicate course code
 *   delete:
 *     summary: Delete course (blocked if it has sections)
 *     tags: [Admin Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204:
 *         description: Course deleted
 *       409:
 *         description: Course has sections
 */
router.get('/courses/:id', getCourseHandler);
router.patch('/courses/:id', updateCourseHandler);
router.delete('/courses/:id', deleteCourseHandler);

// ── Sections ──────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/v1/admin/sections:
 *   post:
 *     summary: Create a section
 *     tags: [Admin Sections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Section created
 *       400:
 *         description: Assigned user is not a teacher
 *       409:
 *         description: Duplicate section
 *   get:
 *     summary: List all sections
 *     tags: [Admin Sections]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of sections
 */
router.post('/sections', createSectionHandler);
router.get('/sections', listSectionsHandler);

/**
 * @openapi
 * /api/v1/admin/sections/{id}:
 *   get:
 *     summary: Get section by id
 *     tags: [Admin Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Section details
 *   patch:
 *     summary: Update section (including reassigning teacher)
 *     tags: [Admin Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Section updated
 *   delete:
 *     summary: Delete section (blocked if it has enrollments or assessments)
 *     tags: [Admin Sections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204:
 *         description: Section deleted
 *       409:
 *         description: Section has enrollments or assessments
 */
router.get('/sections/:id', getSectionHandler);
router.patch('/sections/:id', updateSectionHandler);
router.delete('/sections/:id', deleteSectionHandler);

// ── Enrollments ───────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/v1/admin/sections/{id}/enrollments:
 *   get:
 *     summary: Get section roster
 *     tags: [Admin Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Roster of enrolled students
 *   post:
 *     summary: Enroll one or many students in a section
 *     tags: [Admin Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Enrollment result
 *       409:
 *         description: Duplicate enrollment
 */
router.get('/sections/:id/enrollments', getRosterHandler);
router.post('/sections/:id/enrollments', enrollStudentsHandler);

/**
 * @openapi
 * /api/v1/admin/sections/{id}/enrollments/import:
 *   post:
 *     summary: Bulk enroll students by regNo CSV (validate-all-first)
 *     tags: [Admin Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: dryRun
 *         schema: { type: string, enum: ['true', 'false'] }
 *     responses:
 *       201:
 *         description: Students enrolled
 *       400:
 *         description: CSV validation error
 */
router.post('/sections/:id/enrollments/import', importEnrollmentsHandler);

/**
 * @openapi
 * /api/v1/admin/sections/{id}/enrollments/{studentId}:
 *   delete:
 *     summary: Unenroll a student (blocked if student has submissions in section)
 *     tags: [Admin Enrollments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204:
 *         description: Unenrolled
 *       409:
 *         description: Student has submissions in this section
 */
router.delete('/sections/:id/enrollments/:studentId', removeEnrollmentHandler);

// ── Timetable ─────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/v1/admin/sections/{id}/timetable:
 *   get:
 *     summary: List timetable slots for a section
 *     tags: [Admin Timetable]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: List of timetable slots
 *   post:
 *     summary: Create a timetable slot for a section
 *     tags: [Admin Timetable]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       201:
 *         description: Timetable slot created
 *       409:
 *         description: Overlapping slot in same room and day
 */
router.get('/sections/:id/timetable', listTimetableHandler);
router.post('/sections/:id/timetable', createTimetableHandler);

/**
 * @openapi
 * /api/v1/admin/timetable/{slotId}:
 *   patch:
 *     summary: Update a timetable slot
 *     tags: [Admin Timetable]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slotId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Timetable slot updated
 *       409:
 *         description: Overlapping slot in same room and day
 *   delete:
 *     summary: Delete a timetable slot
 *     tags: [Admin Timetable]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slotId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204:
 *         description: Timetable slot deleted
 */
router.patch('/timetable/:slotId', updateTimetableHandler);
router.delete('/timetable/:slotId', deleteTimetableHandler);

export default router;
