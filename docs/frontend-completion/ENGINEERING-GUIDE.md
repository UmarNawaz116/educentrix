# Frontend engineering and integration guide

## Configuration

The client reads `VITE_APP_MODE` (`api`, `mock`, or `test`), `VITE_API_BASE_URL`, `VITE_API_TIMEOUT_MS`, and `VITE_INSTITUTION_TIMEZONE`. Production configuration must use `VITE_APP_MODE=api`; demo builds may use `mock` and must be labelled as demo data.

## Architecture

- `src/app`: bootstrap, providers, router, and role shell.
- `src/features`: feature UI, typed API adapters, schemas, and tests.
- `src/shared`: API client, errors, state primitives, and design tokens.
- `src/mocks`: MSW handlers and fictional persistent demo store.
- `contracts/openapi.proposed.yaml`: proposed integration contract; it is not a live backend schema.

Components must use adapters and TanStack Query rather than calling Axios, local storage, or fixtures directly. Backend authorization is authoritative; UI role guards are only wayfinding.

## Integration requirements

The backend must provide authenticated session endpoints, role-scoped courses/sections/resources/assessments/submissions/grades/calendar/events/notifications/preferences, upload constraints and signed URLs, pagination, optimistic-concurrency versions, normalized errors with request IDs, and approved scheduler/risk/reward response schemas. AI responses must include status, as-of time, model/version where applicable, explanations supplied by the service, and explicit unavailable/stale/insufficient-data states.

The mock layer intentionally remains deterministic for automated tests and demonstrations. It must not be used as evidence of real backend or AI integration.

## Contribution

Read `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, the relevant route and contract docs, and the Liquid Aurora design system before editing. Preserve user changes; do not reset, stage, commit, push, or modify backend services without explicit approval.
