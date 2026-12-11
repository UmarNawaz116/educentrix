# Functional Completion Backlog

Statuses mean: `Observed gap` is confirmed from current code or contract inspection; `Blocked` requires backend or product approval; `Ready` has enough contract evidence for frontend implementation; `Done` requires the release evidence rule in `docs/acceptance-test-catalog.md`.

| ID | Workstream | Scope | Current status | Dependency / next evidence |
| --- | --- | --- | --- | --- |
| FC-ADMIN-01 | Administrator accounts | Create student, faculty, and authorized administrator accounts with typed validation, permission states, and live adapter | Observed gap | Backend `/api/v1/admin/users` exists; confirm request/response DTO, administrator-creation policy, invitation/password semantics |
| FC-ADMIN-02 | Academic structure | Course and section CRUD, faculty allocation, roster/enrollment management, timetable | Observed gap | Backend admin routes exist; confirm identifiers, pagination, archive/delete semantics, and section faculty assignment payload |
| FC-ASSESS-01 | Assessment authoring | Assignment/quiz authoring, draft editing, attachment references, publication | Observed gap | Backend supports section-scoped assessment CRUD but no publication route is registered in the inspected router |
| FC-ASSESS-02 | Quiz workflow | Online quiz question authoring, student taking, answer submission, attempt/result retrieval | Blocked | Current backend exposes quiz records only; question/attempt endpoints and schemas are missing from inspected routes |
| FC-SUBMIT-01 | Assignment files | File picker, upload progress/cancel/retry, persistence, retrieval, receipt, permitted resubmission | Blocked | Backend multipart submission/material routes exist; confirm storage URL/receipt schema, limits, antivirus, idempotency, and download authorization |
| FC-GRADE-01 | Grading | Connected submission review, draft grade, feedback, publication, student visibility | Observed gap | Backend grading route exists; confirm publication lifecycle and concurrency/version response |
| FC-SCHED-01 | Smart scheduler | Section-scoped recommendations, choose/override, assessment linkage, history | Ready pending approval | Backend exposes section-scoped POST/choose/history; reconcile proposed OpenAPI and adapter paths |
| FC-RISK-01 | Academic risk | Student latest/history and faculty/admin section/student risk views | Ready pending approval | Backend exposes student and section-scoped routes; reconcile proposed `/risk` query route |
| FC-PERSONAL-01 | Personal Space | Calendar-linked tasks, habits, goals, skills, rewards, persistence | Blocked | Backend exposes planner and gamification routes; habits/goals/skills routes are not registered in inspected app |
| FC-CALENDAR-01 | Calendar | Academic deadlines, timetable, campus events, timezone-aware range queries | Blocked | No calendar router was registered in inspected backend app |
| FC-NOTIFY-01 | Notifications | Paginated feed, unread state, mark-read/all, safe deep links | Blocked | No notification router was registered in inspected backend app |
| FC-INTEGRATION-01 | Live mode | Normalize base URL, auth/session expiry, errors, pagination, runtime validation, no mock fallback | Observed gap | Confirm live environment and approved contract source; current frontend is mock-first |
| FC-QA-01 | Regression | Three roles, themes, responsive states, keyboard, reduced motion, 200% zoom, production checks | Ready | Run per phase and retain actual output; baseline and test artifacts exist but must be re-run against current tree |

## Sequencing proposal

1. Approve the live contract and environment/auth boundary.
2. Complete admin users and academic structure because they provide identifiers and scopes for downstream features.
3. Complete assessment, file submission, grading, and quiz-record workflows.
4. Integrate scheduler and risk using server-returned results only.
5. Integrate calendar, Personal Space, notifications, and cross-role regression.
