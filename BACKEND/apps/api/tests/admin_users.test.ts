/**
 * Phase 4 Admin Users & RBAC integration tests.
 * Runs against TEST_DATABASE_URL, truncating all tables between tests.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import { truncateAll, createTestUser, testPool } from './helpers.js';

const request = supertest(app);

describe('Phase 4: Admin RBAC (403 for teacher and student on every admin route)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  const dummyId = '00000000-0000-4000-8000-000000000000';
  const adminEndpoints: Array<{ method: 'get' | 'post' | 'patch' | 'delete'; path: string }> = [
    { method: 'get', path: '/api/v1/admin/users' },
    { method: 'post', path: '/api/v1/admin/users' },
    { method: 'get', path: `/api/v1/admin/users/${dummyId}` },
    { method: 'patch', path: `/api/v1/admin/users/${dummyId}` },
    { method: 'post', path: `/api/v1/admin/users/${dummyId}/reset-password` },
    { method: 'post', path: '/api/v1/admin/users/import' },
    { method: 'get', path: '/api/v1/admin/courses' },
    { method: 'post', path: '/api/v1/admin/courses' },
    { method: 'patch', path: `/api/v1/admin/courses/${dummyId}` },
    { method: 'delete', path: `/api/v1/admin/courses/${dummyId}` },
    { method: 'get', path: '/api/v1/admin/sections' },
    { method: 'post', path: '/api/v1/admin/sections' },
    { method: 'patch', path: `/api/v1/admin/sections/${dummyId}` },
    { method: 'delete', path: `/api/v1/admin/sections/${dummyId}` },
    { method: 'get', path: `/api/v1/admin/sections/${dummyId}/enrollments` },
    { method: 'post', path: `/api/v1/admin/sections/${dummyId}/enrollments` },
    { method: 'post', path: `/api/v1/admin/sections/${dummyId}/enrollments/import` },
    { method: 'delete', path: `/api/v1/admin/sections/${dummyId}/enrollments/${dummyId}` },
    { method: 'get', path: `/api/v1/admin/sections/${dummyId}/timetable` },
    { method: 'post', path: `/api/v1/admin/sections/${dummyId}/timetable` },
    { method: 'patch', path: `/api/v1/admin/timetable/${dummyId}` },
    { method: 'delete', path: `/api/v1/admin/timetable/${dummyId}` },
  ];

  it.each(['teacher', 'student'] as const)(
    'returns 403 for %s on every admin route',
    async (role) => {
      const { token } = await createTestUser({ email: `${role}@test.com`, role });
      for (const ep of adminEndpoints) {
        const res = await request[ep.method](ep.path)
          .set('Authorization', `Bearer ${token}`)
          .send({});
        expect(res.status, `${ep.method.toUpperCase()} ${ep.path}`).toBe(403);
      }
    },
  );
});

describe('Phase 4: Admin Users CRUD, password generation, and protections', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('creates a student with generated password, GamificationProfile, UserPreferences, and trims/lowercases email', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });

    const res = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        name: 'Student One',
        email: '  Student.One@Test.COM  ',
        role: 'student',
        regNo: '2026-CS-001',
      });

    expect(res.status).toBe(201);
    expect(res.body.generatedPassword).toEqual(expect.any(String));
    expect(res.body.user.email).toBe('student.one@test.com');
    expect(res.body.user.regNo).toBe('2026-CS-001');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');

    // Stored hash is bcrypt, not plain text
    const dbUser = await testPool.query<{ passwordHash: string }>(
      `SELECT "passwordHash" FROM "Users" WHERE id = $1`,
      [res.body.user.id],
    );
    expect(dbUser.rows[0].passwordHash).not.toBe(res.body.generatedPassword);
    expect(dbUser.rows[0].passwordHash.startsWith('$2')).toBe(true);

    // GamificationProfile & UserPreferences created in same transaction
    const gp = await testPool.query(`SELECT 1 FROM "GamificationProfiles" WHERE "userId" = $1`, [
      res.body.user.id,
    ]);
    const up = await testPool.query(`SELECT 1 FROM "UserPreferences" WHERE "userId" = $1`, [
      res.body.user.id,
    ]);
    expect(gp.rowCount).toBe(1);
    expect(up.rowCount).toBe(1);

    // Generated password works for login
    const loginRes = await request.post('/api/v1/auth/login').send({
      email: 'student.one@test.com',
      password: res.body.generatedPassword,
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toEqual(expect.any(String));
  });

  it('enforces regNo required for students and forbidden for non-students', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });

    const missingReg = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'No Reg', email: 'noreg@test.com', role: 'student' });
    expect(missingReg.status).toBe(400);

    const forbiddenReg = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Teacher Reg', email: 'treg@test.com', role: 'teacher', regNo: 'T-001' });
    expect(forbiddenReg.status).toBe(400);
  });

  it('rejects duplicate email with 409', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });

    const res = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Dup', email: 'ADMIN@test.com', role: 'teacher' });
    expect(res.status).toBe(409);
  });

  it('lists users paginated, filterable by role, isActive, and search, without passwordHash', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    await createTestUser({ email: 't1@test.com', role: 'teacher' });
    await createTestUser({ email: 's1@test.com', role: 'student', isActive: false });

    const res = await request
      .get('/api/v1/admin/users?role=student&isActive=false&search=s1')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].email).toBe('s1@test.com');
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('blocks self-deactivation, self-role-change, and deactivating/demoting the last active admin', async () => {
    const admin1 = await createTestUser({ email: 'admin1@test.com', role: 'admin' });

    // Self-deactivation blocked
    const selfDeact = await request
      .patch(`/api/v1/admin/users/${admin1.id}`)
      .set('Authorization', `Bearer ${admin1.token}`)
      .send({ isActive: false });
    expect(selfDeact.status).toBe(409);

    // Self-demotion blocked
    const selfDemote = await request
      .patch(`/api/v1/admin/users/${admin1.id}`)
      .set('Authorization', `Bearer ${admin1.token}`)
      .send({ role: 'teacher' });
    expect(selfDemote.status).toBe(409);

    // Create a second admin; admin1 can deactivate admin2, leaving admin1 as last active admin
    const admin2 = await createTestUser({ email: 'admin2@test.com', role: 'admin' });
    const deact2 = await request
      .patch(`/api/v1/admin/users/${admin2.id}`)
      .set('Authorization', `Bearer ${admin1.token}`)
      .send({ isActive: false });
    expect(deact2.status).toBe(200);
    expect(deact2.body.isActive).toBe(false);
  });

  it('enforces last-active-admin protection even via service layer', async () => {
    const { updateUser } = await import('../src/modules/admin/users.service.js');
    const onlyAdmin = await createTestUser({ email: 'only@test.com', role: 'admin' });
    const helperActorId = '00000000-0000-4000-8000-000000000001';

    await expect(updateUser(helperActorId, onlyAdmin.id, { isActive: false })).rejects.toMatchObject({
      status: 409,
    });
    await expect(updateUser(helperActorId, onlyAdmin.id, { role: 'teacher' })).rejects.toMatchObject({
      status: 409,
    });
  });

  it('reset-password generates a working password and never leaks passwordHash', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const student = await createTestUser({ email: 'stu@test.com', role: 'student' });

    const resetRes = await request
      .post(`/api/v1/admin/users/${student.id}/reset-password`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({});

    expect(resetRes.status).toBe(200);
    expect(resetRes.body.generatedPassword).toEqual(expect.any(String));
    expect(JSON.stringify(resetRes.body)).not.toContain('passwordHash');

    const loginRes = await request.post('/api/v1/auth/login').send({
      email: 'stu@test.com',
      password: resetRes.body.generatedPassword,
    });
    expect(loginRes.status).toBe(200);
  });

  it('CSV import: all-or-nothing on invalid rows, supports dryRun=true, and inserts all on valid CSV', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    await createTestUser({ email: 'existing@test.com', role: 'teacher' });

    const badCsv = [
      'name,email,regNo',
      'Alice,bad-email,REG-1',
      'Bob,bob@test.com,',
      'Carol,bob@test.com,REG-2',
      'Dave,existing@test.com,REG-3',
    ].join('\n');

    const failRes = await request
      .post('/api/v1/admin/users/import')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ csv: badCsv });

    expect(failRes.status).toBe(400);
    expect(failRes.body.error.code).toBe('CSV_VALIDATION_ERROR');
    expect(Array.isArray(failRes.body.error.details)).toBe(true);
    expect(failRes.body.error.details.length).toBeGreaterThanOrEqual(4);

    // Confirm nothing was inserted
    const countAfterFail = await testPool.query(`SELECT count(*)::int AS cnt FROM "Users" WHERE role = 'student'`);
    expect(countAfterFail.rows[0].cnt).toBe(0);

    const goodCsv = [
      'name,email,regNo',
      'Alice,alice@test.com,REG-101',
      'Bob,bob@test.com,REG-102',
    ].join('\n');

    // dryRun=true inserts nothing
    const dryRes = await request
      .post('/api/v1/admin/users/import?dryRun=true')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ csv: goodCsv });
    expect(dryRes.status).toBe(200);
    expect(dryRes.body).toEqual({ dryRun: true, validCount: 2, createdCount: 0, users: [] });

    const countAfterDry = await testPool.query(`SELECT count(*)::int AS cnt FROM "Users" WHERE role = 'student'`);
    expect(countAfterDry.rows[0].cnt).toBe(0);

    // Real import inserts both + profiles + generated passwords work
    const okRes = await request
      .post('/api/v1/admin/users/import')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ csv: goodCsv });
    expect(okRes.status).toBe(201);
    expect(okRes.body.createdCount).toBe(2);
    expect(okRes.body.users).toHaveLength(2);
    expect(JSON.stringify(okRes.body)).not.toContain('passwordHash');

    const loginAlice = await request.post('/api/v1/auth/login').send({
      email: 'alice@test.com',
      password: okRes.body.users[0].generatedPassword,
    });
    expect(loginAlice.status).toBe(200);
  });
});

