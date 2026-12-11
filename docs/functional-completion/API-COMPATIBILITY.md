# Phase 00 API Compatibility Audit

This is a source audit, not an approved API contract. `Frontend` values are taken from current adapters or mock handlers. `Backend` values are taken from the checked-in `BACKEND/apps/api` route registrations, controllers, shared Zod schemas, middleware, and app registration. `Unverified` means no registered route or approved schema was found; it does not mean that the backend can never support the operation.

Common backend facts: API base prefix is `/api/v1`; bearer authentication is required for protected routes; `admin` routes use `authenticate` plus `requireRole('admin')`; backend role vocabulary is `admin | teacher | student`; errors are normally `{ error: { code, message, details? } }`; backend UUID parameters are validated with Zod. Scheduler controllers additionally return `{ success, message, data }` and are not aligned to the shared error envelope.

| Feature | Frontend endpoint / method | Backend endpoint / method | Auth / ownership | Params and request payload | Response / errors | Existing adapter / mock | Status and required change |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Login | `/auth/login` POST | `/api/v1/auth/login` POST | Public; backend validates credentials | `{ email, password }` | `{ token, user:{id,name,email,role} }`; generic 401 | `auth-api.ts`; `handlers/auth.ts` | Partial. Frontend maps `teacher` to `faculty`; align session expiry and token policy |
| Current user | `/auth/me` GET | `/api/v1/auth/me` GET | Bearer; any active user | None | User without password hash; 401/403 standard | `session-query.ts`; `handlers/auth.ts` | Partial. Confirm response shape used by live mode |
| User creation | None | `/api/v1/admin/users` POST | Bearer admin only | `{name,email,password?,role,regNo?}`; `regNo` required only for students | 201 user; 400 validation; 409 duplicate | None; no admin handler | Verified backend operation. Add admin adapter/form; confirm invitation/temporary-password policy |
| User list/detail/update/reset | None | `/admin/users` GET; `/admin/users/:id` GET/PATCH; `/admin/users/:id/reset-password` POST | Admin only; last-admin/self protections in service | Pagination/filter query; update name/email/role/isActive/regNo; reset password optional | Paginated `{items,total,page,limit}` or user; 400/404/409 | None | Verified backend operations. Add typed adapter and permission/error states |
| Courses | `/courses` GET; `/courses/:id` GET | `/admin/courses` GET/POST; `/admin/courses/:id` GET/PATCH/DELETE | Admin only for observed routes | Create/update `{code,title}`; UUID path | Course/list; 400/404/409/204 | `student-academic-api.ts`, `faculty-teaching-api.ts`; `handlers/academic.ts` | Mismatch. Add role-specific adapters; confirm non-admin course read routes |
| Sections | `/courses/:courseId/sections` GET | `/admin/sections` GET/POST; `/admin/sections/:id` GET/PATCH/DELETE | Admin only observed; teacher assignment in section service | Create `{courseId,teacherId,name,semester}`; UUID path | Section/list; 400/404/409/204 | Faculty adapter; academic mock | Partial. Admin adapter required; backend uses `teacherId` |
| Faculty allocation | No dedicated endpoint; implied section data | Section create/update with `teacherId` | Admin only; assigned user must be teacher | `teacherId` UUID in section payload | Updated section; 400/404/409 | None | Verified as section field, not a separate operation. Add admin UI/adapter |
| Enrollment | `/sections/:sectionId/roster` GET | `/admin/sections/:id/enrollments` GET/POST; import POST; remove DELETE | Admin only observed | `{studentId?}` or `{studentIds[]}`; CSV import with `dryRun`; UUID paths | Roster/result; 201/200 dry run/204; 400/404/409 | Faculty adapter roster only; academic mock | Partial. Add admin enrollment adapter; confirm active/withdrawn lifecycle |
| Timetable | `/calendar` GET (combined) | `/admin/sections/:id/timetable` GET/POST; `/admin/timetable/:slotId` PATCH/DELETE | Admin only observed | `{dayOfWeek,startTime,endTime,room}`; UUID paths | Slot/list; 400/404/409/204 | Student academic adapter; academic mock | Mismatch. Add section timetable adapter and timezone mapping |
| Assessments | `/assessments` GET/POST; `/assessments/:id` GET/PATCH; `/assessments/:id/publish` POST | `/sections/:sectionId/assessments` GET/POST; `/assessments/:id` GET/PATCH/DELETE | Read authenticated with enrollment/ownership; create/update teacher/admin | `{type,title,description?,dueDate,maxMarks}`; list type/upcoming/page/limit | Assessment or paginated `{items,total,page,limit}`; 400/403/404/409/204 | Student/faculty adapters; academic mock | Partial. Rebase adapters to section-scoped create/list. Publication route is not registered |
| Assignment submission | `/assessments/:id/submissions` POST/GET | `/assessments/:id/submission` POST; `/assessments/:id/submission/me` GET; `/assessments/:id/submissions` GET | Student own submission; teacher/admin roster | Multipart `file` for assignment/lab; UUID path | Submission 201/200 resubmission; roster; 400/403/404/409/413 | Student/faculty adapters; academic mock is text-oriented | Mismatch. Implement real multipart adapter only after storage/retrieval contract is confirmed |
| Uploads/materials | `/courses/:courseId/resources` POST/GET; metadata-only demo | `/sections/:sectionId/materials` POST/GET; `/materials/:id` DELETE | Teacher/admin write; enrolled/authorized read | Multipart `title` + `file`; page/limit; UUID paths | Material/list/204; 400/403/404/413 | Faculty adapter; academic mock | Mismatch. Section scope and file URL/retention contract required |
| File retrieval | No dedicated frontend route | No file-download route registered; storage service exists | Unverified | Unverified | Unverified | None | Unverified. Backend must document authorized retrieval/signed URL behavior |
| Quiz records | `/assessments/:id/quiz-records` GET/PUT implied | Same path GET/PUT | Teacher/admin bulk write; student own read | Array up to 500 `{studentId,attended,score?}` | Records/list; 400/403/404/409 | Faculty/student academic adapters; academic mock | Compatible for records only |
| Quiz attempts/questions | No real endpoint | No question, attempt, answer, or submit route registered | Unverified | Unverified | Unverified | Demo quiz surfaces only | Unverified / blocked. Do not claim online quiz-taking completion |
| Grading | `/submissions/:id/grade` PATCH and `/publish-grade` POST; `/me/grades` GET | `/submissions/:id/grade` PUT | Teacher/admin; ownership checked | `{marks,feedback?}`; UUID path | Graded submission; 400/403/404 | Faculty adapter uses incompatible PATCH `{score}`; academic mock | Mismatch. Change method/field and obtain grade publication/read contract |
| Progress/grades | `/me/grades` GET | `/student/progress` GET | Student only | None | Progress object; standard errors | Student adapter; academic mock | Mismatch. Confirm whether progress contains published grades/feedback |
| Risk | `/risk?sectionId=` GET | `/student/risk` GET; `/student/risk/history` GET; `/sections/:sectionId/risk` GET; detail GET | Student self; teacher/admin section, but controller calls teacher-ownership guard | `sectionId`, `studentId` path | `{success,message,data}` risk snapshot/list; standard/HTTP errors | Faculty adapter; academic mock | Mismatch. Add student adapter and section-scoped paths; preserve opaque results |
| Scheduler | `/scheduler/recommendations` POST | `/sections/:sectionId/scheduler/recommendations` POST; choose POST; history GET | Teacher only and section ownership | Generate `{assessmentType,startDate,windowDays?}`; choose `{chosenDate}` | `{success,message,data}`; scheduler errors use `{success,message}` | Faculty adapter; academic mock | Mismatch. Section scope, choose/history, and assessment linkage required |
| Tasks/planner | `/me/tasks` GET/POST/PATCH | `/planner` GET/POST; `/planner/:id` GET/PATCH/DELETE; complete POST | Student only and own records | Create `{title,startAt?,endAt?}`; list from/to/completed; UUID path | Planner block/list/204; 400/401/403/404 | Personal-space adapter; academic mock | Mismatch. Map task model to planner block and server timestamps |
| Habits | `/me/habits` GET/POST; check-in PUT | No registered router in `app.ts`; service code exists | Unverified | Frontend `{name,schedule}`; backend service suggests `name,scheduleDays` but no route | Unverified | Personal-space adapter; no dedicated mock listed | Unverified. Route/controller/schema registration required |
| Goals | `/me/goals` GET | No registered route found | Unverified | Unverified | Unverified | Personal-space adapter; academic mock | Unverified. Backend contract required |
| Achievements/rewards | `/me/rewards`, `/me/achievements` GET | `/gamification/me` GET; `/gamification/xp-history` GET | Student only and own records | page/limit for history | `{profile}` or paginated history; 400/404 | Personal-space adapter; academic mock | Mismatch. Use observed gamification paths and confirm achievement detail fields |
| Calendar | `/calendar` GET | No calendar router registered | Unverified | Frontend expects timetable/assessments/events combined; range absent | Unverified | Student adapter; academic mock | Unverified. Add route/timezone/range contract |
| Campus events | UI route, no dedicated adapter found | No campus-event router registered in `app.ts` | Unverified | Unverified | Unverified | `handlers/campus-events.ts` | Unverified. Backend CRUD/publish/audience contract required |
| Notifications | `/me/notifications` GET; PATCH; read-all POST | No notification router registered in `app.ts` | Unverified | id path; `{read}`; read-all no payload | Unverified | `notifications-api.ts`; no backend route | Unverified. Backend feed/read/deep-link contract required |

## Missing backend operations

| Operation | Finding |
| --- | --- |
| Student creation | Verified available through admin user creation with `role: student` and required `regNo`. |
| Faculty creation | Verified available through admin user creation with backend role `teacher`; frontend must map terminology. |
| Administrator creation | Verified schema/service allows `role: admin`; authorization and policy should be explicitly approved. |
| Faculty-to-section allocation | Verified through section `teacherId` create/update, not a separate route. |
| Student enrollment | Verified through admin enrollment routes and CSV import. |
| Assignment file uploads | Verified multipart submission/material routes; exact frontend persistence/retrieval still incomplete. |
| File retrieval | Unverified; no download route registered in inspected app. |
| Quiz attempts | Unverified; no route. |
| Answer persistence | Unverified; no route. |
| Quiz submission | Unverified; no route. |
| Assessment publication | Unverified; no publication route registered in inspected backend router. |
| Grade publication | Unverified as a separate operation; only grade write route is registered. |

## Phase 01 frontend reconciliation

- Faculty risk now uses `GET /sections/:sectionId/risk`; scheduler uses `POST /sections/:sectionId/scheduler/recommendations` with the verified payload, plus choose/history adapters.
- Faculty assessment listing/creation is section-scoped and maps frontend fields to `type`, `dueDate`, and `maxMarks`.
- Grading now uses `PUT /submissions/:id/grade` with `{ marks, feedback }`.
- Student progress now reads `GET /student/progress`. This aggregate response is not a gradebook or feedback feed, so `/me/grades` remains unresolved.
- Student assignment submission/retrieval uses multipart `/assessments/:id/submission` and `/submission/me`.
- Planner and gamification use `/planner` and `/gamification/*`.
- Calendar, habits, goals, and notifications surface unavailable-service errors in live mode because compatible backend routes were not registered; they never silently return demo records.
- MSW now mirrors the corrected student/faculty section, assessment-list, risk, and scheduler request shapes for demo mode.
