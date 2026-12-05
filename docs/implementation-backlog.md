# Frontend Implementation Backlog

> Execution status and phase ordering are maintained in [`frontend-completion-backlog.md`](frontend-completion-backlog.md). This document remains the canonical task/dependency/acceptance-test catalogue.

## Backlog rules

- Status is **Proposed** for every item; no application feature has been implemented.
- Work starts only after its listed contract decisions and dependencies are approved.
- A task is complete only when its acceptance tests run successfully, the application is inspected at desktop and mobile sizes, and changed files plus limitations are reported.
- Backend and AI owners implement their services. Frontend tasks may create typed adapters, MSW fixtures, contract tests, and UI states only.

## Milestone 0 Contract and planning approval

| Task   | Scope | Dependencies | Deliverables and completion criteria                                                                                                                                                                                                                       | Tests/evidence                                               |
| ------ | ----- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| FE-001 | PROD  | None         | Resolve DEC-001 through DEC-020; replace the proposed YAML with a team-approved OpenAPI 3.1 contract; select contract-generation and breaking-change tools; record ADRs for auth, uploads, errors, time, concurrency, demo mode, and repository placement. | AT-CONTRACT-01 through AT-CONTRACT-04; approved decision log |

## Milestone 1 Foundation shell and appearance

| Task   | Scope      | Dependencies           | Deliverables and completion criteria                                                                                                                                                                                                     | Tests/evidence                                                               |
| ------ | ---------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| FE-002 | PROD       | FE-001                 | Scaffold React/Vite strict TypeScript; pin package versions and lockfile; configure Tailwind, React Router, Vitest, Testing Library, Playwright, ESLint, build scripts, import boundaries, and CI. Preserve planning documents.          | AT-QUALITY-01 through AT-QUALITY-05, AT-ARCH-01                              |
| FE-003 | FYP + PROD | FE-002                 | Implement centralized Academic Modernism tokens, four accent themes, light/dark/system, high contrast, font scale, reduced motion, shadcn primitives, and a development component showcase with state matrices and edge cases.           | AT-PREF-01 through AT-PREF-06, AT-A11Y-04, AT-RESP-01                        |
| FE-004 | FYP + PROD | FE-002, FE-003, FE-005 | Implement route metadata, session/role layouts, responsive shell, authorized desktop/mobile navigation, breadcrumbs, page headers, lazy boundaries, 403/404/fatal routes, and deep-link fallback.                                        | AT-ROLE-01, AT-ROUTE-01 through AT-ROUTE-05, AT-RESP suite                   |
| FE-005 | FYP + PROD | FE-001, FE-002         | Generate contract types; implement Axios adapter, error normalization, Query provider, session/auth lifecycle, CSRF handling, logout cleanup, MSW typed handlers, deterministic fixtures/store/reset/clock, and explicit mock/API modes. | AT-AUTH suite, AT-CONTRACT suite, AT-DEMO suite, AT-SEC-01 through AT-SEC-04 |

## Milestone 2 Student academic core

| Task   | Scope      | Dependencies   | Deliverables and completion criteria                                                                                                                                                                                | Tests/evidence                                       |
| ------ | ---------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| FE-100 | FYP        | FE-004, FE-005 | Student dashboard foundation, course list/detail, resources, assessment lists/details, quiz-record views, grades, empty/stale/error states, and role-scoped deep links.                                             | AT-ACADEMIC-01 through AT-ACADEMIC-05, AT-DASH-01    |
| FE-130 | FYP + PROD | FE-100         | File selection/validation, upload progress/cancel/retry, assessment submission, idempotency, durable receipt, allowed resubmission, late/closed/session-expired/conflict behavior, and authorized preview/download. | AT-SUBMIT-01 through AT-SUBMIT-08, AT-SEC-05         |
| FE-150 | FYP + PROD | FE-100, PE-005 | Student/faculty/admin calendars, chronological deadline view, timetable, range URLs, timezone-safe formatting, and accessible mobile alternatives.                                                                  | AT-CALENDAR-01 through AT-CALENDAR-04, AT-TIME suite |

## Milestone 3 Faculty academic core and scheduler

| Task   | Scope      | Dependencies                     | Deliverables and completion criteria                                                                                                                                                                                            | Tests/evidence                                                      |
| ------ | ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| FE-110 | FYP        | FE-004, FE-005, FE-100           | Faculty dashboard foundation, assigned courses/sections, roster, resource management, assessment draft/edit/detail/publish, and scoped permission states.                                                                       | AT-FACULTY-01 through AT-FACULTY-04, AT-DASH-02                     |
| FE-140 | FYP + PROD | FE-110, FE-130                   | Submission queue/review, file inspection, marks validation, draft grade, feedback publication, gradebook, missing submissions, 409 concurrency resolution, and quiz-record grading.                                             | AT-FACULTY-05 through AT-FACULTY-07, AT-ACADEMIC-04, AT-ACADEMIC-05 |
| FE-200 | FYP        | FE-110, FE-150, approved DEC-007 | Scheduler request and 14-day result, top three ranked dates, score unit/threshold, reasons, unknown/ineligible/overloaded/unavailable states, explicit override, expiry, and publish-time revalidation. UI performs no scoring. | AT-SCHED-01 through AT-SCHED-10                                     |

## Milestone 4 Administration campus and notifications

| Task   | Scope      | Dependencies                     | Deliverables and completion criteria                                                                                                                                                                                           | Tests/evidence                                          |
| ------ | ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| FE-120 | FYP        | FE-004, FE-005                   | Admin dashboard foundation; users; departments; programs; terms; courses; sections; enrollments; faculty assignment; timetable; institution settings; aggregate reports; safe archive/conflict states.                         | AT-ADMIN-01 through AT-ADMIN-06, AT-DASH-03, AT-DASH-05 |
| FE-320 | FYP        | FE-120, FE-130, approved DEC-010 | Campus workspace, minimal event form, poster upload, preview, publish, edit, cancel, archive, audience/category filters, upcoming/past feeds, details, and pending-delivery state.                                             | AT-CAMPUS-01 through AT-CAMPUS-06, AT-USABILITY-01      |
| FE-330 | FYP + PROD | FE-100, FE-320, approved DEC-011 | Notification bell summary and page, Academic/Campus grouping, unread/read/mark-all, pagination, refresh strategy, deep links, deleted-target fallback, campus publication fixtures, and 5/2-day unsubmitted reminder fixtures. | AT-NOTIFY-01 through AT-NOTIFY-07                       |

## Milestone 5 Risk Personal Studio rewards and dashboards

| Task   | Scope      | Dependencies                                   | Deliverables and completion criteria                                                                                                                                                                        | Tests/evidence                            |
| ------ | ---------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| FE-210 | FYP        | FE-100, FE-110, FE-140, approved DEC-008       | Faculty scoped risk list/detail and student-safe own insights; Low/Medium/High/Unknown, evidence, trend, as-of/version, insufficient/stale/unavailable, supportive copy, and no client classification.      | AT-RISK-01 through AT-RISK-07             |
| FE-300 | FYP        | FE-100, FE-150, approved DEC-013               | Personal Studio overview, private planner, read-only academic items, task CRUD, keyboard reordering alternative, habits and 90-day heatmap/table, goals, skills, reload persistence, and privacy isolation. | AT-STUDIO-01 through AT-STUDIO-07         |
| FE-310 | FYP        | FE-130, FE-300, approved DEC-009               | Unified reward profile, level progress, streaks, achievements, and server-returned reward events after meaningful actions. UI never calculates or grants rewards.                                           | AT-REWARD-01 through AT-REWARD-04         |
| FE-340 | FYP + PROD | FE-003, FE-005, approved DEC-012               | Preference adapter, immediate preview, persisted server state, conflict handling, pre-auth non-sensitive appearance, widget controls, reset/defaults, and cross-session reload.                             | AT-PREF-01 through AT-PREF-08             |
| FE-350 | FYP + PROD | FE-100, FE-110, FE-120, FE-210, FE-310, FE-340 | Final student/faculty/admin dashboards, approved metric definitions, accessible charts/tables, widget customization, as-of and stale states, and no client-fabricated aggregation.                          | AT-DASH-01 through AT-DASH-05, AT-A11Y-08 |

## Milestone 6 Production hardening

| Task   | Scope               | Dependencies                   | Deliverables and completion criteria                                                                                                                                     | Tests/evidence                                 |
| ------ | ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| PE-001 | PROD                | Continuous; final after FE-350 | WCAG 2.2 AA audit and fixes for semantics, keyboard, focus, dialogs, forms, charts, zoom/reflow, contrast, motion, touch, and screen-reader workflows.                   | AT-A11Y-01 through AT-A11Y-10, AT-RESP suite   |
| PE-002 | PROD                | FE-005 and each data feature   | Privacy and security review: route/object leaks, storage, cache cleanup, URL validation, sanitization, CSP, dependencies, logs, file access, and error redaction.        | AT-SEC-01 through AT-SEC-09                    |
| PE-003 | PROD                | FE-002 and continuous          | Maintain unit/component/contract/integration/E2E suites, deterministic fixtures, test isolation, CI, and browser evidence.                                               | AT-QUALITY-01 through AT-QUALITY-07            |
| PE-004 | PROD                | Feature-complete routes        | Route lazy-loading, large-list strategy, chart/editor loading, image sizing, Web Vitals and bundle measurement, regression budgets.                                      | AT-PERF-01 through AT-PERF-05                  |
| PE-005 | PROD                | FE-001                         | Central date/time/number formatting; institution timezone and locale; date-only safety; boundary tests.                                                                  | AT-TIME-01 through AT-TIME-06                  |
| PE-006 | PROD                | FE-005                         | Separate demo and production configuration/build; exclude MSW/demo role switch from production; visible fictional-data label and reset in demo.                          | AT-DEMO-01 through AT-DEMO-05                  |
| PE-007 | PROD                | FE-005 and continuous          | Shared loading/empty/error/retry/stale/success/permission/session-expired patterns; form preservation, cancellation, duplicate-submit prevention, and conflict recovery. | AT-STATE-01 through AT-STATE-08, AT-FORM suite |
| PE-008 | PROD                | FE-005                         | Error boundary diagnostics, request-ID support, privacy-safe telemetry interface, and production source-map policy.                                                      | AT-OBS-01 through AT-OBS-04                    |
| PE-009 | PROD + FYP evidence | All compulsory features        | Setup/demo/deploy/contract/test docs, known gaps, FYP evidence checklist, consented campus publish timing study, and SUS worksheet/calculation from real responses only. | AT-DOC suite, AT-USABILITY-01, AT-USABILITY-02 |

## Milestone 7 Integration and evidence

| Task   | Scope      | Dependencies                        | Deliverables and completion criteria                                                                                                                                                                                                                                                                                                          | Tests/evidence                                     |
| ------ | ---------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| FE-900 | FYP + PROD | All compulsory and production tasks | Integrate approved real API with test accounts and fictional/non-sensitive data; verify cross-role student submission/faculty grade, faculty publish/student visibility, admin campus/student notification, preferences, risk/scheduler service states, and production deployment fallback. Report every API mismatch and unverified service. | AT-E2E-01 through AT-E2E-06 plus full quality gate |

## Optional innovations after all gates

| Task   | Scope | Dependencies                                | Completion criteria                                                                                                          | Tests/evidence   |
| ------ | ----- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| OI-001 | OPT   | FE-350, approved search API                 | Role-scoped search/command palette with keyboard flow and authorized deep links.                                             | AT-SEARCH suite  |
| OI-002 | OPT   | FE-004                                      | Role-specific onboarding/help with skip, resume, and no blocking for returning users.                                        | AT-ONBOARD suite |
| OI-003 | OPT   | PE-001, PE-002, PE-004, PE-006              | Installable PWA, public asset cache, offline shell, no private API cache or queued academic mutation, resolved MSW conflict. | AT-PWA suite     |
| OI-004 | OPT   | PE-001, PE-004                              | Lazy 3D art on approved surface, static/no-WebGL/reduced-motion fallback, measured budget.                                   | AT-3D suite      |
| OI-005 | OPT   | FE-300                                      | Private focus timer with explicit controls and no fabricated productivity judgment.                                          | AT-FOCUS suite   |
| OI-006 | OPT   | FE-150, PE-005                              | Authorized calendar export with correct timezone and cancellation updates.                                                   | AT-EXPORT suite  |
| OI-007 | OPT   | FE-120, approved backend capabilities/audit | Advanced role editor and audit viewer with safe defaults and immutable event details.                                        | AT-AUDIT suite   |
| OI-008 | OPT   | FE-210, approved ethics/policy              | Richer workload/intervention insights using approved fields only.                                                            | AT-INSIGHT suite |

## Suggested milestone order

1. M0 Contract and decision approval.
2. M1 Foundation, appearance, auth, API/MSW, and shell.
3. M2 Student academic vertical slice.
4. M3 Faculty assessment, grading, and scheduler.
5. M4 Administration, campus, and notifications.
6. M5 Risk, Personal Studio, rewards, preferences, and completed dashboards.
7. M6 Accessibility, security, performance, QA, and documentation.
8. M7 Real integration, usability evidence, and release readiness.
9. Optional innovations only after the compulsory release candidate is green.
