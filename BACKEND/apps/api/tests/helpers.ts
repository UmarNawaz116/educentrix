import pg from 'pg';
import bcrypt from 'bcrypt';
import { signToken } from '../src/modules/auth/auth.service.js';

export const testPool = new pg.Pool({
  connectionString: process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL,
});

/**
 * Truncate all application tables in dependency order.
 * Call this in a beforeEach / afterEach inside test files.
 */
export async function truncateAll(): Promise<void> {
  await testPool.query(`
    TRUNCATE TABLE
      "SchedulerLogs", "RiskSnapshots", "Notifications", "UserPreferences",
      "UserBadges", "Badges", "XpTransactions", "GamificationProfiles",
      "PlannerBlocks", "HabitLogs", "Habits", "ParticipationScores",
      "QuizRecords", "Submissions", "Materials", "Assessments",
      "TimetableSlots", "Enrollments", "Sections", "CampusEvents",
      "Courses", "Users"
    RESTART IDENTITY CASCADE
  `);
}

type Role = 'admin' | 'teacher' | 'student';

/**
 * Insert a user directly into the test DB and return their id + a valid JWT.
 */
export async function createTestUser(
  overrides: { email?: string; role?: Role; isActive?: boolean } = {},
): Promise<{ id: string; email: string; role: Role; token: string }> {
  const email    = overrides.email    ?? `user_${Date.now()}@test.com`;
  const role     = overrides.role     ?? 'student';
  const isActive = overrides.isActive ?? true;
  const hash     = await bcrypt.hash('TestPass123!', 4); // low rounds for speed

  const { rows } = await testPool.query<{ id: string }>(
    `INSERT INTO "Users" (name, email, "passwordHash", role, "isActive", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
     RETURNING id`,
    [`Test ${role}`, email, hash, role, isActive],
  );

  const id    = rows[0].id;
  const token = signToken({ sub: id, role });
  return { id, email, role, token };
}

export async function createTestCourse(
  code = `CS${Date.now().toString().slice(-5)}`,
  title = 'Test Course',
): Promise<string> {
  const { rows } = await testPool.query<{ id: string }>(
    `INSERT INTO "Courses" (code, title, "createdAt", "updatedAt")
     VALUES ($1, $2, NOW(), NOW())
     RETURNING id`,
    [code, title],
  );
  return rows[0].id;
}

export async function createTestSection(
  courseId: string,
  teacherId: string,
  name = 'A',
  semester = 'Fall-2026',
): Promise<string> {
  const { rows } = await testPool.query<{ id: string }>(
    `INSERT INTO "Sections" ("courseId", "teacherId", name, semester, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, NOW(), NOW())
     RETURNING id`,
    [courseId, teacherId, name, semester],
  );
  return rows[0].id;
}

export async function enrollStudent(studentId: string, sectionId: string): Promise<void> {
  await testPool.query(
    `INSERT INTO "Enrollments" ("studentId", "sectionId", "createdAt", "updatedAt")
     VALUES ($1, $2, NOW(), NOW())`,
    [studentId, sectionId],
  );
}
