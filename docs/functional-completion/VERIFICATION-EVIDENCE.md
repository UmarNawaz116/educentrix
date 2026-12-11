# Initialization Verification Evidence

Date: 2026-12-11

## Inspected

- Root `AGENTS.md` and read-only backend `BACKEND/AGENTS.md`.
- `PRODUCT.md`, `DESIGN.md`, `docs/liquid-aurora/DESIGN-SYSTEM.md`, `docs/requirements-traceability.md`, `docs/frontend-architecture.md`, `docs/route-inventory.md`, `docs/role-permission-matrix.md`, `docs/acceptance-test-catalog.md`, and current frontend-completion records.
- `contracts/openapi.proposed.yaml`, `docs/demo-api-contract.md`, current API adapters, MSW handlers/fixtures, and connected-workflow tests.
- Final proposal text from `BACKEND/Docs/EduCentrix.online fyp proposal ,.docx` using the bundled document runtime.
- Backend application registration, routers, controllers and route-level OpenAPI comments for auth, admin, assessments, submissions, quiz records, materials, progress, scheduler, risk, planner, and gamification.
- Student Studio and Page Studio indexes plus retained visual artifacts. Existing visual assets were inventoried; no UI changes were made.

## Repository state

- Working tree had one pre-existing untracked artifact directory: `artifacts/fyp-report-screens/`.
- `docs/functional-completion/` did not exist before this initialization.
- No backend, database, AI-service, dependency, route, component, or test source was modified.

## Not run in initialization

No backend live-service verification was run. No feature is marked complete from this initialization.

## Checks run against the current frontend

- `npm run lint`: passed with zero errors and zero warnings.
- `npm run typecheck`: passed.
- `npm test`: passed, 7 files and 23 tests.
- `npm run build`: passed. Vite emitted a warning for chunks over 500 kB; this is recorded for a later performance pass.
- `npm run test:e2e`: 21 passed and 18 failed across desktop, mobile, and tablet Chromium projects. The failures are current baseline regressions in existing role-shell locator expectations and duplicate accessible links, not changes from this initialization. Representative failures include missing `View notifications`, missing `Institution overview` after demo access, and strict-mode ambiguity for duplicated `Courses` and assessment links. Failure artifacts were written under `test-results/`.

These results are baseline evidence only. They do not qualify any functional-completion item as done.

## Evidence limits

The backend tree is a checked-in reference and was not started as a live service in this task. Therefore route inspection establishes compatibility questions, not live HTTP availability. The proposed OpenAPI and demo handlers are not proof of backend implementation.
