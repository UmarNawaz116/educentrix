# Acceptance Test Catalog

## Purpose and execution policy

This catalog is the verification source for the requirement matrix and implementation backlog. Test identifiers are stable planning IDs, not claims that tests already exist or pass.

- **Unit** verifies pure formatting, validation, adapters, reducers, and accessibility helpers with Vitest.
- **Component** verifies rendered states and interactions with Testing Library, `user-event`, MSW, and automated accessibility checks.
- **Contract** verifies generated types, schemas, handlers, examples, and the approved OpenAPI document.
- **E2E** verifies cross-page and cross-role workflows in Playwright using fictional data.
- **Manual evidence** is reserved for assistive-technology review, visual inspection, performance traces, and supervised usability studies.
- Every E2E scenario runs at a representative desktop viewport and its relevant mobile viewport. Keyboard-only and reduced-motion variants are required where specified.
- Tests involving risk, rewards, scheduling, analytics, or reminders assert only service-provided values; they never reproduce server algorithms in test or UI code.

## Identity, authorization, routing, and integration

| ID             | Level                | Acceptance condition                                                                                                                                       |
| -------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AT-AUTH-01     | Component + E2E      | Given no session, a protected deep link redirects to sign-in and returns to the authorized target after successful authentication.                         |
| AT-AUTH-02     | Component + E2E      | Invalid credentials, rate limiting, service failure, and validation errors are distinguishable, accessible, and do not reveal account existence.           |
| AT-AUTH-03     | E2E                  | Logout clears user-scoped Query caches, in-memory session state, and private UI before a different user signs in.                                          |
| AT-AUTH-04     | Component + E2E      | A 401 during navigation or mutation invokes the approved refresh/session-expiry behavior once, preserves safe form state, and avoids redirect loops.       |
| AT-ROLE-01     | Component + E2E      | Each role sees only its permitted navigation and routes; direct access to a forbidden route renders 403 without briefly exposing protected content.        |
| AT-ROUTE-01    | Contract + Component | Every route inventory ID has route metadata, an owner role, lazy module, breadcrumb/title, and loading/error boundary.                                     |
| AT-ROUTE-02    | E2E                  | Browser refresh and direct navigation work for representative nested routes in the deployed fallback configuration.                                        |
| AT-ROUTE-03    | Component + E2E      | Unknown routes render an accessible 404 with a role-safe recovery action.                                                                                  |
| AT-ROUTE-04    | E2E                  | Back/forward navigation restores URL-backed filters, tabs, page, and date range without duplicating mutations.                                             |
| AT-ROUTE-05    | Component            | Route changes set document title, move focus to the page heading, and announce asynchronous route errors.                                                  |
| AT-CONTRACT-01 | Contract             | The approved OpenAPI document parses as OpenAPI 3.1, has unique operation IDs, resolvable references, examples, and no lint errors at the agreed severity. |
| AT-CONTRACT-02 | Contract             | Generated client types compile under strict TypeScript and no handwritten API type duplicates a contract schema.                                           |
| AT-CONTRACT-03 | Contract             | Every frontend-consumed operation has a typed MSW handler covering success and its documented error variants.                                              |
| AT-CONTRACT-04 | Contract + CI        | A breaking contract change fails CI until the generated client, mocks, fixtures, and affected tests are updated.                                           |
| AT-E2E-01      | E2E                  | Student signs in, opens an assessment, uploads a valid fictional file, submits once, and receives the same durable receipt after reload.                   |
| AT-E2E-02      | E2E                  | Faculty reviews that fictional submission, saves/publishes valid feedback and marks, and the student sees the published result only.                       |
| AT-E2E-03      | E2E                  | Faculty publishes an assessment using a service-returned eligible scheduler recommendation; enrolled students then see the authoritative deadline.         |
| AT-E2E-04      | E2E                  | Admin publishes a campus event and an eligible student sees its notification/deep link within the measured integration window.                             |
| AT-E2E-05      | E2E                  | A changed appearance/dashboard preference persists across reload and a second authenticated session for the same fictional user.                           |
| AT-E2E-06      | E2E                  | Scheduler and risk endpoints each demonstrate normal, insufficient-data, stale/expired, and unavailable UI states without client inference.                |

## Academic workflows

| ID             | Level            | Acceptance condition                                                                                                                           |
| -------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| AT-ACADEMIC-01 | Component + E2E  | Student course list/detail shows only enrolled sections, preserves term filters in the URL, and handles no-course and stale-data states.       |
| AT-ACADEMIC-02 | Component + E2E  | Authorized resources open/download with semantic labels; expired or forbidden files show a safe recovery state.                                |
| AT-ACADEMIC-03 | Component + E2E  | Assessment list/detail communicates status, authoritative due instant, late policy, submission state, and allowed actions without color alone. |
| AT-ACADEMIC-04 | Component + E2E  | Grade view distinguishes draft/unreleased from published grades and does not calculate an unapproved aggregate locally.                        |
| AT-ACADEMIC-05 | Component        | Quiz-record UI renders the approved non-live quiz model, result visibility, and empty/error states; it does not imply a timed quiz engine.     |
| AT-SUBMIT-01   | Unit + Component | Client validation accepts only documented file count/type/size rules and explains every rejection before upload.                               |
| AT-SUBMIT-02   | Component + E2E  | Upload shows progress, supports cancel and retry, and keeps the rest of the form intact after a recoverable failure.                           |
| AT-SUBMIT-03   | E2E              | Double-click, retry, and network replay use idempotency so one logical submission and receipt are created.                                     |
| AT-SUBMIT-04   | Component + E2E  | Closed, late, resubmission, and grace-period decisions come from the server and are presented with the permitted next action.                  |
| AT-SUBMIT-05   | Component        | A session expiry during upload/submission prevents silent loss and provides the approved re-authentication/retry path.                         |
| AT-SUBMIT-06   | Component + E2E  | A 409 version conflict preserves the selected file metadata and explains whether to reload or submit a new version.                            |
| AT-SUBMIT-07   | E2E              | Receipt contains submission ID, server timestamp, file metadata, attempt/version, and persists after reload.                                   |
| AT-SUBMIT-08   | Component + E2E  | Preview/download is authorized, keyboard operable, and has a safe fallback for unsupported or unavailable files.                               |
| AT-FACULTY-01  | Component + E2E  | Faculty sees only assigned courses/sections and cannot discover or deep-link into an unassigned roster.                                        |
| AT-FACULTY-02  | Component + E2E  | Resource create/edit/archive validates fields, reports upload state, confirms destructive scope, and refreshes affected queries.               |
| AT-FACULTY-03  | Component + E2E  | Assessment draft/edit preserves values on error, separates save from publish, and displays authoritative publication state.                    |
| AT-FACULTY-04  | Component        | Faculty roster exposes only approved student fields and provides accessible large-list search/filter behavior.                                 |
| AT-FACULTY-05  | Component + E2E  | Submission queue filters and pagination are URL-backed and include missing/late/status states.                                                 |
| AT-FACULTY-06  | Unit + Component | Marks obey contract bounds/precision, feedback errors are inline, and draft save never appears published.                                      |
| AT-FACULTY-07  | E2E              | Concurrent grading returns 409, preserves the faculty draft, shows the newer server version, and supports an explicit resolution path.         |
| AT-ADMIN-01    | Component + E2E  | User administration supports approved create/edit/status flows with validation and never exposes secrets or reset tokens.                      |
| AT-ADMIN-02    | Component + E2E  | Departments, programs, terms, and courses use explicit approved endpoints, archive semantics, and dependency-aware conflict messages.          |
| AT-ADMIN-03    | Component + E2E  | Section, enrollment, and faculty-assignment changes show exact scope and reject invalid or duplicate relationships.                            |
| AT-ADMIN-04    | Component + E2E  | Timetable conflicts and authoritative timezone are server-provided and rendered without client scheduling logic.                               |
| AT-ADMIN-05    | Component        | Institution settings use capability-gated fields, confirmation for high-impact changes, and accessible audit/context copy.                     |
| AT-ADMIN-06    | Component + E2E  | Reports display only approved aggregate metrics, as-of time and empty/stale/error states; no private row data leaks.                           |
| AT-CALENDAR-01 | Unit + Component | Calendar and chronological list render the same authoritative events with locale/timezone-safe labels.                                         |
| AT-CALENDAR-02 | Component + E2E  | Month/range/filter selection is URL-backed and keyboard accessible; mobile has a complete non-grid alternative.                                |
| AT-CALENDAR-03 | Component        | Overlapping items, all-day/date-only items, cancelled items, and missing locations remain distinguishable without color alone.                 |
| AT-CALENDAR-04 | E2E              | Deadline or timetable changes invalidate relevant views and never leave a silently stale optimistic date.                                      |

## Scheduler, risk, rewards, studio, campus, and notifications

| ID           | Level                | Acceptance condition                                                                                                                  |
| ------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| AT-SCHED-01  | Contract + Component | A faculty request submits the approved input identifiers and renders the returned 14-day candidate window without recomputing scores. |
| AT-SCHED-02  | Component            | The top three eligible dates preserve server rank, score unit, reasons, and timezone, with a text-first comparison.                   |
| AT-SCHED-03  | Component            | Candidate states unknown, ineligible, overloaded, unavailable, and eligible are text-labelled and have documented actions.            |
| AT-SCHED-04  | Component            | Empty recommendations explain why and offer only approved retry, change-input, or manual-date actions.                                |
| AT-SCHED-05  | E2E                  | Choosing a recommendation records its candidate ID/version and publishes only after server revalidation.                              |
| AT-SCHED-06  | E2E                  | Expired recommendation receives a clear conflict, retains assessment form values, and requests fresh results.                         |
| AT-SCHED-07  | Component + E2E      | Manual override requires the approved reason, clearly labels the override, and does not falsify an optimal score.                     |
| AT-SCHED-08  | Component            | Service timeout/unavailability is distinguishable from “no eligible date” and never fabricates fallback recommendations.              |
| AT-SCHED-09  | Unit + Component     | Date labels respect institution timezone and the server-provided score unit/threshold metadata.                                       |
| AT-SCHED-10  | Contract             | Changing opaque scheduler weights or implementation requires no frontend code change when the response schema is unchanged.           |
| AT-RISK-01   | Component + E2E      | Faculty sees risk only for authorized students/sections; student sees only the approved self-insight surface.                         |
| AT-RISK-02   | Component            | Low, Medium, High, and Unknown include text, evidence, as-of time, model version, and trend when provided.                            |
| AT-RISK-03   | Component            | Insufficient-data, stale, unavailable, and partial-evidence states are distinct and contain no invented explanation.                  |
| AT-RISK-04   | Component            | Copy is supportive and non-diagnostic, avoids deterministic claims, and includes the approved help/escalation path.                   |
| AT-RISK-05   | Contract + Unit      | UI consumes service labels/evidence verbatim through typed mappings and contains no thresholds or classifier logic.                   |
| AT-RISK-06   | E2E                  | Unauthorized object IDs return a non-disclosing forbidden/not-found state and no cached prior-user evidence appears.                  |
| AT-RISK-07   | Manual + Component   | Screen-reader and keyboard review can reach label, evidence, trend, stale state, and help actions in a logical order.                 |
| AT-REWARD-01 | Contract + Component | Level, points, streak, and achievements render only from the unified reward profile and documented reward events.                     |
| AT-REWARD-02 | E2E                  | A server-approved meaningful action may return one idempotent reward event; refresh/retry does not duplicate it.                      |
| AT-REWARD-03 | Component            | No reward displays for passive login unless the approved contract explicitly returns it; deductions are never calculated locally.     |
| AT-REWARD-04 | Component            | Celebration is restrained, dismissible, reduced-motion safe, and the underlying outcome remains readable without animation.           |
| AT-STUDIO-01 | Component + E2E      | Personal Studio data is private to the signed-in student and absent from faculty/admin routes and caches.                             |
| AT-STUDIO-02 | Component            | Academic deadlines are read-only and visually distinct from editable private tasks.                                                   |
| AT-STUDIO-03 | Component + E2E      | Task create/edit/complete/archive validates input, handles conflict/error, and persists after reload.                                 |
| AT-STUDIO-04 | Component            | Reordering has pointer and keyboard controls, announces movement, and persists the returned order/version.                            |
| AT-STUDIO-05 | Component            | Habit tracking and 90-day heatmap include a readable table/list alternative, labels, and no color-only meaning.                       |
| AT-STUDIO-06 | Component + E2E      | Goal and skill progress validates approved units and persists server-returned values without inferred productivity.                   |
| AT-STUDIO-07 | Component            | Empty, first-use, partial, stale, and service-error states preserve access to unaffected Studio modules.                              |
| AT-CAMPUS-01 | Component + E2E      | Admin can create an event with the minimum documented required fields and inline accessible validation.                               |
| AT-CAMPUS-02 | Component            | Poster validation, progress, preview, replacement, cancellation, and upload error recovery follow the upload contract.                |
| AT-CAMPUS-03 | E2E                  | Preview matches published content/audience; publish requires explicit confirmation and returns authoritative status/time.             |
| AT-CAMPUS-04 | Component + E2E      | Edit, cancel, and archive show downstream notification implications and handle version conflicts.                                     |
| AT-CAMPUS-05 | Component + E2E      | Student feed supports audience/category/upcoming/past filters, details, empty states, and accessible poster alternatives.             |
| AT-CAMPUS-06 | Component            | Pending notification delivery is labelled as pending and is never reported as delivered before server confirmation.                   |
| AT-NOTIFY-01 | Component            | Bell summary exposes unread count with an accessible name and handles zero, capped, stale, and error states.                          |
| AT-NOTIFY-02 | Component + E2E      | Notification page groups Academic and Campus items, paginates, and retains filters in the URL.                                        |
| AT-NOTIFY-03 | Component + E2E      | Mark-read and mark-all are reversible on failure, idempotent, and update summary/list caches consistently.                            |
| AT-NOTIFY-04 | E2E                  | Campus publication notification deep-links to the authorized event; deleted/expired targets show a safe fallback.                     |
| AT-NOTIFY-05 | E2E                  | Reminder fixtures appear only for unsubmitted work at approved 5-day and 2-day policy points, based on server events.                 |
| AT-NOTIFY-06 | Component            | Refresh/polling follows the approved strategy, pauses when appropriate, and avoids duplicate items or announcements.                  |
| AT-NOTIFY-07 | Contract + Component | Unknown future notification types render a safe generic item without breaking the page or exposing raw payloads.                      |

## Preferences, dashboards, and usability outcomes

| ID              | Level                | Acceptance condition                                                                                                                                                        |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AT-PREF-01      | Unit + Component     | Four approved accent themes map through semantic tokens and meet the documented contrast pairs.                                                                             |
| AT-PREF-02      | Component + E2E      | Light, dark, and system modes preview immediately and persist through the approved preference adapter.                                                                      |
| AT-PREF-03      | Component            | High-contrast mode strengthens required boundaries/focus without hiding content or relying on browser zoom.                                                                 |
| AT-PREF-04      | Component            | Font-scale choices reflow at 320 CSS px equivalent without clipping, overlap, or loss of controls.                                                                          |
| AT-PREF-05      | Component            | Reduced-motion preference removes nonessential movement and supplies equivalent static feedback.                                                                            |
| AT-PREF-06      | Component            | Reset/default action states its scope, confirms when destructive, and restores the documented token defaults.                                                               |
| AT-PREF-07      | E2E                  | Server preference version conflict preserves the local choice and offers explicit reload/overwrite behavior defined by DEC-012.                                             |
| AT-PREF-08      | E2E                  | Approved non-sensitive appearance may apply before auth without exposing prior-user identity or dashboard data.                                                             |
| AT-DASH-01      | Component + E2E      | Student dashboard uses approved metrics, deadlines and private widgets with as-of, loading, empty, stale, and error states.                                                 |
| AT-DASH-02      | Component + E2E      | Faculty dashboard is limited to assigned teaching scope and approved workload/risk summaries.                                                                               |
| AT-DASH-03      | Component + E2E      | Admin dashboard contains institution-level approved aggregates and no client-fabricated totals.                                                                             |
| AT-DASH-04      | Component + E2E      | Widget hide/show/order changes are keyboard operable, persisted, and recover from conflict.                                                                                 |
| AT-DASH-05      | Contract + Component | Every metric has an approved definition, unit, date range, as-of time, and accessible table/text equivalent.                                                                |
| AT-USABILITY-01 | Manual evidence      | With a prepared fictional event and trained admin, median observed create-preview-publish time is under two minutes; sample, method, failures, and timestamps are retained. |
| AT-USABILITY-02 | Manual evidence      | SUS is administered to the approved representative participant set; raw consented responses and standard calculation support a score of at least 70 without invented data.  |

## Accessibility, responsiveness, forms, and shared states

| ID          | Level              | Acceptance condition                                                                                                                 |
| ----------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| AT-A11Y-01  | Automated + manual | Pages use one descriptive H1, logical landmarks/headings, semantic controls, and meaningful link/button names.                       |
| AT-A11Y-02  | Manual + E2E       | All core workflows complete keyboard-only with visible focus, no traps, logical order, and skip navigation.                          |
| AT-A11Y-03  | Component          | Dialogs, menus, sheets, tooltips, toasts, and popovers manage focus and accessible names per their primitives.                       |
| AT-A11Y-04  | Automated + manual | Text, controls, charts, focus indicators, and states meet WCAG 2.2 AA contrast and never rely on color alone.                        |
| AT-A11Y-05  | Component          | Forms associate labels/instructions/errors, announce invalid submission, and move focus to the first invalid field or summary.       |
| AT-A11Y-06  | Manual             | At 200% zoom and 320 CSS px equivalent, content reflows without two-dimensional scrolling except documented data tables.             |
| AT-A11Y-07  | Component + manual | Status updates, upload progress, saves, errors, and route changes are announced without duplicate or disruptive live regions.        |
| AT-A11Y-08  | Component + manual | Every chart has a title, textual takeaway, units, keyboard-safe tooltip if present, and complete table/list equivalent.              |
| AT-A11Y-09  | Manual             | Core student, faculty, and admin journeys receive screen-reader smoke tests on the agreed browser/AT pairs.                          |
| AT-A11Y-10  | Component          | Touch targets, orientation, drag alternatives, timeout handling, and authentication interactions meet relevant WCAG 2.2 AA criteria. |
| AT-RESP-01  | Visual + E2E       | The shell and component showcase pass agreed desktop, tablet, and mobile viewports in every theme/mode.                              |
| AT-RESP-02  | Visual + E2E       | Student academic and submission routes retain content hierarchy and primary actions without horizontal page overflow.                |
| AT-RESP-03  | Visual + E2E       | Faculty queues, grading, and scheduler provide mobile list/stack alternatives to dense tables.                                       |
| AT-RESP-04  | Visual + E2E       | Admin management tables expose priority columns, filters, row actions, and a usable narrow-screen pattern.                           |
| AT-RESP-05  | Visual + E2E       | Dashboards adapt widget count/order without unreadable miniatures or content-driven layout shift.                                    |
| AT-RESP-06  | Visual + E2E       | Calendar, heatmap, and charts have complete narrow-screen nonvisual/list alternatives.                                               |
| AT-RESP-07  | E2E                | Virtual keyboard, safe-area, long labels, 200% text, and localized number/date lengths do not obscure form controls.                 |
| AT-FORM-01  | Component          | Required/optional labels, descriptions, constraints, and examples are present before input.                                          |
| AT-FORM-02  | Component          | Client and server validation map to specific fields or a focusable summary without losing entered data.                              |
| AT-FORM-03  | Component          | Submit buttons prevent accidental duplicates while retaining an announced in-progress state and cancel behavior where safe.          |
| AT-FORM-04  | Component          | Unsaved-change navigation protection appears only when needed and states what will be lost.                                          |
| AT-FORM-05  | Component          | Success feedback identifies what changed and the next action; it is not conveyed by a disappearing toast alone.                      |
| AT-FORM-06  | Component          | Destructive/archive actions name the target and consequences, require the approved confirmation, and recover from conflict.          |
| AT-STATE-01 | Component          | Every data surface has skeleton/loading, empty, error, retry, stale/as-of, success, and permission variants as applicable.           |
| AT-STATE-02 | Component          | Loading placeholders reserve approximate layout and are disabled under reduced motion where shimmer is nonessential.                 |
| AT-STATE-03 | Component          | Empty states distinguish first-use, no-filter-results, and no-permission without inventing records.                                  |
| AT-STATE-04 | Component          | Retry targets only the failed operation and does not reset unrelated successful content or form state.                               |
| AT-STATE-05 | Component          | Optimistic updates are used only for approved reversible low-risk actions and roll back visibly on failure.                          |
| AT-STATE-06 | Component          | Session expiry, offline/network, 403, 404, 409, 422, 429, and 5xx errors have normalized user-safe treatments.                       |
| AT-STATE-07 | Component          | Cancellation and superseded requests do not surface stale errors or overwrite newer results.                                         |
| AT-STATE-08 | Component + E2E    | Query invalidation updates all affected views without full reload or cross-user cache leakage.                                       |

## Security, demo separation, time, and architecture

| ID         | Level              | Acceptance condition                                                                                                                   |
| ---------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| AT-SEC-01  | Unit + E2E         | Session credentials use the approved secure mechanism; tokens/secrets never enter URLs, logs, fixtures, or persistent browser storage. |
| AT-SEC-02  | Unit + Component   | CSRF header/cookie behavior is present on state-changing requests and failure is normalized safely.                                    |
| AT-SEC-03  | Component + E2E    | Route hiding is not treated as authorization; forbidden object access returns a non-disclosing server response.                        |
| AT-SEC-04  | E2E                | Logout/user switch cancels requests and removes all user-scoped caches, drafts, notifications, and downloaded object URLs.             |
| AT-SEC-05  | Contract + E2E     | File upload/download uses documented authorization, MIME/size checks, filename escaping, expiry, and no executable inline preview.     |
| AT-SEC-06  | Unit + Component   | External/deep links allow only approved schemes/origins and untrusted rich content is sanitized or rendered as plain text.             |
| AT-SEC-07  | Build + manual     | Production headers/policy define CSP, frame protection, referrer policy, and source-map exposure as approved.                          |
| AT-SEC-08  | CI                 | Dependency and secret scans run with an agreed threshold and documented exception process.                                             |
| AT-SEC-09  | Manual + automated | Error and telemetry payloads exclude grades, private notes, file contents, tokens, and unnecessary student identifiers.                |
| AT-DEMO-01 | Build              | Demo and production use explicit build/runtime configuration; production fails closed when required API settings are absent.           |
| AT-DEMO-02 | Build + E2E        | MSW, demo role switch, reset controls, and fictional seed data are absent from the production bundle/UI.                               |
| AT-DEMO-03 | E2E                | Demo mode visibly labels fictional data and provides deterministic reset without contacting production services.                       |
| AT-DEMO-04 | Contract           | Demo handlers conform to approved schemas and model documented latency/error/conflict states.                                          |
| AT-DEMO-05 | E2E                | Switching demo users clears scoped state exactly like real logout and never shows the previous persona’s private data.                 |
| AT-TIME-01 | Unit               | Instants are parsed as timezone-aware values and displayed in the institution/user timezone according to the approved policy.          |
| AT-TIME-02 | Unit               | Date-only academic values do not shift a day across UTC offsets or daylight-saving boundaries.                                         |
| AT-TIME-03 | Unit + Component   | Due dates include timezone context where ambiguity matters and relative labels never replace the exact instant.                        |
| AT-TIME-04 | Unit               | Locale formatting covers dates, times, durations, decimals, percentages, and score units without manual concatenation.                 |
| AT-TIME-05 | Unit + Component   | Boundary cases include midnight, term boundaries, leap day, DST transitions where applicable, and server clock skew.                   |
| AT-TIME-06 | E2E                | A fixed test clock makes reminders, overdue labels, scheduler expiry, and “today” deterministic.                                       |
| AT-ARCH-01 | Static + CI        | Feature modules obey import boundaries and reach HTTP only through approved API adapters/query options.                                |
| AT-ARCH-02 | Static             | No frontend module contains scheduler weights, risk classifiers, grade aggregation, reward grants, or reminder decision logic.         |
| AT-ARCH-03 | Static + review    | Shared UI remains domain-agnostic; feature components do not bypass centralized tokens or duplicate primitives.                        |
| AT-ARCH-04 | Build              | Environment access is centralized, schema validated, and contains no client secret or undocumented production fallback.                |

## Quality, performance, observability, and documentation

| ID            | Level             | Acceptance condition                                                                                                                |
| ------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| AT-QUALITY-01 | CI                | Dependency install is reproducible from the committed lockfile and supported runtime version.                                       |
| AT-QUALITY-02 | CI                | Lint completes with no errors under the approved configuration.                                                                     |
| AT-QUALITY-03 | CI                | Strict TypeScript typecheck completes with no errors and no unjustified `any`.                                                      |
| AT-QUALITY-04 | CI                | Unit/component/contract tests pass with deterministic isolation and no unexpected console/network errors.                           |
| AT-QUALITY-05 | CI                | Production build completes and contains no demo-only code, source secrets, or oversized unreviewed chunks.                          |
| AT-QUALITY-06 | CI + E2E          | Required Playwright journeys pass in the agreed Chromium, Firefox, and WebKit matrix.                                               |
| AT-QUALITY-07 | Manual evidence   | Desktop/mobile visual inspection, keyboard smoke test, and known limitation report accompany each completed feature task.           |
| AT-PERF-01    | Build             | Role routes and heavy charts/editors are lazy-loaded; no role downloads another role’s feature bundle eagerly.                      |
| AT-PERF-02    | Trace + CI        | Agreed LCP, INP, CLS, route-load, and JS/CSS budget thresholds are measured on named hardware/network profiles.                     |
| AT-PERF-03    | Component + trace | Large rosters, submissions, notifications, and admin tables use server pagination or measured virtualization.                       |
| AT-PERF-04    | Visual + trace    | Posters/images declare dimensions, use appropriate formats/sizes, and do not create material layout shift.                          |
| AT-PERF-05    | CI                | Performance/bundle regression over the approved tolerance fails CI or requires a recorded exception.                                |
| AT-OBS-01     | Component         | Root and route error boundaries provide recovery, reference/request ID where available, and privacy-safe copy.                      |
| AT-OBS-02     | Unit + contract   | Normalized errors retain status/code/request ID for diagnostics without exposing raw server payloads to users.                      |
| AT-OBS-03     | Unit              | Telemetry adapter redacts disallowed fields and is disabled or redirected in test/demo as documented.                               |
| AT-OBS-04     | Build + manual    | Production source-map upload/exposure follows the approved policy and has a verified incident-debug path.                           |
| AT-DOC-01     | Review            | Setup documentation reproduces install, environment validation, demo, tests, build, and local run from a clean checkout.            |
| AT-DOC-02     | Review            | API integration guide states contract generation, auth/CSRF, uploads, errors, pagination, time, concurrency, and mock rules.        |
| AT-DOC-03     | Review            | Release report lists changed files, executed checks with actual results, browser evidence, limitations, and remaining work.         |
| AT-DOC-04     | Review            | FYP evidence index maps each compulsory requirement and proposal success criterion to implementation, tests, and retained evidence. |

## Optional innovation gates

| ID            | Level          | Acceptance condition                                                                                              |
| ------------- | -------------- | ----------------------------------------------------------------------------------------------------------------- |
| AT-SEARCH-01  | Component      | Search/command palette is keyboard operable, labelled, and closed/restored predictably.                           |
| AT-SEARCH-02  | Contract + E2E | Results are server-scoped to role and object permission; unauthorized terms reveal no matching metadata.          |
| AT-SEARCH-03  | Component      | Loading, no-result, partial, error, and stale-index states are explicit.                                          |
| AT-SEARCH-04  | E2E            | Selecting a result opens the canonical authorized route and preserves expected browser history.                   |
| AT-ONBOARD-01 | Component      | Onboarding is role-specific, skippable, and does not block core work.                                             |
| AT-ONBOARD-02 | E2E            | Progress persists/resumes through the approved preference mechanism.                                              |
| AT-ONBOARD-03 | Component      | Returning users are not repeatedly interrupted and can reopen help manually.                                      |
| AT-ONBOARD-04 | Manual         | Keyboard, screen-reader, zoom, and mobile checks pass for every onboarding step.                                  |
| AT-PWA-01     | Build          | Manifest/icons/install criteria pass and clearly identify the EduCentrix environment.                             |
| AT-PWA-02     | E2E            | Offline navigation provides an honest shell/status and never displays stale private records as current.           |
| AT-PWA-03     | Security       | Service worker does not cache authenticated API responses, uploads, grades, risk evidence, or user-specific HTML. |
| AT-PWA-04     | E2E            | Academic mutations are not silently queued; offline submission explains that connectivity is required.            |
| AT-PWA-05     | E2E            | Update lifecycle is announced and does not discard in-progress forms.                                             |
| AT-PWA-06     | Build + E2E    | Production service worker and development MSW do not intercept or shadow each other.                              |
| AT-3D-01      | Component      | 3D appears only on the approved non-task-critical surface and adds no required information.                       |
| AT-3D-02      | Component      | Reduced-motion renders an equivalent static composition with no continuous movement.                              |
| AT-3D-03      | E2E            | No-WebGL/failure path renders the static fallback and retains all controls/content.                               |
| AT-3D-04      | Trace          | Asset, CPU/GPU, and interaction budgets meet approved thresholds on target mobile hardware.                       |
| AT-3D-05      | Manual         | Keyboard, screen reader, contrast, zoom, and touch behavior remain unaffected.                                    |
| AT-FOCUS-01   | Component      | Focus timer has explicit start/pause/reset, accessible announcements, and reduced-motion behavior.                |
| AT-FOCUS-02   | E2E            | Timer state follows the approved private persistence policy across navigation/reload.                             |
| AT-FOCUS-03   | Component      | Timer never infers productivity, grants rewards, or modifies academic records without an approved server event.   |
| AT-EXPORT-01  | Contract + E2E | Export contains only authorized events with correct timezone and stable identifiers.                              |
| AT-EXPORT-02  | Unit           | ICS escaping, date-only values, recurrence/updates, and Unicode labels parse in the agreed validator.             |
| AT-EXPORT-03  | E2E            | Cancelled/changed events publish the approved update semantics rather than duplicate entries.                     |
| AT-EXPORT-04  | Security       | Export URL/file uses documented authorization and does not expose a reusable secret.                              |
| AT-AUDIT-01   | E2E            | Only authorized administrators can open role and audit surfaces.                                                  |
| AT-AUDIT-02   | Component      | Role editor defaults safely, previews effective permissions, and confirms high-impact changes.                    |
| AT-AUDIT-03   | Contract + E2E | Concurrent role change conflicts preserve intent and require explicit refresh/resolution.                         |
| AT-AUDIT-04   | Component      | Audit events are immutable, filterable, timestamped, actor-attributed, and show approved redaction.               |
| AT-AUDIT-05   | Security       | Audit views do not expose secrets, full private payloads, or unauthorized before/after values.                    |
| AT-INSIGHT-01 | Contract       | Every richer insight field has approved provenance, population, unit, time window, and ethics/privacy owner.      |
| AT-INSIGHT-02 | Component      | Insight copy communicates uncertainty and does not prescribe punitive or deterministic action.                    |
| AT-INSIGHT-03 | Component      | Missing, stale, biased/unavailable, and withdrawn-consent states are explicitly supported where policy requires.  |
| AT-INSIGHT-04 | E2E + review   | Role scope, consent/policy constraints, evidence access, and escalation actions pass privacy and ethics review.   |

## Release evidence rule

A backlog item may move from **Proposed** to **Done** only when all of its referenced IDs have recorded results. Automated checks must link to CI output; manual checks must name viewport/browser/assistive technology and reviewer; usability success criteria must retain the approved study evidence. “Not run,” “blocked,” and “not applicable” are valid reported states but never count as a pass.
