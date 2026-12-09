# EduCentrix.online — Project Rules

## Repository Structure
- Monorepo with npm workspaces: `apps/api` (Node, Express, TypeScript ESM, PostgreSQL, Sequelize), `apps/web` (React + Vite), and `packages/shared` (Zod schemas, shared types, enums).
- Shared request/response contracts and enums live in `packages/shared`. Do not duplicate domain types across `apps/api` and `apps/web`, and do not put Sequelize models in `packages/shared`.

## Database & Sequelize Rules (`apps/api`)
- **Migrations only**: Never use `sequelize.sync()`. All schema changes must go through `sequelize-cli` migrations.
- **Immutable committed migrations**: Never edit an existing migration after it has been committed. All later schema changes go in a NEW migration. Update `docs/ERD.md` and `docs/CLASS_DIAGRAM.md` in the same change.
- **Single Assessments table**: `Assessments` is ONE table for `assignment`, `quiz`, `lab`, and `reading`.
- **CLI invocation**: Because `apps/api/package.json` uses `"type": "module"`, run `sequelize-cli` through the npm scripts in `apps/api/package.json` (`db:migrate`, `db:migrate:undo`, `db:migrate:undo:all`, `db:migrate:status`, `db:seed`, `db:seed:undo`) which pass `--config src/db/config.cjs --migrations-path migrations --seeders-path seeders`.
- **Migration format**:
  - CommonJS (`.cjs`) files in `apps/api/migrations/` named `YYYYMMDDHHMMSS-<description>.cjs`.
  - Every `id` column is `UUID` primary key with `defaultValue: Sequelize.literal('gen_random_uuid()')` in migrations and `defaultValue: DataTypes.UUIDV4` in models.
  - Every table includes `createdAt` and `updatedAt`.
  - Every migration must implement a working `down()` that drops the table and runs `DROP TYPE IF EXISTS "enum_<TableName>_<column>"` for every `ENUM` column on that table.
- **Foreign keys & ON DELETE**:
  - Always specify explicit `ON DELETE` and `ON UPDATE` behavior on every foreign key.
  - Use `RESTRICT` for academic and core records (`Sections`, `Enrollments`, `TimetableSlots`, `Assessments`, `Submissions`, `QuizRecords`, `Materials`, `ParticipationScores`, `Habits`, `PlannerBlocks`, `GamificationProfiles`, `XpTransactions`, `CampusEvents`, `Notifications`, `RiskSnapshots`, `SchedulerLogs`).
  - Use `CASCADE` only for rows owned entirely by a parent (`HabitLogs`, `UserBadges`, `UserPreferences`).
- **Models & Associations**:
  - TypeScript models live in `apps/api/src/db/models/*.model.ts` and are wired in `apps/api/src/db/models/index.ts`.
  - Define both sides of every foreign key in each model's `static associate(models)` method.
  - Use distinct `as` aliases on all associations, especially when multiple foreign keys link the same pair of models.
- **Seeders**:
  - CommonJS (`.cjs`) files in `apps/api/seeders/` using `queryInterface` (never import TypeScript models).
  - Must be idempotent (`ignoreDuplicates: true` / `ON CONFLICT DO NOTHING`) and implement `down()` to remove only the rows they created.
  - Never hardcode real passwords or secrets; read `SEED_DEFAULT_PASSWORD` from `.env` (documented in `.env.example`) or generate a random password once at runtime.
  - The production seed creates only one admin; never seed demo students with known passwords in production.

## Testing & Workflow
- **Separate test database**: Tests run against a SEPARATE database via `TEST_DATABASE_URL`; never run tests against the development database. Truncate tables between tests.
- **Tests & Swagger required**: Every feature ships with tests and Swagger docs. After finishing any task, run the tests and provide a short summary of what changed and the results.
- **Verification**: Do not weaken tests or smoke checks to force a pass.

## API, Security & Coding Standards
- **Layering**: `routes -> controllers -> services -> models`. Keep controllers thin.
- **Validation & Error format**: Validate request payloads with shared Zod schemas from `@educentrix/shared`. Error responses use `{ error: { code, message } }`; Zod validation errors return `400`.
- **Pagination**: List endpoints use `page` and `limit` query parameters and return `{ items, total, page, limit }`.
- **Auth & Accounts**:
  - There is NO public signup. Only admins create accounts. Never accept a role from an unauthenticated request.
  - Enforce JWT authentication and role checks (`admin`, `teacher`, `student`) on protected routes.
  - `JWT_SECRET` must be at least 32 characters; the app must fail at startup if it is missing or too short.
  - Never return `passwordHash` in any response. Login returns the same generic `401` for unknown email, wrong password, and inactive user.
- **Server-computed fields**: The server computes `Submissions.isLate`; never trust a client-supplied value.
- **API Docs**: Document new or updated HTTP routes in Swagger.
- **Secrets**: Never hardcode credentials, tokens, or connection strings; read from `.env`.
- **Schema Diagrams**: Keep `docs/ERD.md` and `docs/CLASS_DIAGRAM.md` aligned with `apps/api/migrations/` and `apps/api/src/db/models/` whenever the schema changes.

## Business Rules
- **Centralized constants**: Put all business constants (scheduler weights `Assignment=5`, `Quiz=3`, `Lab=2`, `Reading=1`; 14-day window; overload threshold; risk thresholds and weights; XP values) in one config file: `apps/api/src/config/constants.ts`.
- **XP ledger**: XP is written ONLY by the gamification service, never directly from controllers. `XpTransactions.sourceId` is `NOT NULL` and must be the `id` of the specific source row (`HabitLog`, `Submission`, `PlannerBlock`, `Assessment`).

## Module Boundaries
- `apps/api/src/modules/scheduler` and `apps/api/src/modules/risk` belong to teammate Burhan. Only create the interfaces and stubs explicitly requested; do not implement their algorithms. Document these interfaces in `docs/MODULE_CONTRACTS.md`.

## Out of Scope (Do Not Build)
- Payments or fee management
- Mobile app
- Video streaming or video conferencing
- Automated final grading
- Multi-institution support

