# EduCentrix Frontend

EduCentrix is a React/Vite university academic-management client for Student, Faculty, and Administrator workflows.

## Development

```powershell
npm install
npm run dev:mock
```

The mock environment uses fictional deterministic records, browser-local persistence, and MSW handlers. It is the supported standalone development/demo path and does not require PostgreSQL, a backend server, or an AI service. Use the reset instructions in [`docs/FRONTEND-ONLY-ARCHITECTURE.md`](docs/FRONTEND-ONLY-ARCHITECTURE.md) when you need a clean demo state.

API mode remains available for future integration through the typed adapters under `src/features/**/api` and `VITE_API_BASE_URL`. It is explicit (`VITE_APP_MODE=api`) and the backend remains authoritative for authentication, authorization, grades, risk, scheduler recommendations, rewards, and institutional data. This repository does not contain the backend implementation.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm test -- --run
npm run test:e2e
npm run build
```

See [`docs/FRONTEND-ONLY-ARCHITECTURE.md`](docs/FRONTEND-ONLY-ARCHITECTURE.md), [`docs/FRONTEND-COMPLETION-STATUS.md`](docs/FRONTEND-COMPLETION-STATUS.md), [`docs/FRONTEND-ACCEPTANCE-MATRIX.md`](docs/FRONTEND-ACCEPTANCE-MATRIX.md), [`docs/DEFERRED-BACKEND-INTEGRATION.md`](docs/DEFERRED-BACKEND-INTEGRATION.md), and [`docs/requirements-traceability.md`](docs/requirements-traceability.md) for setup, contracts, evidence, and known limitations.
