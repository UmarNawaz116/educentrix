# Frontend Architecture Blueprint

## Status and boundary

This blueprint is proposed and planning-only. The current workspace contains no application source, package manifest, or approved API contract. The frontend owns browser presentation, interaction, validation for usability, client-side caching, and integration adapters. It does not own institutional business rules, authorization, reminder scheduling, XP calculations, workload scoring, risk classification, or AI evaluation.

## Runtime topology

```mermaid
flowchart LR
    U["Student Faculty Administrator"] --> SPA["React Vite SPA"]
    SPA --> R["React Router"]
    SPA --> Q["TanStack Query"]
    Q --> A["Typed Axios adapter"]
    A -->|"mock mode"| M["MSW handlers and deterministic store"]
    A -->|"API mode"| E["Express REST API /api/v1"]
    E --> DB["PostgreSQL and storage"]
    E --> AI["FastAPI AI service"]
    SPA -. "never calls directly" .-> AI
    SPA -. "never calls directly" .-> DB
```

The Express API is the browser's only production service boundary. MSW intercepts the same typed requests in demo and test modes.

## Proposed repository placement

If EduCentrix becomes a shared monorepo, use these ownership boundaries:

```text
educentrix/
  frontend/                 # frontend-owned application
  backend/                  # backend-owned; frontend agents do not modify
  ai/                       # AI-owned; frontend agents do not modify
  contracts/
    openapi.yaml            # team-approved shared contract
```

In a standalone frontend repository, keep the same application structure at the repository root and mirror the approved contract under `contracts/`. Generated files are reproducible outputs, not a competing contract authority.

## Application structure

```text
src/
  app/
    bootstrap/              # app initialization, environment validation
    providers/              # query, router, auth, appearance, error boundary
    router/                 # route objects, guards, breadcrumbs, lazy boundaries
    shell/                  # shared responsive application shell
  features/
    auth/
    profile/
    preferences/
    dashboards/
    courses/
    resources/
    assessments/
    submissions/
    grades/
    calendar/
    scheduler/
    risk-insights/
    personal-studio/
    rewards/
    campus/
    notifications/
    administration/
    search/                 # optional
  shared/
    api/
      generated/            # OpenAPI-derived types only
      client/               # Axios instance, auth/CSRF, errors, cancellation
      queries/              # truly cross-feature query helpers
    config/                 # typed public environment and feature flags
    ui/                     # shadcn primitives and cross-feature compositions
    forms/                  # form adapters and shared validation presentation
    lib/                    # dates, formatting, result helpers, accessibility
    hooks/                  # generic hooks only
    types/                  # UI-only types not present in OpenAPI
    test/                   # render helpers, factories, a11y helpers
  mocks/
    browser.ts
    handlers/               # organized by the same feature families
    data/                   # deterministic fictional seed factories
    store/                  # demo persistence/reset/clock adapters
  styles/
    tokens.css              # semantic variables and theme overrides
    globals.css
  main.tsx
contracts/
  openapi.yaml              # approved source or synced copy
tests/
  e2e/
  fixtures/
```

Each feature may contain `api`, `components`, `pages`, `routes`, `schemas`, `hooks`, `model`, and `tests` folders only when needed. A feature can import `shared`; feature-to-feature imports go through a documented public export and must not form cycles.

## Dependency direction

```mermaid
flowchart TD
    Pages["Feature pages and routes"] --> FeatureUI["Feature components"]
    Pages --> FeatureAPI["Feature query and mutation hooks"]
    FeatureUI --> SharedUI["Shared UI primitives"]
    FeatureAPI --> APIClient["Typed API client"]
    APIClient --> Generated["OpenAPI generated types"]
    Mocks["MSW handlers"] --> Generated
    Tests["Unit component E2E tests"] --> Pages
    Tests --> Mocks
```

Forbidden dependencies:

- UI components importing Axios, fixtures, MSW, browser storage, or generated transport details.
- `shared` importing a feature.
- Risk or scheduler UI calculating service output.
- Production code importing from `mocks`.
- Feature code using raw color values or a second component primitive system.

## Routing architecture

- Use React Router data-aware route objects with lazy feature boundaries.
- Store `allowedRoles`, optional capability key, breadcrumb builder, navigation label, and feature flag in route metadata.
- Generate desktop and mobile navigation from authorized route metadata.
- Parent role layouts are `/student`, `/faculty`, and `/admin`; shared pages remain outside role prefixes.
- Filters, page, sort, selected tab, calendar range, and search term use URL search parameters.
- Route errors distinguish 401, 403, 404, offline/network, and unexpected errors.
- Prefetch only likely next-route data and never private data for a role the session does not hold.

## API and contract architecture

1. `contracts/openapi.yaml` is approved by frontend, backend, and AI owners.
2. A pinned development command generates TypeScript path/schema types with `openapi-typescript` or an equivalent approved generator.
3. `shared/api/client` maps generated transport shapes into domain-safe return values and the normalized `AppError` union.
4. Feature `api` modules define query keys, options, mutations, invalidation, optimistic behavior only when safe, and Zod validation for critical or polymorphic responses.
5. MSW handlers import the generated request/response types and use the same endpoint paths.
6. CI fails on an uncommitted generated diff or contract validation error.

Do not generate React hooks directly from an unapproved contract. Do not duplicate DTO interfaces in features.

### Proposed error model

```ts
type AppError =
  | {
      kind: "validation"
      code: string
      message: string
      fieldErrors: Record<string, string[]>
      requestId?: string
    }
  | {
      kind: "unauthenticated"
      code: string
      message: string
      requestId?: string
    }
  | { kind: "forbidden"; code: string; message: string; requestId?: string }
  | { kind: "notFound"; code: string; message: string; requestId?: string }
  | {
      kind: "conflict"
      code: string
      message: string
      requestId?: string
      currentVersion?: string
    }
  | {
      kind: "rateLimited"
      code: string
      message: string
      retryAfterSeconds?: number
      requestId?: string
    }
  | { kind: "offline"; message: string }
  | { kind: "server"; code: string; message: string; requestId?: string }
```

Messages from the API are not injected as HTML. User-facing copies can map stable error codes to clearer text while retaining `requestId` for support.

## Authentication and session

The recommended proposal uses an HttpOnly, Secure, SameSite session/refresh cookie and a CSRF header for state-changing requests. This conflicts with the legacy JWT-in-browser direction and requires approval under `DEC-001`.

- Bootstrap calls `GET /auth/me` once through a session query.
- Access credentials are never persisted in `localStorage` or `sessionStorage`.
- A 401 triggers one centralized session recovery attempt only when the approved contract allows it; mutations are not blindly replayed.
- Logout cancels requests, clears the full user-scoped query cache, resets transient state, and navigates to login.
- Frontend guards improve navigation but never represent server authorization.

## State ownership

| State                                           | Owner                                                   |
| ----------------------------------------------- | ------------------------------------------------------- |
| Server data, cache, retries, invalidation       | TanStack Query                                          |
| Route, filters, pagination, tab, calendar range | React Router URL                                        |
| Forms and field errors                          | React Hook Form plus Zod                                |
| Authenticated session                           | Session query plus thin auth context                    |
| Theme, mode, contrast, font scale, motion       | Appearance context backed by preference adapter         |
| Component-local interaction                     | Local React state                                       |
| Cross-feature client state                      | Avoid initially; justify Zustand with a documented need |
| Demo records and clock                          | MSW demo store, never feature components                |

Do not copy query data into global client state. Do not optimistically update irreversible academic mutations such as final submission, grade publication, or event publication unless the backend supplies idempotency and reconciliation semantics.

## Query and mutation conventions

- Query keys are feature-owned factories and include institution, role-sensitive scope, entity, filters, and version where required.
- Default retries: safe GET network/5xx failures only, bounded with jitter; no retry for 400, 401, 403, 404, 409, or 422.
- Mutations expose pending state, disable duplicate submission, accept cancellation when meaningful, and render persistent confirmation.
- Use idempotency keys for submission and publish endpoints when approved.
- Use `If-Match` or an explicit version for grade/resource conflicts when approved.
- Invalidation is specific; logout removes all data.
- Sensitive data is not persisted to disk through query persistence.

## Validation boundaries

- OpenAPI-generated types provide compile-time transport compatibility.
- Zod validates user input and critical runtime boundaries such as environment configuration, auth/session, risk, scheduler, and polymorphic notification payloads.
- File constraints are displayed from server-provided policy where possible and still revalidated by the server.
- Date-only values remain `YYYY-MM-DD`; timestamps remain UTC ISO strings until formatting.

## Design-system architecture

- `styles/tokens.css` owns semantic variables for light/dark, four accent themes, high contrast, spacing, typography, radius, elevation, motion, charts, and sidebar roles.
- shadcn source components are the primitive layer. Extend existing variants rather than overriding colors in feature `className` values.
- Domain components compose primitives and contain no data fetching.
- A development-only design-system route documents contrast pairs, typography, state matrices, edge cases, do/don't pairs, recipes, and representative role screens.
- Component accessibility is verified after composition; built-in primitives do not guarantee the final workflow is accessible.

## MSW and demo architecture

- Modes are `mock`, `api`, and `test`; public environment variables choose the mode at build/start time.
- The production bundle must tree-shake or exclude mock registration and demo role switching.
- Seed factories use fictional records and a fixed clock configurable by tests.
- Handlers call a typed in-memory/demo-storage repository so mutations persist during a demo and reset deterministically.
- Cross-role demo behavior uses the same mock store: a faculty publication appears in student queries; an admin event produces a student campus notification.
- Mock risk and scheduler records are visibly labelled demonstration outputs and never described as live predictions.

## Accessibility architecture

- Native semantic HTML first; shadcn primitives for complex widgets.
- A skip link, logical headings, landmarks, focus restoration, and announced mutation results are shell responsibilities.
- Forms use visible labels and linked descriptions/errors; validation summary focuses only after failed submit when useful.
- Tables retain header associations; mobile record alternatives preserve the same information.
- Charts include structured text or a table; interactive tooltips cannot be the only value access.
- Drag/drop has keyboard controls. Hover-only actions are prohibited.
- Automated axe tests run on representative pages; keyboard, screen-reader, zoom, and contrast checks remain manual gates.

## Security and privacy architecture

- No secrets in `VITE_*` variables; they are public configuration.
- No raw HTML unless an approved sanitizer and content policy exist.
- External URLs use allow-listed schemes and safe target attributes.
- File downloads use authorized short-lived URLs and never expose provider credentials.
- Logs and telemetry exclude grades, risk evidence, productivity records, file names when sensitive, tokens, and request bodies.
- Error boundaries display a support request ID but not stack traces in production.
- Content Security Policy and dependency review are release gates.

## Testing architecture

| Layer         | Tooling                                    | Responsibility                                                    |
| ------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| Static        | TypeScript, ESLint                         | Strict types, import boundaries, unsafe patterns                  |
| Unit          | Vitest                                     | Pure formatting, schema, mapping, permission, and query-key logic |
| Component     | Testing Library, user-event, axe           | Accessible behavior, states, forms, tables, dialogs               |
| Contract      | OpenAPI validation plus MSW typed fixtures | Request/response and error compatibility                          |
| Integration   | Testing Library plus MSW                   | Feature workflows and cache invalidation                          |
| End to end    | Playwright                                 | Cross-route and cross-role workflows at desktop/mobile            |
| Visual/manual | Browser screenshots and checklists         | Responsive layout, themes, contrast, zoom, focus, motion          |

Tests use fake time and deterministic data. E2E workers receive isolated users or reset namespaces. The test command contract is `lint`, `typecheck`, `test`, `build`, and `test:e2e`, with a separate accessibility/manual evidence checklist.

## Performance architecture

- Route-level lazy loading for role features; shared shell and critical login path stay small.
- Recharts, file previewers, editors, command palette, and optional 3D load on demand.
- Paginate or virtualize large tables only after accessible behavior is verified.
- Reserve media/chart space to prevent layout shift.
- Measure LCP, INP, CLS, bundle size, and route chunks; the planning targets are LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75 when production data exists.

## Environment and deployment

Proposed public variables:

```text
VITE_API_BASE_URL=/api/v1
VITE_DATA_MODE=mock|api
VITE_APP_ENV=development|demo|staging|production
VITE_BUILD_SHA=<public revision>
```

- Production and demo are separate deploy targets.
- The host serves `index.html` for unknown client routes.
- Prefer a same-origin API proxy to simplify cookies, CORS, and CSRF.
- PWA service worker is optional and must not conflict with MSW; private API data and academic mutations are never cached or queued by default.

## Architectural decision records required before scaffold

Create approved ADRs for authentication/CSRF, repository placement, OpenAPI generation, upload transport, date/time policy, error envelope, concurrency/idempotency, demo persistence, telemetry, and PWA scope. The unresolved choices are catalogued in [decisions-and-gaps.md](decisions-and-gaps.md).
