/**
 * Phase 4 Admin Courses, Sections, Enrollments, and Timetable tests.
 * Runs against TEST_DATABASE_URL, truncating all tables between tests.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';
import app from '../src/app.js';
import { truncateAll, createTestUser, testPool } from './helpers.js';

const request = supertest(app);

describe('Phase 4: Courses & Sections CRUD and delete restrictions', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('courses CRUD + duplicate code 409 + cannot delete course with sections (409)', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 'teacher@test.com', role: 'teacher' });

    const c1 = await request
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'CS101', title: 'Intro to CS' });
    expect(c1.status).toBe(201);

    const dup = await request
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'CS101', title: 'Duplicate' });
    expect(dup.status).toBe(409);

    const sec = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: c1.body.id, teacherId: teacher.id, name: 'A', semester: 'Fall-2026' });
    expect(sec.status).toBe(201);

    const delBlocked = await request
      .delete(`/api/v1/admin/courses/${c1.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delBlocked.status).toBe(409);

    // Delete section first, then course succeeds
    const delSec = await request
      .delete(`/api/v1/admin/sections/${sec.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delSec.status).toBe(204);

    const delCourse = await request
      .delete(`/api/v1/admin/courses/${c1.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delCourse.status).toBe(204);
  });

  it('sections require teacher role, allow reassigning teacher, and block delete with enrollments/assessments (409)', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher1 = await createTestUser({ email: 't1@test.com', role: 'teacher' });
    const teacher2 = await createTestUser({ email: 't2@test.com', role: 'teacher' });
    const student = await createTestUser({ email: 's1@test.com', role: 'student' });

    const course = await request
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'CS201', title: 'Data Structures' });

    // Non-teacher rejected
    const badSec = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: course.body.id, teacherId: student.id, name: 'A', semester: 'Fall-2026' });
    expect(badSec.status).toBe(400);

    const sec = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: course.body.id, teacherId: teacher1.id, name: 'A', semester: 'Fall-2026' });
    expect(sec.status).toBe(201);

    // Reassign teacher
    const reassign = await request
      .patch(`/api/v1/admin/sections/${sec.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ teacherId: teacher2.id });
    expect(reassign.status).toBe(200);
    expect(reassign.body.teacherId).toBe(teacher2.id);

    // Enroll student -> section delete blocked (409)
    await request
      .post(`/api/v1/admin/sections/${sec.body.id}/enrollments`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ studentId: student.id });

    const delWithEnroll = await request
      .delete(`/api/v1/admin/sections/${sec.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delWithEnroll.status).toBe(409);

    // Remove enrollment, insert assessment -> section delete still blocked (409)
    await request
      .delete(`/api/v1/admin/sections/${sec.body.id}/enrollments/${student.id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    await testPool.query(
      `INSERT INTO "Assessments" ("sectionId", "createdBy", type, title, "dueDate", "maxMarks", "createdAt", "updatedAt")
       VALUES ($1, $2, 'assignment', 'HW1', NOW() + interval '7 days', 100, NOW(), NOW())`,
      [sec.body.id, teacher2.id],
    );

    const delWithAssess = await request
      .delete(`/api/v1/admin/sections/${sec.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delWithAssess.status).toBe(409);
  });
});

describe('Phase 4: Enrollments, roster, submission block, and regNo CSV import', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('enrolls students, returns roster without passwordHash, blocks unenroll with submissions (409), and imports regNo CSV', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });

    const s1 = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Stu1', email: 'stu1@test.com', role: 'student', regNo: 'REG-1' });
    const s2 = await request
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ name: 'Stu2', email: 'stu2@test.com', role: 'student', regNo: 'REG-2' });

    const course = await request
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'CS301', title: 'Algorithms' });
    const sec = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: course.body.id, teacherId: teacher.id, name: 'A', semester: 'Fall-2026' });

    // Single enroll + duplicate 409
    const e1 = await request
      .post(`/api/v1/admin/sections/${sec.body.id}/enrollments`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ studentId: s1.body.user.id });
    expect(e1.status).toBe(201);

    const dupEnroll = await request
      .post(`/api/v1/admin/sections/${sec.body.id}/enrollments`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ studentId: s1.body.user.id });
    expect(dupEnroll.status).toBe(409);

    // CSV import with bad regNo inserts nothing
    const badCsv = await request
      .post(`/api/v1/admin/sections/${sec.body.id}/enrollments/import`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ csv: 'regNo\nREG-2\nNO-SUCH-REG' });
    expect(badCsv.status).toBe(400);

    // Valid CSV import enrolls REG-2
    const goodCsv = await request
      .post(`/api/v1/admin/sections/${sec.body.id}/enrollments/import`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ csv: 'regNo\nREG-2' });
    expect(goodCsv.status).toBe(201);
    expect(goodCsv.body.enrolledCount).toBe(1);

    // Roster lists both without passwordHash
    const roster = await request
      .get(`/api/v1/admin/sections/${sec.body.id}/enrollments`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(roster.status).toBe(200);
    expect(roster.body).toHaveLength(2);
    expect(JSON.stringify(roster.body)).not.toContain('passwordHash');

    // Create assessment + submission for s1 -> unenroll s1 returns 409
    const assess = await testPool.query<{ id: string }>(
      `INSERT INTO "Assessments" ("sectionId", "createdBy", type, title, "dueDate", "maxMarks", "createdAt", "updatedAt")
       VALUES ($1, $2, 'assignment', 'HW1', NOW() + interval '7 days', 100, NOW(), NOW())
       RETURNING id`,
      [sec.body.id, teacher.id],
    );
    await testPool.query(
      `INSERT INTO "Submissions" ("assessmentId", "studentId", "fileUrl", "filePublicId", "submittedAt", "isLate", "createdAt", "updatedAt")
       VALUES ($1, $2, 'https://example.com/a.pdf', 'a', NOW(), false, NOW(), NOW())`,
      [assess.rows[0].id, s1.body.user.id],
    );

    const delBlocked = await request
      .delete(`/api/v1/admin/sections/${sec.body.id}/enrollments/${s1.body.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delBlocked.status).toBe(409);

    // s2 has no submissions -> unenroll succeeds
    const delOk = await request
      .delete(`/api/v1/admin/sections/${sec.body.id}/enrollments/${s2.body.user.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delOk.status).toBe(204);
  });
});

describe('Phase 4: Timetable slots CRUD & room/day overlap check (409)', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('rejects overlapping slots in same room & day with 409, allows non-overlapping or different room', async () => {
    const admin = await createTestUser({ email: 'admin@test.com', role: 'admin' });
    const teacher = await createTestUser({ email: 't@test.com', role: 'teacher' });

    const course = await request
      .post('/api/v1/admin/courses')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'CS401', title: 'OS' });
    const sec1 = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: course.body.id, teacherId: teacher.id, name: 'A', semester: 'Fall-2026' });
    const sec2 = await request
      .post('/api/v1/admin/sections')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ courseId: course.body.id, teacherId: teacher.id, name: 'B', semester: 'Fall-2026' });

    const slot1 = await request
      .post(`/api/v1/admin/sections/${sec1.body.id}/timetable`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ dayOfWeek: 1, startTime: '09:00', endTime: '10:30', room: 'R-101' });
    expect(slot1.status).toBe(201);

    // Overlapping in same room and day -> 409
    const overlap = await request
      .post(`/api/v1/admin/sections/${sec2.body.id}/timetable`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ dayOfWeek: 1, startTime: '10:00', endTime: '11:00', room: 'R-101' });
    expect(overlap.status).toBe(409);

    // Adjacent (10:30-11:30) -> allowed
    const adjacent = await request
      .post(`/api/v1/admin/sections/${sec2.body.id}/timetable`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ dayOfWeek: 1, startTime: '10:30', endTime: '11:30', room: 'R-101' });
    expect(adjacent.status).toBe(201);

    // Different room at same time -> allowed
    const diffRoom = await request
      .post(`/api/v1/admin/sections/${sec2.body.id}/timetable`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ dayOfWeek: 1, startTime: '09:00', endTime: '10:30', room: 'R-102' });
    expect(diffRoom.status).toBe(201);

    // Invalid startTime >= endTime -> 400
    const badTime = await request
      .post(`/api/v1/admin/sections/${sec1.body.id}/timetable`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ dayOfWeek: 2, startTime: '11:00', endTime: '10:00', room: 'R-101' });
    expect(badTime.status).toBe(400);
  });
});

