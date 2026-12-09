/**
 * Phase 3 Auth, RBAC, Guards, Rate-Limit, and Startup Config tests.
 * Runs against TEST_DATABASE_URL, truncating all tables between tests.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import express from 'express';
import jwt from 'jsonwebtoken';
import supertest from 'supertest';
import app from '../src/app.js';
import { createAuthRouter } from '../src/modules/auth/auth.router.js';
import { assertTeacherOwnsSection, assertStudentEnrolled, HttpError } from '../src/modules/auth/guards.js';
import { validateEnv } from '../src/config/env.js';
import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
  testPool,
} from './helpers.js';
import type { AuthUser } from '../src/middleware/authenticate.js';

const request = supertest(app);

describe('Phase 3: Login roles & deep-equal 401s', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it.each(['admin', 'teacher', 'student'] as const)(
    'login succeeds for role %s and never leaks passwordHash',
    async (role) => {
      const { id, email } = await createTestUser({
        email: `${role}@test.com`,
        role,
      });

      const res = await request
        .post('/api/v1/auth/login')
        .send({ email, password: 'TestPass123!' });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({
        id,
        name: `Test ${role}`,
        email,
        role,
      });
      expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    },
  );

  it('unknown-email and wrong-password 401 responses are deep-equal (status and body)', async () => {
    const { email } = await createTestUser({ email: 'exists@test.com', role: 'student' });

    const unknownRes = await request
      .post('/api/v1/auth/login')
      .send({ email: 'does-not-exist@test.com', password: 'TestPass123!' });

    const wrongPassRes = await request
      .post('/api/v1/auth/login')
      .send({ email, password: 'WrongPassword999!' });

    expect(unknownRes.status).toBe(401);
    expect(wrongPassRes.status).toBe(401);
    expect(unknownRes.body).toEqual(wrongPassRes.body);
  });
});

describe('Phase 3: GET /api/v1/auth/me', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('returns 200 with DB-loaded user (no passwordHash)', async () => {
    const { id, email, role, token } = await createTestUser({
      email: 'me@test.com',
      role: 'teacher',
    });

    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id,
      email,
      role,
      isActive: true,
    });
    expect(res.body).not.toHaveProperty('passwordHash');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('returns 401 when token is missing', async () => {
    const res = await request.get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials.' } });
  });

  it('returns 401 when token is malformed', async () => {
    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer not.a.valid.jwt');
    expect(res.status).toBe(401);
  });

  it('returns 401 when token is expired', async () => {
    const { id, role } = await createTestUser();
    const expiredToken = jwt.sign(
      { sub: id, role },
      process.env.JWT_SECRET as string,
      { expiresIn: -10 },
    );

    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
  });

  it('returns 401 when token is signed with wrong secret', async () => {
    const { id, role } = await createTestUser();
    const wrongSecretToken = jwt.sign(
      { sub: id, role },
      'wrong_secret_that_is_also_at_least_32_characters_long',
      { expiresIn: '1h' },
    );

    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${wrongSecretToken}`);
    expect(res.status).toBe(401);
  });

  it('returns 401 when user is later deactivated (isActive = false)', async () => {
    const { id, token } = await createTestUser({ isActive: true });

    // Deactivate in DB after token was issued
    await testPool.query(`UPDATE "Users" SET "isActive" = false WHERE id = $1`, [id]);

    const res = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it('uses DB role even if token role claim is tampered/stale', async () => {
    const { id } = await createTestUser({ role: 'student' });
    // Sign a token claiming role='admin' for a user whose DB role is 'student'
    const tamperedToken = jwt.sign(
      { sub: id, role: 'admin' },
      process.env.JWT_SECRET as string,
      { expiresIn: '1h' },
    );

    const meRes = await request
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${tamperedToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.role).toBe('student');

    // Also verify requireRole rejects the tampered admin token on /admin/ping
    const pingRes = await request
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${tamperedToken}`);
    expect(pingRes.status).toBe(403);
  });
});

describe('Phase 3: GET /api/v1/admin/ping', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('returns 200 for admin', async () => {
    const { token } = await createTestUser({ role: 'admin' });
    const res = await request
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('returns 403 for teacher', async () => {
    const { token } = await createTestUser({ role: 'teacher' });
    const res = await request
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('returns 403 for student', async () => {
    const { token } = await createTestUser({ role: 'student' });
    const res = await request
      .get('/api/v1/admin/ping')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ error: { code: 'FORBIDDEN' } });
  });

  it('returns 401 when no token is provided', async () => {
    const res = await request.get('/api/v1/admin/ping');
    expect(res.status).toBe(401);
  });
});

describe('Phase 3: Ownership guards (src/modules/auth/guards.ts)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  function asAuthUser(id: string, role: AuthUser['role']): AuthUser {
    return {
      id,
      name: `User ${role}`,
      email: `${id}@test.com`,
      role,
      regNo: null,
      isActive: true,
    };
  }

  it('assertTeacherOwnsSection: passes for owning teacher', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await expect(
      assertTeacherOwnsSection(asAuthUser(teacher.id, 'teacher'), sectionId),
    ).resolves.toBeUndefined();
  });

  it('assertTeacherOwnsSection: throws 403 for another teacher', async () => {
    const owner = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const other = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, owner.id);

    await expect(
      assertTeacherOwnsSection(asAuthUser(other.id, 'teacher'), sectionId),
    ).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });
  });

  it('assertTeacherOwnsSection: passes for admin', async () => {
    const owner = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const admin = await createTestUser({ email: 'a1@test.com', role: 'admin' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, owner.id);

    await expect(
      assertTeacherOwnsSection(asAuthUser(admin.id, 'admin'), sectionId),
    ).resolves.toBeUndefined();
  });

  it('assertTeacherOwnsSection: throws 404 for nonexistent section', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const missingId = '00000000-0000-4000-8000-000000000000';

    await expect(
      assertTeacherOwnsSection(asAuthUser(teacher.id, 'teacher'), missingId),
    ).rejects.toThrow(HttpError);
    await expect(
      assertTeacherOwnsSection(asAuthUser(teacher.id, 'teacher'), missingId),
    ).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });

  it('assertStudentEnrolled: passes for enrolled student', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);
    await enrollStudent(student.id, sectionId);

    await expect(
      assertStudentEnrolled(asAuthUser(student.id, 'student'), sectionId),
    ).resolves.toBeUndefined();
  });

  it('assertStudentEnrolled: throws 403 for non-enrolled student', async () => {
    const teacher = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's2@test.com', role: 'student' });
    const courseId = await createTestCourse();
    const sectionId = await createTestSection(courseId, teacher.id);

    await expect(
      assertStudentEnrolled(asAuthUser(student.id, 'student'), sectionId),
    ).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });
  });

  it('assertStudentEnrolled: throws 404 for nonexistent section', async () => {
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });
    const missingId = '00000000-0000-4000-8000-000000000000';

    await expect(
      assertStudentEnrolled(asAuthUser(student.id, 'student'), missingId),
    ).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });
});

describe('Phase 3: Login rate limit (10 req/min/IP)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('allows 10 requests and returns 429 on the 11th request', async () => {
    const isolatedApp = express();
    isolatedApp.use(express.json());
    isolatedApp.use('/api/v1/auth', createAuthRouter(10));
    const isolatedRequest = supertest(isolatedApp);

    for (let i = 0; i < 10; i++) {
      const res = await isolatedRequest
        .post('/api/v1/auth/login')
        .send({ email: 'nobody@test.com', password: 'wrong' });
      expect(res.status).toBe(401);
    }

    const res11 = await isolatedRequest
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrong' });
    expect(res11.status).toBe(429);
    expect(res11.body).toMatchObject({ error: { code: 'RATE_LIMITED' } });
  });
});

describe('Phase 3: Startup JWT_SECRET validator', () => {
  it('throws when JWT_SECRET is missing', () => {
    expect(() => validateEnv({})).toThrow(/JWT_SECRET/);
  });

  it('throws when JWT_SECRET is shorter than 32 characters', () => {
    expect(() => validateEnv({ JWT_SECRET: 'short_secret_31_chars_123456789' })).toThrow(/JWT_SECRET/);
  });

  it('passes when JWT_SECRET is at least 32 characters', () => {
    expect(() => validateEnv({ JWT_SECRET: 'a'.repeat(32) })).not.toThrow();
  });
});

