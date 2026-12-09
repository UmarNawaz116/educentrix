/**
 * Global Vitest setup.
 * Loads .env.test, then creates the test DB if it does not exist and
 * runs all migrations so each test suite starts with a clean schema.
 *
 * We truncate tables (not migrate:undo:all) between test files for speed.
 */
import { config } from 'dotenv';
import { resolve } from 'node:path';
import { execSync } from 'node:child_process';
import pg from 'pg';

// Load test-specific environment variables BEFORE anything else
config({ path: resolve(import.meta.dirname, '../.env.test'), override: true });

const TEST_DB_URL = (process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL) as string;
process.env.DATABASE_URL = TEST_DB_URL;

// ── Create the test DB if absent ──────────────────────────────────────────────
const url = new URL(TEST_DB_URL);
const testDbName = url.pathname.slice(1); // e.g. "educentrix_test"
const adminUrl   = new URL(TEST_DB_URL);
adminUrl.pathname = '/postgres';

const adminPool = new pg.Pool({ connectionString: adminUrl.toString() });

try {
  const { rows } = await adminPool.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`, [testDbName],
  );
  if (rows.length === 0) {
    await adminPool.query(`CREATE DATABASE "${testDbName}"`);
    console.log(`[setup] Created test database: ${testDbName}`);
  }
} finally {
  await adminPool.end();
}

// ── Run all pending migrations ────────────────────────────────────────────────
execSync(
  'npx sequelize-cli db:migrate --config src/db/config.cjs --migrations-path migrations --seeders-path seeders',
  {
    cwd: resolve(import.meta.dirname, '..'),
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: 'inherit',
  },
);

