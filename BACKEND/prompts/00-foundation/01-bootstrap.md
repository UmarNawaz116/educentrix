# Prompt: Foundation bootstrap

Paste this into Copilot.

---

Follow `COPILOT_INSTRUCTIONS.md` and `Docs/SETUP.md`.

## Goal
Scaffold the Educentrix monorepo foundation for non-AI work:
- npm workspaces with `apps/api`, `apps/web`, `packages/shared`
- TypeScript everywhere
- Express API with `GET /api/health`
- Swagger UI at `/api/docs`
- Vite React TS web app that can call health
- Shared Zod schemas for health/error contracts
- `scripts/smoke.sh` and `scripts/smoke-clear.sh` stubs that pass foundation checks

## Constraints
- Use CLI commands from `Docs/TOOLING.md` / `Docs/SETUP.md` (do not freehand invent project structure).
- No AI/risk/scheduler code.
- Shared contracts in `packages/shared` only.
- Do not commit `.env` secrets.

## Expected installs (workspace-aware)
Use commands equivalent to those in `Docs/SETUP.md` for express, swagger, zod, vite, tailwind, sequelize-cli, etc.

## Acceptance checks
1. `npm install` works from root.
2. API health returns 200 `{ ok: true }`.
3. `/api/docs` loads.
4. `./scripts/smoke.sh` foundation section passes.
5. List exact commands I should run locally.

## Deliverable format
- Commands run / to run
- Files created
- How to start api + web
- Smoke command
- Short note I should paste into `intern-context/JOURNAL.md`
