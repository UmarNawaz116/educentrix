# Foundation

- Status: implemented; foundation smoke passes.
- Shared contracts: `packages/shared/src/index.ts` exports `HealthResponseSchema` / `HealthResponse` and `ApiErrorSchema` / `ApiError`.
- API: `GET /api/health`; Swagger UI at `/api/docs`; browser access allowed from `WEB_ORIGIN`.
- Web: Vite React TypeScript app calls the health endpoint; set `VITE_API_URL` in `apps/web/.env` to override the default.
- Run: `npm run dev -w @educentrix/api` and `npm run dev -w @educentrix/web`.
- Verify: `scripts/smoke-clear.sh`, then `scripts/smoke.sh`; shared, API, and web builds pass.
- Note: Graphify context refresh remains pending because Python and Graphify CLI are unavailable in the current environment.
