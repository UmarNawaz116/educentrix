# Prompt: Academic Hub courses + assignments

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`. Auth smoke must already be green.

## Goal
Implement core Academic Hub APIs (non-AI):
- Course create/list
- Assignment create/list (course-scoped)
- Role rules: Teacher creates; Student lists/reads; Admin can manage
- Shared Zod schemas for course/assignment create/update
- Sequelize models + migrations via CLI
- Swagger docs
- Extend smoke tests

## Suggested routes
- `POST /api/courses`
- `GET /api/courses`
- `POST /api/courses/:courseId/assignments`
- `GET /api/courses/:courseId/assignments`

Keep quizzes/marks as follow-up endpoints only if this slice stays small; otherwise stub TODOs without AI.

## Constraints
- Contracts first in `packages/shared`.
- No risk detector / scheduler.
- Use sequelize-cli for models/migrations.
- Thin controllers, services for rules.

## Acceptance checks
1. Teacher token can create course + assignment.
2. Student token can list them.
3. Unauthenticated requests fail.
4. Academic hub smoke cases pass.
5. Intern-context note prepared.

## Deliverable format
Commands, schema names, route list, curl examples, smoke updates.
