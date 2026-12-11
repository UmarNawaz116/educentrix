# Frontend-only architecture

Phase 00 separates the independently runnable EduCentrix client from backend, database, and AI implementation code. The active branch is a React/Vite frontend workspace; `BACKEND/` is intentionally absent from this branch.

## Runtime boundary

```mermaid
flowchart LR
  U["Student, Faculty, Administrator"] --> SPA["React + Vite SPA"]
  SPA --> R["React Router"]
  SPA --> Q["TanStack Query"]
  Q --> A["Typed Axios adapters"]
  A --> M["MSW handlers + demo store"]
  A -. explicit API mode .-> C["Approved backend contract"]
  C -. owns .-> DB["Database and AI services"]
```

The frontend owns presentation, interaction, validation, client caching, route usability guards, API adapters, and mock infrastructure. The backend remains authoritative for authentication, authorization, persistence, business rules, risk, scheduler recommendations, grades, rewards, and AI output. Frontend guards are not security controls.

## Frontend-owned structure

- `src/app`: bootstrap, providers, routing, shells, and error boundaries.
- `src/features`: role and workflow UI with typed API adapters and schemas.
- `src/shared`: API client, normalized errors, query configuration, reusable UI, and configuration.
- `src/mocks`: MSW worker, handlers, deterministic fictional fixtures, and browser-local demo persistence.
- `src/assets` and `src/styles`: existing Liquid Aurora artwork, tokens, themes, and global styles.
- `contracts/openapi.proposed.yaml`: integration proposal, not a live server implementation.
- `tests`: browser verification against the standalone Vite/MSW runtime.

## Demo mode

Run `npm run dev:mock`. Vite's `test` mode sets `VITE_APP_MODE=mock`; `src/main.tsx` waits for MSW initialization before mounting React. Demo accounts and connected records are fictional and shared across roles through `src/mocks/demo-store.ts`. The store persists under `educentrix.demo-data.v1` in browser local storage.

To reset demo data, open browser developer tools, remove the `educentrix.demo-data.v1` local-storage key for the demo origin, then reload. This resets mutations while preserving no real credentials or institutional records.

If MSW cannot initialize, the application shows a retryable startup error and does not silently attempt real authentication. API mode must be selected explicitly with `VITE_APP_MODE=api` and a configured `VITE_API_BASE_URL`.

## Boundary classification

| Area | Classification | Current location |
| --- | --- | --- |
| React/Vite/Tailwind/TypeScript | Frontend runtime/tooling | `src`, `vite.config.ts`, `package.json` |
| Axios/TanStack Query/Zod | Frontend integration infrastructure | `src/shared`, feature `api` modules |
| MSW and demo fixtures | Frontend mock infrastructure | `src/mocks`, `public/mockServiceWorker.js` |
| API proposal and adapter paths | Frontend integration contract | `contracts`, `docs/demo-api-contract.md` |
| Express/Sequelize/PostgreSQL/migrations/seeders | Backend runtime/database | removed from this branch; preserved by checkpoint/teammate branches |
| AI scoring/automation services | Backend/AI-owned | removed from this branch; no client-side replacement |
| Liquid Aurora artwork/tokens/themes | Frontend-owned visual system | `src/assets`, `src/styles`, `docs/liquid-aurora` |

