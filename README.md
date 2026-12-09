# EduCentrix Frontend

EduCentrix is a React/Vite university academic-management client for Student, Faculty, and Administrator workflows.

## Development

```powershell
npm install
npm run dev:mock
```

The mock environment uses fictional deterministic records and MSW handlers. Production/API mode uses the typed adapters under `src/features/**/api` and `VITE_API_BASE_URL`; the backend remains authoritative for authentication, authorization, grades, risk, scheduler recommendations, rewards, and institutional data.

## Run with the integrated backend

The API is in `BACKEND/apps/api` and listens on port `4000`. The Vite development server proxies `/api` requests to it, so the frontend can keep `VITE_API_BASE_URL=/api/v1`.

Start PostgreSQL first, create the `educentrix_dev` database, and copy `BACKEND/apps/api/.env.example` to `BACKEND/apps/api/.env`. Set a secure local `JWT_SECRET` and the correct `DATABASE_URL` for your PostgreSQL instance.

```powershell
cd BACKEND
npm install
npm run db:migrate -w @educentrix/api
npm run db:seed -w @educentrix/api
npm run dev:api
```

In a second terminal:

```powershell
npm install
npm run dev
```

The API health check is available at `http://localhost:4000/api/health` and the API documentation at `http://localhost:4000/api/docs`.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm test -- --run
npm run test:e2e
npm run build
```

See [`docs/frontend-completion/ENGINEERING-GUIDE.md`](docs/frontend-completion/ENGINEERING-GUIDE.md), [`docs/frontend-completion/STATUS.md`](docs/frontend-completion/STATUS.md), and [`docs/requirements-traceability.md`](docs/requirements-traceability.md) for setup, contracts, evidence, and known limitations.
