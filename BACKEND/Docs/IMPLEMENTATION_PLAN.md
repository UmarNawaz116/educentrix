# Implementation plan (basics to smoke-green)

Work top to bottom. Do not start module N+1 until module N is smoke-green and `intern-context` is updated.

## Phase 0 - Foundation
Goal: monorepo boots; health + swagger + smoke harness exist.

Tasks:
1. Scaffold workspaces (`apps/api`, `apps/web`, `packages/shared`) via CLI commands in `SETUP.md`.
2. Add shared placeholder schemas (`HealthResponse`, `ApiError`).
3. API `GET /api/health` returns `{ ok: true }`.
4. Mount Swagger at `/api/docs`.
5. Web app loads and can call health via Axios.
6. Add `scripts/smoke.sh` and `scripts/smoke-clear.sh`.
7. Document env vars.

Exit: `./scripts/smoke.sh` foundation section passes.

Prompt: `prompts/00-foundation/01-bootstrap.md`

## Phase 1 - Auth
Goal: register/login/me with roles Admin | Teacher | Student.

Tasks:
1. Sequelize `User` model + migration via sequelize-cli.
2. Shared Zod schemas for register/login responses.
3. bcrypt hash passwords; JWT issue/verify middleware.
4. Role guard helpers.
5. Seed one user per role for smoke.
6. Swagger annotations for auth routes.

Exit: auth smoke cases pass (success + bad password + unauthorized `/me`).

Prompt: `prompts/01-auth/01-jwt-roles.md`

## Phase 2 - Academic Hub (core)
Goal: minimal course + assignment CRUD with role rules.

Tasks:
1. Models: Course, Enrollment/Membership, Assignment (quiz/marks can follow immediately after).
2. Shared Zod create/update schemas.
3. Teacher can create course/assignment; student can list/submit stub.
4. Admin can manage broadly as needed for smoke.
5. Swagger for these routes.

Exit: academic hub smoke creates course + assignment and lists them as student.

Prompt: `prompts/02-academic-hub/01-courses-assignments.md`

## Phase 3 - File uploads
Goal: authenticated upload returns Cloudinary URL stored on assignment/material.

Tasks:
1. Multer memory/disk upload endpoint.
2. Cloudinary upload service.
3. Attach URL to assignment or course material record.
4. Reject unauthenticated upload.

Exit: upload smoke passes (or documented local mock mode if Cloudinary keys missing, approved by Abdullah).

Prompt: `prompts/03-uploads/01-cloudinary-upload.md`

## Phase 4 - Personal Productivity
Goal: habits + weekly planner APIs tied to user.

Tasks:
1. Habit model + check-in endpoints (heatmap data = dated check-ins).
2. Weekly planner items; optional link to assignment deadlines.
3. Shared schemas for habit/planner payloads.

Exit: productivity smoke creates habit, checks in, lists planner.

Prompt: `prompts/04-productivity/01-habits-planner.md`

## Phase 5 - Gamification
Goal: XP/badges/levels/streaks updated from academic-ish actions.

Tasks:
1. Gamification profile model.
2. Award service (e.g. assignment submit stub, habit check-in).
3. `GET /api/gamification/me`.
4. Keep rewards academic-relevant (no empty login spam rewards unless agreed).

Exit: gamification smoke shows XP increment after a rewarded action.

Prompt: `prompts/05-gamification/01-xp-badges-streaks.md`

## Phase 6 - Campus Notice Board
Goal: admin publishes events; students list/filter/detail.

Tasks:
1. Event model (title, category, startAt, body, posterUrl optional).
2. Admin create/update/delete; student read + filters.
3. Target UX constraint: create flow is simple enough for sub-2-minute publish.

Exit: notice board smoke creates event and lists with category filter.

Prompt: `prompts/06-notice-board/01-events-crud.md`

## Phase 7 - Notifications
Goal: in-app notifications for campus updates and deadline reminders.

Tasks:
1. Notification model + list/mark-read APIs.
2. Emit campus notification when event is published.
3. node-cron job for 5-day and 2-day unsubmitted assignment reminders (can use seeded fixtures).
4. Do not build AI ranking.

Exit: notifications smoke shows campus + deadline fixtures; cron dry-run documented.

Prompt: `prompts/07-notifications/01-center-and-cron.md`

## Phase 8 - Preferences
Goal: persist dashboard personalization.

Tasks:
1. Preferences model (theme, darkMode, highContrast, fontSize, widgets JSON).
2. GET/PUT `/api/preferences`.
3. Shared schema for preferences payload.
4. Web settings panel can round-trip values (basic).

Exit: preferences smoke updates and re-reads settings.

Prompt: `prompts/08-preferences/01-dashboard-settings.md`

## Phase 9 - Integration polish
Goal: one vertical non-AI path is demoable.

Tasks:
1. End-to-end smoke path: login -> course/assignment -> upload -> habit -> XP -> event -> notification -> preferences.
2. Fix broken contracts between web and api.
3. Refresh Swagger.
4. Full intern-context writeup for the completed path.
5. Short demo notes for Abdullah.

Exit: `./scripts/smoke.sh` full suite green after `./scripts/smoke-clear.sh`.

Prompt: `prompts/09-integration/01-full-path-smoke.md`

## Parallelism rules
- Frontend pages may trail APIs by a little, but contracts in `packages/shared` come first.
- No AI module work in any phase.
- If blocked on Cloudinary credentials, use supervisor-approved mock upload adapter behind the same interface.
