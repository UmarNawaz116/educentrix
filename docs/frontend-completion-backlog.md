# EduCentrix Frontend Completion Backlog

This is the execution backlog for the frontend-completion program. It complements [`implementation-backlog.md`](implementation-backlog.md), which remains the canonical task and acceptance-test catalogue. This document records the current implementation baseline, ordering, evidence requirements, and the rules that apply to every subsequent frontend phase.

## Governing rules

- The React client owns presentation, typed adapters, MSW fixtures, loading/error states, and interaction evidence. Backend and AI services remain authoritative for authentication, authorization, grades, risk, scheduler scoring, rewards, notifications, and institutional data.
- Liquid Aurora is the current visual source of truth. It extends the existing architecture and must not become a competing design system. Dense academic forms and tables remain opaque, readable, keyboard-accessible surfaces; expressive artwork is reserved for suitable visual regions.
- No compulsory route may be represented by a placeholder, dead control, disconnected hardcoded record, fabricated AI result, or unverified success state.
- Every feature task requires contract inspection, real rendered browser evidence, desktop/tablet/mobile verification, loading/empty/error/success/permission/session-expired states where applicable, keyboard and reduced-motion checks, and relevant automated tests.
- Existing user changes are preserved. No reset, destructive cleanup, unapproved dependency, backend/AI edit, push, merge, or commit is implied by this backlog.

## Current baseline

| Area | Evidence-based status | Notes |
| --- | --- | --- |
| Auth shell and login | Implemented visual foundation | Existing demo authentication, validation, recovery routing, and role routing must remain regression-tested. |
| Student dashboard | Implemented visual foundation | Liquid Aurora dashboard, themes, artwork, widget preferences, calendar controls, course links, notifications, and visual evidence exist; compulsory downstream workflows still require completion checks. |
| Shared Liquid Aurora primitives | Implemented foundation | Materials, artwork helpers, motion helpers, and tokens exist; new pages must reuse and extend them rather than duplicate them. |
| Student course/detail, assignments, grades, calendar, studio, achievements | Partial / verify per route inventory | Complete each route against the contract and acceptance catalog before calling it complete. |
| Faculty workflows | Partial / backend-dependent | Prioritize course/assessment/submission review and scoped permission states. |
| Administrator workflows | Partial / backend-dependent | Prioritize institution structure, sections/enrollments, campus publishing, and aggregate reports. |
| Cross-role notifications, preferences, risk, scheduler, rewards | Partial / contract-dependent | Do not infer missing server fields or calculate authoritative results in the client. |
| Production hardening | Outstanding | Accessibility, privacy, performance, state patterns, observability, time handling, demo separation, and evidence gates remain tracked by PE tasks. |

## Execution order

| ID | Workstream | Scope | Dependencies | Status | Exit evidence |
| --- | --- | --- | --- | --- | --- |
| FC-001 | Contract and route reconciliation | Reconcile route inventory, API proposal, role matrix, decisions/gaps, and existing implementation. Record blockers without changing backend contracts. | None | In progress | Updated route/status review and linked decisions. |
| FC-002 | Shared completion states | Standardize loading, empty, error/retry, stale, permission, not-found, session-expired, validation, success, and disabled states using existing primitives. | FC-001 | Planned | State matrix, component tests, browser evidence. |
| FC-003 | Student academic workflows | Complete course catalog/detail, resources, assignments, quiz records, grades, calendar/deadline alternatives, and deep links using connected mock/API seams. | FC-001, FC-002 | Planned | RT-S01–RT-S10, AT-ACADEMIC, AT-SUBMIT, AT-CALENDAR suites. |
| FC-004 | Student Personal Studio and rewards | Complete planner, habits/90-day equivalent, goals, skills, achievements, privacy isolation, and backend-approved reward display. | FC-003, approved DEC-009/013 | Planned | RT-S12–RT-S17 and AT-STUDIO/AT-REWARD suites. |
| FC-005 | Faculty academic workflows | Complete assigned courses, roster/resources, assessment lifecycle, scheduler display, submission review, gradebook, calendar, and scoped risk states. | FC-003, approved contracts | Planned | RT-F01–RT-F17 and AT-FACULTY/AT-SCHED/AT-RISK suites. |
| FC-006 | Administration and campus | Complete users, departments, programs, terms, courses, sections, enrollments, timetable, campus lifecycle, and aggregate reports. | FC-001, FC-002 | Planned | RT-A01–RT-A17 and AT-ADMIN/AT-CAMPUS suites. |
| FC-007 | Notifications, search, preferences | Complete notification feed/deep links, approved role-scoped search, appearance/widget persistence and conflict handling. | FC-001, FC-002 | Planned | RT-013/RT-016, AT-NOTIFY, AT-SEARCH, AT-PREF. |
| FC-008 | Accessibility and responsive gate | Verify 320/360/390/768/1024/1440 widths, 200% zoom, keyboard, touch, high contrast, font scale, reduced motion, and reduced transparency. | FC-002–FC-007 | Planned | PE-001, PROD-007, AT-A11Y and AT-RESP suites. |
| FC-009 | Security, privacy, time, performance | Validate cache/logout boundaries, error redaction, safe URLs/files, timezone formatting, route/code splitting, asset budgets, and diagnostics. | FC-003–FC-007 | Planned | PE-002, PE-004, PE-005, PE-008 evidence. |
| FC-010 | Integration and FYP evidence | Run cross-role flows, reconcile API mismatches, update traceability, preserve known limitations, and assemble final evidence without claiming unverified backend behavior. | FC-003–FC-009 | Planned | FE-900, PE-009, full quality gate. |

## Per-module delivery checklist

1. Read applicable AGENTS.md, product/design/FYP/API documents, route entry, existing hooks, schemas, fixtures, and tests.
2. Mark the route as complete, partial, blocked, or missing before editing.
3. Confirm the data contract and permission boundary; record unresolved decisions instead of inventing fields or behavior.
4. Reuse shared tokens, primitives, API adapters, query patterns, and Liquid Aurora materials.
5. Implement functional states and accessible alternatives before visual refinement.
6. Inspect the live route at 1440×900, 768×1024, 390×844, and 320px reflow where applicable.
7. Test keyboard, focus, touch, hover equivalents, reduced motion/transparency, high contrast, font scaling, and deep-link refresh.
8. Run relevant lint, strict typecheck, unit/component, browser, and production-build checks; report exact results.
9. Update [`requirements-traceability.md`](requirements-traceability.md), route status, acceptance evidence, and remaining limitations.

## Explicit non-goals

Do not add payments, marketplace behavior, a live timed quiz engine, client-side AI prediction/scoring, passive-activity rewards, arbitrary admin access to individual sensitive academic data, speculative 3D, unrelated marketing pages, or third-party reference artwork. These remain governed by the existing requirements, decisions, and exclusions.
