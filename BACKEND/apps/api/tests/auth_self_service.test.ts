/**
 * Phase 4 Self-service account endpoints:
 *   PATCH /api/v1/auth/me
 *   POST  /api/v1/auth/change-password
 */
import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import { truncateAll, createTestUser } from './helpers.js';

const request = supertest(app);

describe('Phase 4: Self-service PATCH /api/v1/auth/me', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('updates name only and never exposes passwordHash', async () => {
    const { token } = await createTestUser({ email: 'me@test.com', role: 'student' });

    const res = await request
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Name');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('rejects attempts to change email, role, or regNo', async () => {
    const { token } = await createTestUser({ email: 'me@test.com', role: 'student' });

    for (const payload of [
      { name: 'Ok', email: 'hacked@test.com' },
      { name: 'Ok', role: 'admin' },
      { name: 'Ok', regNo: 'HACK-1' },
    ]) {
      const res = await request
        .patch('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);
      expect(res.status).toBe(400);
    }
  });
});

describe('Phase 4: Self-service POST /api/v1/auth/change-password', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('fails when currentPassword is wrong', async () => {
    const { token } = await createTestUser({ email: 'cp@test.com', role: 'teacher' });

    const res = await request
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongPassword!', newPassword: 'NewPassword123!' });

    expect(res.status).toBe(401);
  });

  it('fails when newPassword matches currentPassword', async () => {
    const { token } = await createTestUser({ email: 'cp@test.com', role: 'teacher' });

    const res = await request
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'TestPass123!', newPassword: 'TestPass123!' });

    expect(res.status).toBe(400);
  });

  it('changes password and invalidates old password on login', async () => {
    const { email, token } = await createTestUser({ email: 'cp@test.com', role: 'teacher' });

    const res = await request
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'TestPass123!', newPassword: 'BrandNewPassword123!' });

    expect(res.status).toBe(200);

    // Old password no longer works
    const oldLogin = await request.post('/api/v1/auth/login').send({
      email,
      password: 'TestPass123!',
    });
    expect(oldLogin.status).toBe(401);

    // New password works
    const newLogin = await request.post('/api/v1/auth/login').send({
      email,
      password: 'BrandNewPassword123!',
    });
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toEqual(expect.any(String));
  });
});

