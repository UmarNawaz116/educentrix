# Proposed OpenAPI Contract

## Status

`contracts/openapi.proposed.yaml` is an OpenAPI 3.1 planning artifact. It is not an approved backend contract, does not authorize backend or AI implementation, and must not be used to claim that an endpoint exists.

## Contract principles

- Base path is `/api/v1`.
- IDs are opaque strings; clients do not parse them.
- Timestamps are UTC ISO 8601 strings. Date-only values are `YYYY-MM-DD`.
- Display uses the institution IANA timezone supplied by the session or institution settings.
- Successful single-resource responses use `{ data: T }`; lists add `{ meta: { page, pageSize, total } }`.
- Errors use `{ error: { code, message, fieldErrors?, requestId?, details? } }` with stable codes and privacy-safe messages.
- The draft chooses secure cookie sessions plus `X-CSRF-Token` for mutations. This remains open under `DEC-001`.
- State-changing submit/publish operations accept `Idempotency-Key` where duplicate effects are harmful.
- Version-sensitive edits accept `If-Match` or an explicit version after concurrency behavior is approved.
- The API returns capabilities and lifecycle status; the frontend does not infer authorization or business transitions.

## Ownership boundaries

| Contract area                                                    | Owning service            | Frontend responsibility                            |
| ---------------------------------------------------------------- | ------------------------- | -------------------------------------------------- |
| Auth, courses, assessments, submissions, grades, files, calendar | Express API               | Typed integration, validation UX, states, cache    |
| Scheduler scores, eligibility, threshold, reasons, ranking       | Backend/AI behind Express | Render exactly; request/retry/error/override UX    |
| Risk classification, evidence, version, staleness                | Backend/AI behind Express | Scope and present approved fields; never classify  |
| XP, badges, levels, streaks                                      | Backend                   | Render profiles/events; never award or recalculate |
| Reminder creation and campus fan-out                             | Backend jobs              | Display records/read state/deep links              |
| Storage access                                                   | Backend/storage           | Upload progress and authorized download flow       |

## Required approval checks

Before the proposal becomes `/contracts/openapi.yaml`:

1. Resolve `DEC-001` through `DEC-020` in [decisions-and-gaps.md](decisions-and-gaps.md).
2. Backend confirms every operation ID, method, path, status code, and authorization scope.
3. AI owner confirms scheduler and risk schemas, missing-data states, model/rule version, and safe evidence fields.
4. Frontend generates types and implements contract tests against representative errors, not only 200 responses.
5. MSW fixtures validate against the approved schema.
6. The contract passes an OpenAPI 3.1 validator and a breaking-change check in CI.

## Intentional omissions

- No live timed quiz engine.
- No direct FastAPI endpoint exposed to the browser.
- No AI prediction request that accepts arbitrary student feature vectors from the client.
- No client-triggered reminder job, XP award, or risk recomputation.
- No payment, native-mobile, video-conference, or automated final-grading endpoint.
- Optional audit, role editor, PWA, onboarding, and advanced search endpoints remain draft or omitted until approved.
