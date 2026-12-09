# Prompt: Auth JWT + roles

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md`. Foundation smoke must already be green.

## Goal
Implement authentication for Admin, Teacher, and Student:
- Sequelize User model + migration via `sequelize-cli`
- Register / login / me endpoints
- bcrypt password hashing
- JWT auth middleware + role guards
- Shared Zod schemas in `packages/shared` for auth requests/responses
- Seed one user per role for smoke
- Swagger annotations

## Routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)

## Constraints
- Prefer `npx sequelize-cli model:generate` and migrations over manual table SQL.
- Validate bodies with shared Zod schemas.
- No AI modules.
- Update `scripts/smoke.sh` with auth cases (success login, bad password, unauthorized me).

## Acceptance checks
1. Seeded users can login.
2. `/api/auth/me` returns role for valid token.
3. Invalid token is rejected.
4. Auth smoke section passes after `./scripts/smoke-clear.sh`.
5. Provide intern-context journal snippet.

## Deliverable format
Commands, files changed, smoke cases added, example curl commands.
