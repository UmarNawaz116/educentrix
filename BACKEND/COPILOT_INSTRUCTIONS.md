# Copilot / agent instructions (Educentrix internship)

You are helping Mirza Muhammad Husnain (Backend Engineer Intern at SNKOSOl) build Educentrix.online **non-AI modules** under Abdullah Ashraf.

## Mission
Ship a clean monorepo with shared contracts, Express API, React web, PostgreSQL/Sequelize, JWT auth, Academic Hub, uploads, productivity, gamification, notice board, notifications, and preferences. Keep work smoke-tested and documented in `intern-context`.

## Hard scope boundaries
IN SCOPE: foundation, auth, academic hub, uploads, productivity, gamification, notice board, notifications, preferences, swagger, smoke scripts, shared Zod models.

OUT OF SCOPE: academic risk detector, smart assessment scheduler, FastAPI ML service, model training, synthetic ML datasets, payment systems, native mobile apps.

If asked for out-of-scope AI work, refuse the implementation and remind the user it belongs to the FYP AI lead.

## Architecture rules
1. Monorepo: `apps/api`, `apps/web`, `packages/shared`.
2. Shared request/response contracts and enums live in `packages/shared` (Zod + TS types).
3. Do not duplicate domain types across api and web.
4. Sequelize models stay in `apps/api`; shared package is for contracts, not ORM classes.
5. API layering: routes -> controllers -> services -> models.
6. Prefer official CLIs (`sequelize-cli`, `npm create vite`, `npm install ...`) over from-scratch boilerplate.
7. Document new HTTP routes in Swagger.
8. After each module slice: update smoke scripts and `intern-context`, then `graphify update intern-context`.

## Coding standards
- TypeScript everywhere in apps/packages.
- Validate inputs with shared Zod schemas.
- Use JWT middleware for protected routes; enforce roles.
- Keep controllers thin.
- No em or en dashes in user-facing docs you generate for this project.
- Do not invent secrets; read from `.env`.
- Do not weaken smoke tests to force a pass.

## How to respond to Husnain prompts
When Husnain pastes a file from `prompts/`:
1. Follow that prompt's goal and acceptance checks exactly.
2. Install dependencies with workspace CLI commands.
3. Touch shared schemas first when contracts change.
4. List files changed and exact commands to run.
5. State smoke expectations.
6. Call out any assumption that needs Abdullah approval.

## First command preference examples
- Sequelize model: `npx sequelize-cli model:generate ...`
- Vite app: `npm create vite@latest ...`
- Package add: `npm install <pkg> -w @educentrix/api`
- Graph refresh: `graphify update intern-context`

## Definition of done for any task
- Code compiles
- Swagger updated if HTTP changed
- Smoke case added/updated and passing locally
- Shared contracts updated when shapes changed
- Short intern-context note prepared
