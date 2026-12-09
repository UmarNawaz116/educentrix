/**
 * Phase 5B Materials tests (one it block per behaviour).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import db from '../src/db/models/index.js';
import {
  getStorageService,
  InMemoryStorageService,
} from '../src/services/storage/index.js';
import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
} from './helpers.js';

const request = supertest(app);
const missingUuid = '00000000-0000-4000-8000-000000000000';

describe('Phase 5B: Materials (/api/v1/sections/:sectionId/materials & /materials/:id)', () => {
  let memStorage: InMemoryStorageService;

  beforeEach(async () => {
    await truncateAll();
    memStorage = getStorageService() as InMemoryStorageService;
    memStorage.clear();
  });

  async function seedSection() {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const otherTeacher = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const outsider = await createTestUser({ email: 'out@test.com', role: 'student' });

    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);
    return { admin, teacher, otherTeacher, student, outsider, sectionId };
  }

  it('returns 401 when unauthenticated on POST, GET, and DELETE', async () => {
    expect((await request.post(`/api/v1/sections/${missingUuid}/materials`)).status).toBe(401);
    expect((await request.get(`/api/v1/sections/${missingUuid}/materials`)).status).toBe(401);
    expect((await request.delete(`/api/v1/materials/${missingUuid}`)).status).toBe(401);
  });

  it('returns 403 when a student tries to upload or delete a material', async () => {
    const { teacher, student, sectionId } = await seedSection();
    const upload = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${student.token}`)
      .field('title', 'Slides')
      .attach('file', Buffer.from('%PDF-1.4'), { filename: 's.pdf', contentType: 'application/pdf' });
    expect(upload.status).toBe(403);

    const created = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'Slides')
      .attach('file', Buffer.from('%PDF-1.4'), { filename: 's.pdf', contentType: 'application/pdf' });

    const del = await request
      .delete(`/api/v1/materials/${created.body.id}`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(del.status).toBe(403);
  });

  it('returns 403 for cross-teacher on POST, GET, and DELETE', async () => {
    const { teacher, otherTeacher, sectionId } = await seedSection();
    const created = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'Slides')
      .attach('file', Buffer.from('%PDF-1.4'), { filename: 's.pdf', contentType: 'application/pdf' });

    expect(
      (
        await request
          .post(`/api/v1/sections/${sectionId}/materials`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
          .field('title', 'Hack')
          .attach('file', Buffer.from('%PDF-1.4'), { filename: 's.pdf', contentType: 'application/pdf' })
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .get(`/api/v1/sections/${sectionId}/materials`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
      ).status,
    ).toBe(403);
    expect(
      (
        await request
          .delete(`/api/v1/materials/${created.body.id}`)
          .set('Authorization', `Bearer ${otherTeacher.token}`)
      ).status,
    ).toBe(403);
  });

  it('returns 403 for non-enrolled student on GET', async () => {
    const { outsider, sectionId } = await seedSection();
    const res = await request
      .get(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${outsider.token}`);
    expect(res.status).toBe(403);
  });

  it('returns 404 for nonexistent section or material even for admin', async () => {
    const { admin } = await seedSection();
    expect(
      (
        await request
          .get(`/api/v1/sections/${missingUuid}/materials`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
    expect(
      (
        await request
          .delete(`/api/v1/materials/${missingUuid}`)
          .set('Authorization', `Bearer ${admin.token}`)
      ).status,
    ).toBe(404);
  });

  it('lists uploaded materials paginated for enrolled student', async () => {
    const { teacher, student, sectionId } = await seedSection();
    const up = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'Week 1 Notes')
      .attach('file', Buffer.from('notes'), { filename: 'w1.txt', contentType: 'text/plain' });
    expect(up.status).toBe(201);

    const list = await request
      .get(`/api/v1/sections/${sectionId}/materials?page=1&limit=10`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(list.status).toBe(200);
    expect(list.body).toMatchObject({ total: 1, page: 1, limit: 10 });
    expect(list.body.items[0].title).toBe('Week 1 Notes');
  });

  it('cleans up uploaded file from storage when DB write fails', async () => {
    const { teacher, sectionId } = await seedSection();
    const spy = vi.spyOn(db.Material, 'create').mockRejectedValueOnce(new Error('DB failure'));

    const res = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'Orphan Test')
      .attach('file', Buffer.from('data'), { filename: 'm.txt', contentType: 'text/plain' });
    expect(res.status).toBe(500);
    expect(memStorage.files.size).toBe(0);
    spy.mockRestore();
  });

  it('deletes DB row first and removes stored file only after commit', async () => {
    const { teacher, sectionId } = await seedSection();
    const up = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'To Delete')
      .attach('file', Buffer.from('data'), { filename: 'd.txt', contentType: 'text/plain' });
    const publicId = up.body.filePublicId as string;
    expect(memStorage.files.has(publicId)).toBe(true);

    const del = await request
      .delete(`/api/v1/materials/${up.body.id}`)
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(del.status).toBe(204);
    expect(memStorage.files.has(publicId)).toBe(false);
  });

  it('does not fail the delete request if storage delete throws after DB commit', async () => {
    const { teacher, sectionId } = await seedSection();
    const up = await request
      .post(`/api/v1/sections/${sectionId}/materials`)
      .set('Authorization', `Bearer ${teacher.token}`)
      .field('title', 'Storage Error')
      .attach('file', Buffer.from('data'), { filename: 'e.txt', contentType: 'text/plain' });

    const delSpy = vi.spyOn(memStorage, 'delete').mockRejectedValueOnce(new Error('Storage down'));
    const del = await request
      .delete(`/api/v1/materials/${up.body.id}`)
      .set('Authorization', `Bearer ${teacher.token}`);
    expect(del.status).toBe(204);
    delSpy.mockRestore();
  });
});

