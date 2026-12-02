# Decisions Contradictions and Unspecified Behavior

## Decision register

All entries are open until an owner and approval date are recorded. The proposed default is safe enough for frontend mocks but is not authority for backend implementation.

| ID      | Decision needed                                                                 | Conflicting or missing evidence                                                                                                                                                                                                              | Proposed frontend default                                                                                                                                                | Owner                       |
| ------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| DEC-001 | Authentication, refresh, logout, and CSRF model                                 | Final/legacy documents specify JWT; the newer planning contract prefers HttpOnly Secure SameSite cookies and warns against persistent browser JWTs.                                                                                          | Cookie session, CSRF header on mutations, no token storage. Central adapter permits a later bearer implementation without component changes.                             | Backend + security          |
| DEC-002 | Canonical role enum and multi-role accounts                                     | Sources alternate between `teacher` and `faculty`; role switching is described for demo only.                                                                                                                                                | API enum `student                                                                                                                                                        | faculty                     | admin`; a session has one active role. Map legacy `teacher` centrally only during migration. | Product + backend |
| DEC-003 | Tenant/institution scope                                                        | Product is “usable by every institution privately,” but multi-institution deployment is also listed out of scope.                                                                                                                            | One institution per deployment for FYP; still include opaque institution context in session and server authorization.                                                    | Supervisor + backend        |
| DEC-004 | Timezone, locale, date-only, week start, and daylight-saving policy             | Planning proposes Asia/Karachi initially; exact institution settings and boundaries are not approved.                                                                                                                                        | UTC ISO timestamps on wire, `YYYY-MM-DD` for date-only values, institution IANA timezone from session/settings, Monday week start unless configured.                     | Product + backend           |
| DEC-005 | Upload transport and constraints                                                | Legacy uses multipart `/uploads` and Cloudinary; planning allows direct or presigned flow. File types, sizes, antivirus, signed download TTL, and orphan cleanup are unspecified.                                                            | Draft contract uses authenticated multipart upload to Express for FYP simplicity, returning an opaque file record.                                                       | Backend + security          |
| DEC-006 | Assessment, late submission, resubmission, grading, and concurrency lifecycle   | Sources name drafts, publish, close, override, receipt, and feedback but do not define transitions or mutable fields.                                                                                                                        | API returns capabilities such as `canSubmit`, `canResubmit`, `canGrade`, and `canPublishGrade`; final submission/publish uses idempotency and version checks.            | Academic owner + backend    |
| DEC-007 | Scheduler formula and policy                                                    | Earlier proposal fixes Assignment=5, Quiz=3, Lab=2, Reading=1 and mentions proximity weighting; final proposal only requires 14 days/top three/threshold. Planning says backend/AI owns weights, holidays, ties, eligibility, and overrides. | Frontend treats every score, threshold, eligibility, reason, and recommendation as opaque API output. No formula appears in client code.                                 | AI + academic owner         |
| DEC-008 | Risk features, labels, staleness, student view, and interventions               | Earlier proposal names six features and risk-dependent reminders/urgent flags; final proposal is less specific. “Participation score” is undefined.                                                                                          | Display only approved evidence labels/values. Support `unknown`, `insufficient_data`, `stale`, and `unavailable`; student receives a supportive subset.                  | AI + ethics/academic owner  |
| DEC-009 | XP, levels, badges, streaks, and deductions                                     | Sources agree rewards must be meaningful but differ on daily portal use and XP deductions. Thresholds and timezone are absent.                                                                                                               | UI renders backend reward events and current profile; no client calculation, login reward, or deduction assumption.                                                      | Product + backend           |
| DEC-010 | Campus categories, audience, lifecycle, moderation, and publication consistency | Final proposal says admin uploads and students see events; planning adds draft, preview, publish, edit, cancel, archive, and audiences.                                                                                                      | Draft -> published -> cancelled/archived lifecycle; categories and audiences are server-provided enums.                                                                  | Product + backend           |
| DEC-011 | Notification timing, channels, real-time transport, and reminder policy         | Final criterion says 5-day and 2-day reminders; earlier proposal also says risk-based 3/2/1-day reminders and “real-time.” Polling, SSE, WebSocket, email, and push are unspecified.                                                         | FYP frontend supports in-app 5/2-day API records, polling or query refresh, and deleted-target fallback. No risk-based timing or external channels without approval.     | Product + backend + AI      |
| DEC-012 | Preference schema, widgets, conflict resolution, and pre-auth theme             | Four themes/modes are required, but exact widgets, server merge, anonymous theme flash, and cross-device conflict policy are unspecified.                                                                                                    | Apply cached non-sensitive appearance early, then reconcile with authenticated server preference using `updatedAt`; server wins unless user has a pending local edit.    | Product + backend           |
| DEC-013 | Personal Studio schemas and academic deadline merge                             | Goals and skills are named but fields/statuses are not. Academic items are read-only but collision and timezone behavior are unspecified.                                                                                                    | Separate academic calendar items from private tasks; stable source identifiers; personal items never mutate academic records.                                            | Product + backend           |
| DEC-014 | Quiz scope                                                                      | Final proposal requires quiz records; planning explicitly defers live timed quiz authoring/taking.                                                                                                                                           | Assessments support kind `quiz` as a record with due date/marks/feedback; no timer, question bank, or attempt engine.                                                    | Supervisor + academic owner |
| DEC-015 | Repository and contract ownership                                               | Legacy proposes npm workspaces with `apps/web`, planning suggests standalone now or final `/frontend`, `/backend`, `/ai`, `/contracts`; current workspace is empty.                                                                          | Keep this planning repo frontend-owned. Before scaffold, approve standalone root versus shared `/frontend`; shared `/contracts/openapi.yaml` remains contract authority. | Team leads                  |
| DEC-016 | API versioning, pagination, filtering, and deletion                             | Legacy routes use `/api`; planning proposes `/api/v1`, page pagination, and sometimes 204 deletes. Archive semantics are unclear.                                                                                                            | `/api/v1`, `page/pageSize/sort/q`, envelope `{data, meta}`, and archive for referenced academic entities.                                                                | Backend + frontend          |
| DEC-017 | Dashboard metrics and report definitions                                        | “Progress, submission behavior, and engagement” are named without formulas, ranges, or minimum group sizes.                                                                                                                                  | Render values only from dashboard/report DTOs with definitions and `asOf`; no frontend aggregation beyond presentation.                                                  | Product + backend           |
| DEC-018 | Admin access to individual grades and risk                                      | Sources give broad admin management but planning recommends aggregate reporting and no arbitrary individual risk access.                                                                                                                     | Admin sees aggregate reports by default; individual grade/risk access requires a named capability and audit trail.                                                       | Privacy/academic owner      |
| DEC-019 | Error envelope and conflict fields                                              | Planning proposes an envelope but stable codes, field paths, retry hints, capability errors, and concurrency payloads are unspecified.                                                                                                       | Use the draft `ApiError` schema with stable `code`, safe `message`, `fieldErrors`, `requestId`, and optional conflict metadata.                                          | Backend + frontend          |
| DEC-020 | Rich content and URLs                                                           | Assessment/event descriptions may need formatting and external links; authoring and sanitization are unspecified.                                                                                                                            | Plain text and safe URL fields for compulsory scope. Rich text is excluded until sanitizer, storage, and CSP are approved.                                               | Product + security          |

## Explicit contradictions

### Reminder policy

- Final FYP success criterion: reminders at five and two days for unsubmitted assignments.
- Earlier expanded proposal: High/Medium/Low risk students receive three/two/one-day reminders.
- Planning kit: five/two-day reminders and no client-side risk logic.

**Resolution required:** use five/two-day reminders for the compulsory frontend fixtures until the supervisor explicitly approves a different policy. Risk-based timing has ethical, privacy, and explainability implications and must not be inferred.

### Scheduler ownership

- Earlier expanded proposal specifies fixed weights and proximity weighting.
- Newer planning instructions prohibit fabricated scheduler calculations and assign scoring to backend/AI.

**Resolution required:** weights may be documented by the AI owner but remain outside frontend implementation. The UI contract must return display-ready score, unit, threshold, eligibility, and explanations.

### Authentication

- Legacy architecture specifies bearer JWT.
- Newer production guidance prefers secure cookie sessions and prohibits persistent browser JWT storage.

**Resolution required:** approve one end-to-end mechanism before auth implementation; do not mock a bearer flow and integrate a cookie flow later without contract changes.

### Project exclusions

The final proposal introduces “Scope of this projects are” and then lists payments, advanced automated grading, large-scale deployment, and native mobile development. Earlier revisions clearly label the same items as out of scope.

**Resolution:** treat them as exclusions.

### Gamification behavior

- Some final-proposal wording suggests rewarding daily portal use and color changes.
- The related-work section and planning documents say there are no passive-activity rewards and rewards must map to meaningful academic behavior.

**Resolution required:** use meaningful academic/productivity events only unless the product owner approves another trigger.

### Role naming

“Teacher” appears in proposal and legacy API material; “Faculty” appears in the current user instruction and planning kit.

**Resolution:** use “Faculty” in UI and `faculty` in the draft contract, with a temporary adapter only if an existing backend ships `teacher`.

## Unspecified API behavior that blocks final implementation

1. Session cookie names, CSRF transport, refresh rotation, concurrent-session behavior, and session expiry UX.
2. Institution identifier source and whether IDs are globally opaque or institution-scoped.
3. Course/section enrollment response fields and faculty assignment capabilities.
4. Assessment lifecycle, due-date edit effect on existing submissions/reminders, and publication rollback.
5. Upload constraints, provider abstraction, progress support, file preview policy, and authorized download lifetime.
6. Marks precision, pass rules, grade publication/retraction, anonymous grading, and concurrent edits.
7. Scheduler request window inclusivity, timezone, score scale/unit, ties, holidays, missing data, service timeout, revalidation, and override audit.
8. Risk evidence dictionary, aggregation window, model/rule version, staleness threshold, missing features, calibrated confidence, and student-safe copy.
9. XP event types, idempotency, thresholds, badge catalog, streak reset/timezone, and corrections.
10. Campus categories, audience schema, recurrence, poster constraints, cancellation behavior, and notification delivery guarantee.
11. Notification pagination/order, read timestamps, deduplication key, deep-link target schema, and transport refresh strategy.
12. Preference defaults, allowed widget keys, validation, server versioning, and device conflict resolution.
13. Admin archive/delete semantics, bulk operations, report metrics, and privacy suppression.
14. Search result types, authorization, ranking, and minimum query length.
15. Error codes, rate-limit headers, maintenance/service-unavailable behavior, and request IDs.

## Document-review limitation

The final proposal's paragraphs, tables, and embedded architecture/Gantt images were structurally extracted and inspected. The bundled document renderer could not complete full page rendering because the managed runtime did not include LibreOffice, so page-layout-specific content outside those structures could not be visually verified. This affects source-review confidence, not the proposed frontend behavior, and must be revisited if the document is used as a formal approval artifact.
