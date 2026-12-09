
/**
 * Phase 6 Stage 2 — Scheduler API Integration Tests
 *
 * Tests:
 * - Authentication and teacher authorization
 * - Teacher section ownership
 * - Recommendation generation
 * - Individual completion records
 * - Date selection
 * - Duplicate selection prevention
 * - Recommendation history
 * - Invalid date handling
 *
 * Uses the real PostgreSQL test database.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import supertest from 'supertest';

import app from '../src/app.js';

import {
  truncateAll,
  createTestUser,
  createTestCourse,
  createTestSection,
  enrollStudent,
  testPool,
} from './helpers.js';

const request = supertest(app);

const recommendationUrl = (sectionId: string) =>
  `/api/v1/sections/${sectionId}/scheduler/recommendations`;

const chooseUrl = (sectionId: string, logId: string) =>
  `/api/v1/sections/${sectionId}/scheduler/${logId}/choose`;

const historyUrl = (sectionId: string) =>
  `/api/v1/sections/${sectionId}/scheduler/history`;

function dateOnlyFromNow(days: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

function isoFromDateOnly(date: string): string {
  const [year, month, day] = date.split('-').map(Number);

  return new Date(
    Date.UTC(year, month - 1, day, 12),
  ).toISOString();
}

async function createTeacherSection() {
  const teacher = await createTestUser({
    email: 'scheduler_teacher@test.com',
    role: 'teacher',
  });

  const student = await createTestUser({
    email: 'scheduler_student@test.com',
    role: 'student',
  });

  const courseId = await createTestCourse();
  const sectionId = await createTestSection(
    courseId,
    teacher.id,
  );

  await enrollStudent(student.id, sectionId);

  return {
    teacher,
    student,
    sectionId,
  };
}

async function createAssessment(
  sectionId: string,
  token: string,
  type: 'assignment' | 'quiz' | 'lab' | 'reading',
  dueDate: string,
) {
  const response = await request
    .post(`/api/v1/sections/${sectionId}/assessments`)
    .set('Authorization', `Bearer ${token}`)
    .send({
      type,
      title: `Scheduler ${type}`,
      dueDate: isoFromDateOnly(dueDate),
      maxMarks: 100,
    });

  expect(response.status).toBe(201);

  return response.body.id as string;
}

describe('Phase 6 Stage 2: Scheduler API', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  // --------------------------------------------------
  // 1. Authentication and authorization
  // --------------------------------------------------

  it('enforces authentication, teacher role and section ownership', async () => {
    const { teacher, student, sectionId } =
      await createTeacherSection();

    const otherTeacher = await createTestUser({
      email: 'other_scheduler_teacher@test.com',
      role: 'teacher',
    });

    const payload = {
      assessmentType: 'assignment',
      startDate: dateOnlyFromNow(5),
    };

    // Unauthenticated request.
    const unauthenticated = await request
      .post(recommendationUrl(sectionId))
      .send(payload);

    expect(unauthenticated.status).toBe(401);

    // Student cannot access scheduler.
    const studentRequest = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${student.token}`)
      .send(payload);

    expect(studentRequest.status).toBe(403);

    // Another teacher cannot access this section.
    const unauthorizedTeacher = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${otherTeacher.token}`)
      .send(payload);

    expect(unauthorizedTeacher.status).toBe(404);

    // Owning teacher can generate recommendations.
    const authorizedTeacher = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send(payload);

    expect(authorizedTeacher.status).toBe(201);
    expect(authorizedTeacher.body.success).toBe(true);
  });

  // --------------------------------------------------
  // 2. Recommendation generation
  // --------------------------------------------------

  it('generates and persists P75-based recommendations', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const startDate = dateOnlyFromNow(5);

    const response = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate,
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    const data = response.body.data;

    expect(data.logId).toBeDefined();
    expect(data.sectionId).toBe(sectionId);
    expect(data.assessmentType).toBe('assignment');
    expect(data.startDate).toBe(startDate);
    expect(data.windowDays).toBe(14);
    expect(data.studentCount).toBe(1);

    expect(data.recommendations).toHaveLength(3);

    for (const recommendation of data.recommendations) {
      expect(recommendation.date).toBeDefined();
      expect(
        ['best', 'moderate', 'avoid', 'unavailable'],
      ).toContain(recommendation.recommendation);
    }

    // Confirm history was actually persisted.
    const history = await request
      .get(historyUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(history.status).toBe(200);
    expect(history.body.data.total).toBe(1);
    expect(history.body.data.history[0].logId).toBe(data.logId);
  });

  // --------------------------------------------------
  // 3. Individual completion records
  // --------------------------------------------------

  it('retrieves existing submission and attended quiz records', async () => {
    const { teacher, student, sectionId } =
      await createTeacherSection();

    const startDate = dateOnlyFromNow(5);

    const assignmentId = await createAssessment(
      sectionId,
      teacher.token,
      'assignment',
      dateOnlyFromNow(10),
    );

    const quizId = await createAssessment(
      sectionId,
      teacher.token,
      'quiz',
      dateOnlyFromNow(11),
    );

    // Insert an existing submission.
    await testPool.query(
      `INSERT INTO "Submissions"
        ("assessmentId", "studentId", "fileUrl", "filePublicId",
         "submittedAt", "isLate", "createdAt", "updatedAt")
       VALUES ($1, $2, 'memory://test', 'test-file',
               NOW(), false, NOW(), NOW())`,
      [assignmentId, student.id],
    );

    // Insert an attended quiz record.
    await testPool.query(
      `INSERT INTO "QuizRecords"
        ("assessmentId", "studentId", attended, score,
         "createdAt", "updatedAt")
       VALUES ($1, $2, true, 90, NOW(), NOW())`,
      [quizId, student.id],
    );

    const response = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'quiz',
        startDate,
      });

    expect(response.status).toBe(201);

    expect(response.body.data.assessmentCount).toBe(2);
    expect(response.body.data.completedSubmissionRecords).toBe(1);
    expect(response.body.data.attendedQuizRecords).toBe(1);
  });

  // --------------------------------------------------
  // 4. Date selection
  // --------------------------------------------------

  it('allows selection of a recommended date and rejects duplicate selection', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const generated = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: dateOnlyFromNow(5),
      });

    expect(generated.status).toBe(201);

    const {
      logId,
      recommendations,
    } = generated.body.data;

    const selected = recommendations.find(
      (item: {
        p75Workload: number | null;
        recommendation: string;
      }) =>
        item.p75Workload !== null &&
        item.recommendation !== 'unavailable',
    );

    expect(selected).toBeDefined();

    // First selection should succeed.
    const firstSelection = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: selected.date,
      });

    expect(firstSelection.status).toBe(200);
    expect(firstSelection.body.success).toBe(true);
    expect(firstSelection.body.data.chosenDate).toBe(selected.date);

    // Second selection must fail.
    const duplicateSelection = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: selected.date,
      });

    expect(duplicateSelection.status).toBe(409);
  });

  // --------------------------------------------------
  // 5. Invalid date selection
  // --------------------------------------------------

  it('rejects invalid and non-recommended dates', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const generated = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'quiz',
        startDate: dateOnlyFromNow(5),
      });

    expect(generated.status).toBe(201);

    const { logId } = generated.body.data;

    // Invalid calendar date.
    const invalidDate = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: '2026-02-30',
      });

    expect(invalidDate.status).toBe(400);

    // Valid date, but not among recommendations.
    const unlistedDate = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: dateOnlyFromNow(100),
      });

    expect(unlistedDate.status).toBe(400);
  });

  // --------------------------------------------------
  // 6. Scheduler history
  // --------------------------------------------------

  it('returns recommendation history in descending creation order', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const first = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: dateOnlyFromNow(5),
      });

    const second = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'quiz',
        startDate: dateOnlyFromNow(6),
      });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const history = await request
      .get(historyUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(history.status).toBe(200);
    expect(history.body.data.total).toBe(2);

    expect(history.body.data.history[0].logId)
      .toBe(second.body.data.logId);

    expect(history.body.data.history[1].logId)
      .toBe(first.body.data.logId);
  });

  // --------------------------------------------------
  // 7. Cross-teacher history and selection isolation
  // --------------------------------------------------

  it('prevents another teacher from viewing or selecting recommendations', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const otherTeacher = await createTestUser({
      email: 'isolated_teacher@test.com',
      role: 'teacher',
    });

    const generated = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: dateOnlyFromNow(5),
      });

    expect(generated.status).toBe(201);

    const logId = generated.body.data.logId;

    const history = await request
      .get(historyUrl(sectionId))
      .set('Authorization', `Bearer ${otherTeacher.token}`);

    expect(history.status).toBe(404);

    const selection = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${otherTeacher.token}`)
      .send({
        chosenDate: generated.body.data.recommendations[0].date,
      });

    expect(selection.status).toBe(404);
  });

  // --------------------------------------------------
  // 8. Request validation
  // --------------------------------------------------

  it('rejects invalid assessment types and planning windows', async () => {
    const { teacher, sectionId } =
      await createTeacherSection();

    const invalidType = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'invalid',
        startDate: dateOnlyFromNow(5),
      });

    expect(invalidType.status).toBe(400);

    const invalidWindow = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: dateOnlyFromNow(5),
        windowDays: 15,
      });

    expect(invalidWindow.status).toBe(400);

    const invalidDate = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: '2026-02-30',
      });

    expect(invalidDate.status).toBe(400);
  });
});

describe('Phase 8 Stage 4: Overload API Integration', () => {
  beforeEach(async () => {
    await truncateAll();
  });

  it('returns overload warnings and safer alternatives', async () => {
    const { teacher, sectionId } = await createTeacherSection();
    const startDate = dateOnlyFromNow(5);

    await createAssessment(
      sectionId,
      teacher.token,
      'assignment',
      startDate,
    );

    const response = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate,
      });

    expect(response.status).toBe(201);

    const data = response.body.data;

    expect(data.overloadedDates.length).toBeGreaterThan(0);

    const overloaded = data.overloadedDates.find(
      (item: { date: string }) => item.date === startDate,
    );

    expect(overloaded).toBeDefined();
    expect(overloaded.p75Workload).toBeGreaterThanOrEqual(10);
    expect(overloaded.overloadWarning).toContain('Overload warning');
    expect(overloaded.alternativeDates).toHaveLength(3);

    // Validate alternative dates without making additional API requests.
    for (const date of overloaded.alternativeDates) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(date).not.toBe(startDate);
    }
  });

  it('persists overload warning when teacher selects an overloaded recommendation', async () => {
    const { teacher, sectionId } = await createTeacherSection();
    const startDate = dateOnlyFromNow(5);

    // Every candidate date receives an existing assignment.
    // Proposed assignment adds another five workload points.
    for (let day = 0; day < 14; day += 1) {
      await createAssessment(
        sectionId,
        teacher.token,
        'assignment',
        dateOnlyFromNow(5 + day),
      );
    }

    const generated = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate,
      });

    expect(generated.status).toBe(201);

    const { logId, recommendations } = generated.body.data;

    const selected = recommendations[0];

    expect(selected.isOverloaded).toBe(true);

    const selection = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: selected.date,
      });

    expect(selection.status).toBe(200);
    expect(selection.body.data.isOverloaded).toBe(true);
    expect(selection.body.data.overloadWarned).toBe(true);

    const history = await request
      .get(historyUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(history.status).toBe(200);
    expect(history.body.data.history[0].overloadWarned).toBe(true);
  });

  it('records a safe selection without an overload warning', async () => {
    const { teacher, sectionId } = await createTeacherSection();

    const generated = await request
      .post(recommendationUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        assessmentType: 'assignment',
        startDate: dateOnlyFromNow(5),
      });

    expect(generated.status).toBe(201);

    const { logId, recommendations } = generated.body.data;
    const selected = recommendations[0];

    expect(selected.isOverloaded).toBe(false);

    const selection = await request
      .post(chooseUrl(sectionId, logId))
      .set('Authorization', `Bearer ${teacher.token}`)
      .send({
        chosenDate: selected.date,
      });

    expect(selection.status).toBe(200);
    expect(selection.body.data.isOverloaded).toBe(false);
    expect(selection.body.data.overloadWarned).toBe(false);

    const history = await request
      .get(historyUrl(sectionId))
      .set('Authorization', `Bearer ${teacher.token}`);

    expect(history.body.data.history[0].overloadWarned).toBe(false);
  });
});
