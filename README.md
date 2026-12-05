# EduCentrix Frontend

EduCentrix is a React/Vite university academic-management client for Student, Faculty, and Administrator workflows.

## Development

```powershell
npm install
npm run dev:mock
```

The mock environment uses fictional deterministic records and MSW handlers. Production/API mode uses the typed adapters under `src/features/**/api` and `VITE_API_BASE_URL`; the backend remains authoritative for authentication, authorization, grades, risk, scheduler recommendations, rewards, and institutional data.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm test -- --run
npm run test:e2e
npm run build
```

See [`docs/frontend-completion/ENGINEERING-GUIDE.md`](docs/frontend-completion/ENGINEERING-GUIDE.md), [`docs/frontend-completion/STATUS.md`](docs/frontend-completion/STATUS.md), and [`docs/requirements-traceability.md`](docs/requirements-traceability.md) for setup, contracts, evidence, and known limitations.
