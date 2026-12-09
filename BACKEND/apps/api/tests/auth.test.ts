/**
 * Auth module integration tests.
 * Covers: POST /api/v1/auth/login
 *
 * Rules validated:
 * - Valid credentials → 200 with token + safe user (no passwordHash)
 * - Wrong password   → 401 (same message as unknown email)
 * - Unknown email    → 401
 * - Inactive account → 401
 * - Bad payload      → 400 { error: { code, message } }
 * - Missing fields   → 400
 */
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import { truncateAll, createTestUser, testPool } from './helpers.js';

const request = supertest(app);

describe('POST /api/v1/auth/login', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  afterAll(async () => {
    await testPool.end();
  });

  // ── 200 success ─────────────────────────────────────────────────────────────

  it('returns 200 with token and safe user on valid credentials', async () => {
    const { email } = await createTestUser({ email: 'admin@test.com', role: 'admin' });

    const res = await request
      .post('/api/v1/auth/login')
      .send({ email, password: 'TestPass123!' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      token: expect.any(String),
      user: {
        email,
        role:  'admin',
        id:    expect.any(String),
        name:  expect.any(String),
      },
    });
    // passwordHash must NEVER appear in any response
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect(JSON.stringify(res.body)).not.toContain('$2b$');
    expect(JSON.stringify(res.body)).not.toContain('$2a$');
  });

  it('token payload contains sub (UUID) and correct role', async () => {
    const { id, email } = await createTestUser({ role: 'teacher' });

    const res = await request
      .post('/api/v1/auth/login')
      .send({ email, password: 'TestPass123!' });

    expect(res.status).toBe(200);
    const [, payloadB64] = (res.body.token as string).split('.');
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString());
    expect(payload.sub).toBe(id);
    expect(payload.role).toBe('teacher');
  });

  // ── 401 failures — all MUST return the same body ─────────────────────────────

  const GENERIC_401 = { error: { code: 'UNAUTHORIZED', message: 'Invalid credentials.' } };

  it('returns 401 for wrong password', async () => {
    const { email } = await createTestUser();
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email, password: 'WrongPass!' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(GENERIC_401);
  });

  it('returns 401 for unknown email', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@test.com', password: 'TestPass123!' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(GENERIC_401);
  });

  it('returns 401 for inactive account (same body as wrong password)', async () => {
    const { email } = await createTestUser({ isActive: false });
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email, password: 'TestPass123!' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(GENERIC_401);
  });

  // ── 400 validation ───────────────────────────────────────────────────────────

  it('returns 400 for invalid email format', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: 'not-an-email', password: 'TestPass123!' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('returns 400 when email is missing', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ password: 'TestPass123!' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('returns 400 when password is missing', async () => {
    const res = await request
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com' });

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });

  it('returns 400 for empty body', async () => {
    const res = await request.post('/api/v1/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ error: { code: 'VALIDATION_ERROR' } });
  });
});

// ── Health endpoints still work ───────────────────────────────────────────────

describe('GET /api/health', () => {
  it('returns 200 { ok: true }', async () => {
    const res = await request.get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

