# Educentrix internship docs

This folder is the source of truth for how SNKOSOl and Mirza Muhammad Husnain run Educentrix.online **without the AI modules**.

| File | Purpose |
|---|---|
| `ONBOARDING.md` | First-week onboarding plan |
| `ARCHITECTURE.md` | Monorepo layout, shared models, module map |
| `SETUP.md` | Install tools and scaffold the project via CLI |
| `TOOLING.md` | Approved CLI recipes (Swagger, Sequelize, Vite, Graphify, etc.) |
| `IMPLEMENTATION_PLAN.md` | Ordered build plan from zero to smoke-green |
| `SMOKE_TESTS.md` | Smoke tests and smoke-clear scripts |
| `GRAPHIFY_INTERN_UPDATES.md` | Always update `intern-context` after meaningful work |
| `../COPILOT_INSTRUCTIONS.md` | Drop into Husnain Copilot / agent context |
| `../prompts/` | Copy-paste prompts per module |

## Out of scope for this internship track
- Student Academic Risk Detector
- Smart Assessment Scheduler
- FastAPI ML microservice
- Synthetic ML datasets and model training

AI work belongs to the FYP AI lead. Do not ask Copilot to implement those modules here.

## Local database cleanup note
If your local database has a legacy lowercase `users` table from earlier setup, drop it with:
```sql
DROP TABLE IF EXISTS public.users;
```
