import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { uploadSingleFile } from '../../middleware/upload.js';
import {
  createMaterialHandler,
  listMaterialsHandler,
  deleteMaterialHandler,
} from './materials.controller.js';

const router = Router();

/**
 * @openapi
 * /api/v1/sections/{sectionId}/materials:
 *   post:
 *     summary: Upload course material for a section (owning teacher or admin)
 *     tags: [Materials]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title, file]
 *             properties:
 *               title: { type: string, maxLength: 200 }
 *               file: { type: string, format: binary }
 *     responses:
 *       201: { description: Material uploaded }
 *       400: { description: Missing title/file or invalid file type }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 *       413: { description: File exceeds 10 MB limit }
 *   get:
 *     summary: List materials in a section (paginated; owning teacher, admin, or enrolled student)
 *     tags: [Materials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sectionId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated list of materials }
 *       403: { description: Forbidden }
 *       404: { description: Section not found }
 */
router.post(
  '/sections/:sectionId/materials',
  authenticate,
  requireRole('teacher', 'admin'),
  uploadSingleFile('file'),
  createMaterialHandler,
);
router.get('/sections/:sectionId/materials', authenticate, listMaterialsHandler);

/**
 * @openapi
 * /api/v1/materials/{id}:
 *   delete:
 *     summary: Delete material (owning teacher or admin; deletes DB row first, then storage)
 *     tags: [Materials]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       204: { description: Material deleted }
 *       403: { description: Forbidden }
 *       404: { description: Material not found }
 */
router.delete(
  '/materials/:id',
  authenticate,
  requireRole('teacher', 'admin'),
  deleteMaterialHandler,
);

export default router;

