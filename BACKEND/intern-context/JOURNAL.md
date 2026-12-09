# Intern journal

## 2026-09-24 - docs bootstrap
- Done: onboarding, architecture, setup, tooling, implementation plan, smoke guides, Copilot instructions, per-module prompts created in repo
- Shared contracts touched: none yet (app not scaffolded)
- Smoke: pending until foundation phase
- Blockers: none
- Theory note: shared Zod contracts in a monorepo keep frontend and backend honest about the same request/response shapes.

## 2026-10-27 - foundation
- Done: initialized shared Zod contracts, API health + Swagger, and Vite client health check; configured API CORS.
- Shared contracts: `packages/shared/src/index.ts` exports health and API error schemas.
- Smoke: `scripts/smoke-clear.sh` and `scripts/smoke.sh` -> PASS in Git Bash; shared, API, and web builds plus web lint -> PASS.
- Blockers: Graphify refresh not run because Python and Graphify CLI are unavailable in this environment.
- Theory note: publish health and error shapes once in the shared package so API validation and web clients use the same contract.
