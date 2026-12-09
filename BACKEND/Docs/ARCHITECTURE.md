# Architecture (non-AI Educentrix)

## Product slice we own
Web academic platform with role-based access (Admin, Teacher, Student).

Owned modules:
1. Foundation (monorepo, env, shared models, smoke harness)
2. Auth (JWT, roles, bcrypt)
3. Academic Hub (courses, assignments, quizzes, marks, schedules, materials)
4. File uploads (Cloudinary-backed attachments)
5. Personal Productivity (habits, 90-day heatmap data, weekly planner)
6. Gamification (XP, badges, levels, streaks)
7. Campus Notice Board (events CRUD, categories, filters)
8. Smart Notification Center (deadline + campus alerts; cron jobs)
9. Preferences / personalized dashboard settings

Not owned: Risk Detector, Smart Assessment Scheduler, ML pipeline.

## Stack decision
Aligned to the FYP proposal for the non-AI stack:

| Layer | Choice |
|---|---|
| Monorepo | npm workspaces |
| Web | React + Vite + Tailwind + Axios |
| API | Node.js + Express |
| DB | PostgreSQL + Sequelize |
| Auth | JWT + bcrypt |
| Validation / shared contracts | Zod in `packages/shared` |
| Files | Cloudinary |
| API docs | swagger-jsdoc + swagger-ui-express |
| Jobs | node-cron |
| Tests | Jest (api) + Vitest (web) for unit; smoke scripts for path checks |
| Deploy later | Docker + Render (not week-1 work) |

TypeScript is required in `apps/api`, `apps/web`, and `packages/shared` so models stay shared and typed.

## Target monorepo layout
```text
educentrix/
  apps/
    api/                 # Express API
    web/                 # React client
  packages/
    shared/              # Zod schemas, DTOs, enums, shared constants
  scripts/
    smoke.sh             # run smoke suite
    smoke-clear.sh       # reset local DB/seed/cache for clean smoke
  docs/                  # this documentation set (or Docs/)
  prompts/               # Copilot prompts per module
  intern-context/        # Graphify intern corpus
  supervisor-context/    # Graphify supervisor corpus
```

## Shared models rule (non-negotiable)
- Define request/response shapes and domain enums in `packages/shared`.
- API imports shared schemas for validation (e.g. Zod parse in middleware/controllers).
- Web imports the same schemas/types for forms and API clients.
- Do **not** duplicate User/Course/Assignment types in both apps.
- Sequelize models live in `apps/api` (DB concern). Shared package holds **contracts**, not ORM models.
- If a field changes, change it in `packages/shared` first, then update API + web.

Example contract flow:
1. Add `CreateAssignmentInput` Zod schema in `packages/shared`.
2. Export inferred TypeScript type.
3. API validates body with that schema before Sequelize create.
4. Web form submits data typed by the same schema.

## Module boundaries
| Module | API surface (examples) | Web surface |
|---|---|---|
| Auth | `/api/auth/register`, `/login`, `/me` | login/register, session gate |
| Academic Hub | `/api/courses`, `/assignments`, `/quizzes`, `/marks`, `/schedules` | role dashboards + academic pages |
| Uploads | `/api/uploads` | attach files on assignments/events |
| Productivity | `/api/habits`, `/planner` | heatmap + weekly planner |
| Gamification | `/api/gamification/me`, award hooks | badges, streaks, XP |
| Notice Board | `/api/events` | events list/detail/filters |
| Notifications | `/api/notifications`, cron workers | bell, dropdown, full page |
| Preferences | `/api/preferences` | theme, widgets, font size |

## Layering inside the API
```text
routes -> controllers -> services -> repositories/models
                 \-> shared Zod validation
```
Keep controllers thin. Business rules in services. DB access behind models/repos.

## How we treat the project as we go
1. One module at a time, in the order in `IMPLEMENTATION_PLAN.md`.
2. Every module ends **smoke-green** before the next starts.
3. Every meaningful change updates `intern-context` (see `GRAPHIFY_INTERN_UPDATES.md`).
4. Prefer CLI install/scaffold over hand-rolled boilerplate.
5. Prefer shared contracts over local one-off types.
6. AI modules stay untouched unless Abdullah explicitly expands scope.
7. Husnain opens a short PR/note per module: what changed, how to smoke it, theory takeaway.
