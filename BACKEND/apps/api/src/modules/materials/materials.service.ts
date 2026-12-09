import { ListMaterialsQuery } from '@educentrix/shared';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import type { AuthUser } from '../../middleware/authenticate.js';
import {
  assertTeacherOwnsSection,
  assertStudentEnrolled,
  HttpError,
} from '../auth/guards.js';
import {
  getStorageService,
  resolveStorageFolder,
  StorageUploadInput,
} from '../../services/storage/index.js';

async function assertSectionExists(sectionId: string): Promise<void> {
  const section = await db.Section.findByPk(sectionId, { attributes: ['id'] });
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }
}

export async function createMaterial(
  user: AuthUser,
  sectionId: string,
  title: string,
  file: StorageUploadInput,
) {
  await assertSectionExists(sectionId);
  await assertTeacherOwnsSection(user, sectionId);

  const storage = getStorageService();
  const folder = resolveStorageFolder('materials');
  const uploaded = await storage.upload(file, folder);

  try {
    const material = await db.Material.create({
      sectionId,
      uploadedBy:   user.id,
      title,
      fileUrl:      uploaded.url,
      filePublicId: uploaded.publicId,
    });
    return material.get({ plain: true });
  } catch (err) {
    try {
      await storage.delete(uploaded.publicId);
    } catch (cleanupErr) {
      console.error('[storage] Failed to clean up orphaned material upload:', cleanupErr);
    }
    throw err;
  }
}

export async function listMaterials(
  user: AuthUser,
  sectionId: string,
  query: ListMaterialsQuery,
) {
  await assertSectionExists(sectionId);
  if (user.role === 'teacher') {
    await assertTeacherOwnsSection(user, sectionId);
  } else if (user.role === 'student') {
    await assertStudentEnrolled(user, sectionId);
  }

  const offset = (query.page - 1) * query.limit;
  const { rows, count } = await db.Material.findAndCountAll({
    where: { sectionId },
    order: [['createdAt', 'DESC']],
    limit: query.limit,
    offset,
  });

  return {
    items: rows.map((m) => m.get({ plain: true })),
    total: count,
    page: query.page,
    limit: query.limit,
  };
}

export async function deleteMaterial(user: AuthUser, materialId: string): Promise<void> {
  const material = await db.Material.findByPk(materialId);
  if (!material) {
    throw new HttpError(404, 'NOT_FOUND', 'Material not found.');
  }

  await assertTeacherOwnsSection(user, material.sectionId);

  const publicIdToDelete = material.filePublicId;

  await sequelize.transaction(async (transaction) => {
    await material.destroy({ transaction });
  });

  // Delete stored file ONLY AFTER DB commit; never fail the request on storage error
  try {
    const storage = getStorageService();
    await storage.delete(publicIdToDelete);
  } catch (err) {
    console.error('[storage] Failed to delete material file after DB commit:', err);
  }
}

