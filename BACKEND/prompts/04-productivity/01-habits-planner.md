# Prompt: Habits + weekly planner

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`.

## Goal
Build Personal Productivity backend:
- Habits CRUD for current user
- Check-in endpoint that stores dated completions (heatmap source)
- Weekly planner items CRUD; allow optional `assignmentId` link
- Shared Zod schemas
- Sequelize models/migrations via CLI
- Swagger + smoke cases

## Suggested routes
- `GET/POST /api/habits`
- `POST /api/habits/:id/checkins`
- `GET /api/habits/:id/checkins`
- `GET/POST/PATCH/DELETE /api/planner/items`

## Constraints
- User can only access own productivity data unless Admin.
- No AI scheduling recommendations.
- Contracts in `packages/shared` first.

## Acceptance checks
1. Create habit + check-in works.
2. Planner item create/list works.
3. Smoke section passes.
4. Intern-context journal snippet included.

## Deliverable format
Commands, schemas, routes, curl examples, smoke updates.
