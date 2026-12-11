# API Compatibility Matrix

This matrix compares the current frontend proposal/demo surface with routes observed in the checked-in backend reference. Backend paths below are prefixed by `/api/v1` unless stated otherwise. This is evidence for handoff, not an approved replacement contract.

| Domain | Frontend proposed/demo | Backend observed | Compatibility | Decision needed |
| --- | --- | --- | --- | --- |
| Auth/session | `/auth/login`, `/auth/me` | `/auth/login`, `/auth/me`, `/auth/change-password` | Partial | Confirm token transport, session expiry, and response envelope |
| Student sections | `/courses`, course/section variants | `/student/sections` | Mismatch | Use role-specific section adapter; retain `/courses` only if backend approves it |
| Faculty sections | `/courses` | `/teacher/sections` | Mismatch | Use `/teacher/sections` for faculty scope |
| Admin users | `/admin/users` | `POST/GET /admin/users`, import, detail, patch, reset-password | Partial | Confirm DTOs and account invitation/password behavior |
| Admin courses | `/admin/courses` | `POST/GET/PATCH/DELETE /admin/courses` | Compatible family | Confirm pagination and archive/delete semantics |
| Admin sections | `/admin/sections` | `POST/GET/PATCH/DELETE /admin/sections` | Compatible family | Confirm faculty allocation field and section identifiers |
| Enrollments | `/admin/sections/:id/enrollments` | roster, add, import, remove | Compatible family | Confirm bulk payload and status transitions |
| Materials | `/courses/:courseId/resources` | `/sections/:sectionId/materials`, `DELETE /materials/:id` | Mismatch | Section-scoped adapter; confirm download URL and multipart response |
| Assessments | `/assessments` and `/assessments/:id/publish` in proposal/demo | `/sections/:sectionId/assessments`, `/assessments/:id` CRUD | Partial | Publication endpoint is missing from observed backend router; confirm lifecycle |
| Assignment submission | `/assessments/:id/submissions` in proposal/demo | `POST /assessments/:id/submission`, `GET .../submission/me`, teacher roster, `PUT /submissions/:id/grade` | Mismatch | Adopt singular student submission path and separate roster/grade adapters |
| Quiz records | `/assessments/:id/quiz-records` | bulk `PUT` and `GET` same path | Compatible for records | Live question authoring/taking contract is absent |
| Grades/progress | `/me/grades` | `/student/progress`; grading via `/submissions/:id/grade` | Mismatch | Confirm published-grade endpoint or map approved progress response |
| Scheduler | `/scheduler/recommendations` | `POST /sections/:sectionId/scheduler/recommendations`, choose, history | Mismatch | Use section-scoped route and confirm assessment linkage/override semantics |
| Risk | `/risk?sectionId=...`, `/risk/{studentId}` | `/student/risk`, history, `/sections/:sectionId/risk`, student detail | Mismatch | Use role-specific routes; no client-side fallback or calculation |
| Planner | `/me/tasks` | `/planner`, `/planner/:id`, complete | Mismatch | Confirm whether planner is canonical live API and map task model |
| Habits | `/me/habits` | Not registered in inspected app | Blocked | Backend route and DTO required |
| Calendar | `/calendar` | Not registered in inspected app | Blocked | Backend route and range/timezone schema required |
| Notifications | `/me/notifications` | Not registered in inspected app | Blocked | Backend route and read mutation schema required |
| Gamification | `/me/rewards`-style demo surface | `/gamification/me`, `/gamification/xp-history` | Mismatch | Use observed routes and confirm response shape |

## Cross-cutting observations

- Backend controllers document UUID identifiers, bearer authentication, role checks, multipart file limits, and `{ error: { code, message } }`-style failures in the inspected modules.
- Backend list endpoints are not uniformly paginated in the router documentation; confirm each response before writing shared pagination parsing.
- The current frontend demo contract deliberately supports connected workflows that are broader than the inspected backend route set. Those workflows must not be presented as live integration evidence.
