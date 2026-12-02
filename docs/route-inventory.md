# Route Inventory

## Route conventions

- Route objects are the single source for path, lazy component, allowed roles, breadcrumb metadata, feature flag, and loader/preload behavior.
- Parent guards wait for session resolution before deciding between content, login, and `/403`.
- Search parameters hold filters, sort, page, tab, and calendar range so refresh and browser navigation preserve context.
- Entity pages render not-found separately from permission-denied.
- `*` marks a production-essential or backend-dependent route rather than a compulsory FYP route. `+` marks an optional innovation.

## Public and shared routes

| ID     | Route                      | Audience             | Scope                                                                                               | Primary data dependency                              | Primary tests          |
| ------ | -------------------------- | -------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------- |
| RT-001 | `/`                        | Public/authenticated | Entry redirects authenticated users to their role home and guests to login without a redirect loop. | Session                                              | AT-ROUTE-01            |
| RT-002 | `/login`                   | Public               | Login form; production has no demo role shortcuts.                                                  | Auth                                                 | AT-AUTH-01, AT-FORM-01 |
| RT-003 | `/forgot-password`*        | Public               | Render only when recovery API is approved.                                                          | Auth recovery                                        | AT-AUTH-04             |
| RT-004 | `/reset-password`*         | Public token holder  | Expired, invalid, and used-token states.                                                            | Auth recovery                                        | AT-AUTH-04             |
| RT-005 | `/onboarding`+             | Authenticated        | Optional role-specific introduction and setup.                                                      | Profile/preferences                                  | AT-ONBOARD suite       |
| RT-006 | `/403`                     | Public/authenticated | Permission explanation with a safe role-home action.                                                | None                                                 | AT-ROUTE-02            |
| RT-007 | `/404`                     | Public/authenticated | Not-found explanation; preserves shell only when session is known.                                  | None                                                 | AT-ROUTE-03            |
| RT-008 | `/offline`+                | Public/authenticated | Optional offline shell; never exposes cached private data.                                          | PWA state                                            | AT-PWA suite           |
| RT-009 | `/help`*                   | Authenticated        | Support and workflow guidance.                                                                      | Static content initially; help API requires approval | AT-DOC-03              |
| RT-010 | `/profile`                 | Authenticated        | Own profile and read-only institutional identity where applicable.                                  | Profile                                              | AT-ROLE-01             |
| RT-011 | `/settings/appearance`     | Authenticated        | Theme, mode, contrast, font scale, motion, and widgets.                                             | Preferences                                          | AT-PREF suite          |
| RT-012 | `/settings/notifications`* | Authenticated        | Notification channel preferences if supported.                                                      | Preferences                                          | AT-NOTIFY-07           |
| RT-013 | `/notifications`           | Authenticated        | Paginated Academic/Campus feed, read actions, and deep links.                                       | Notifications                                        | AT-NOTIFY suite        |
| RT-014 | `/campus`                  | Authenticated        | Audience-scoped upcoming/past event feed and category filters.                                      | Campus events                                        | AT-CAMPUS-05           |
| RT-015 | `/campus/:eventId`         | Authenticated        | Event details with cancelled/archived/deleted handling.                                             | Campus event                                         | AT-CAMPUS-05           |
| RT-016 | `/search`+                 | Authenticated        | Role-scoped search and command results.                                                             | Search                                               | AT-SEARCH suite        |

## Student routes

All routes below require `student` unless stated otherwise.

| ID     | Route                                | Purpose and required states                                                                                           | Primary API family                  | Primary tests                     |
| ------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------- |
| RT-S01 | `/student/dashboard`                 | Today view: urgent deadline, workload/progress, courses, habits, campus preview, customizable widgets.                | Student dashboard                   | AT-DASH-01, AT-PREF-07            |
| RT-S02 | `/student/courses`                   | Enrolled courses with term/filter, empty, stale, and error states.                                                    | Courses                             | AT-ACADEMIC-01                    |
| RT-S03 | `/student/courses/:courseId`         | Course shell with `overview`, `resources`, `assignments`, `quizzes`, and `grades` tabs in URL search or child routes. | Course/resources/assessments/grades | AT-ACADEMIC-02                    |
| RT-S04 | `/student/assignments`               | Cross-course assignment list with status, due range, and pagination.                                                  | Assessments                         | AT-ACADEMIC-03                    |
| RT-S05 | `/student/assignments/:assessmentId` | Instructions, rubric, files, submission/resubmission, receipt, feedback, late/closed/permission states.               | Assessment/submissions/files        | AT-SUBMIT suite                   |
| RT-S06 | `/student/quizzes`                   | Quiz-record list, not a live timed quiz engine.                                                                       | Assessments                         | AT-ACADEMIC-05                    |
| RT-S07 | `/student/quizzes/:assessmentId`     | Published quiz record, score/feedback when released, no invented attempt UI.                                          | Assessment/grade                    | AT-ACADEMIC-05                    |
| RT-S08 | `/student/grades`                    | Published grades and feedback with course/term filters and accessible summary.                                        | Grades                              | AT-ACADEMIC-04                    |
| RT-S09 | `/student/calendar`                  | Academic deadlines, timetable, and campus events with range in URL.                                                   | Calendar                            | AT-CALENDAR-01                    |
| RT-S10 | `/student/deadlines`                 | Accessible chronological deadline alternative to calendar.                                                            | Calendar/assessments                | AT-CALENDAR-02                    |
| RT-S11 | `/student/insights`                  | Own approved progress/workload/risk guidance with dated evidence and unknown/stale states.                            | Own insights                        | AT-RISK-01, AT-RISK-02            |
| RT-S12 | `/student/studio`                    | Personal Studio overview.                                                                                             | Productivity/rewards                | AT-STUDIO-01                      |
| RT-S13 | `/student/studio/planner`            | Read-only academic deadlines plus editable personal tasks; keyboard alternative to drag/drop.                         | Tasks/calendar                      | AT-STUDIO-02 through AT-STUDIO-04 |
| RT-S14 | `/student/studio/habits`             | Habits and 90-day heatmap with non-visual equivalent.                                                                 | Habits/check-ins                    | AT-STUDIO-05                      |
| RT-S15 | `/student/studio/goals`              | Private goals and progress.                                                                                           | Goals                               | AT-STUDIO-06                      |
| RT-S16 | `/student/studio/skills`             | Private skill records and progress.                                                                                   | Skills                              | AT-STUDIO-06                      |
| RT-S17 | `/student/achievements`              | Backend-approved XP, level, badges, streaks, and history.                                                             | Rewards                             | AT-REWARD suite                   |

## Faculty routes

All routes below require `faculty` and assignment to the relevant course/section.

| ID     | Route                                                          | Purpose and required states                                                                         | Primary API family                  | Primary tests                 |
| ------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------- |
| RT-F01 | `/faculty/dashboard`                                           | Pending grading, assessment load, next classes, course rows, review queue, and scoped risk summary. | Faculty dashboard                   | AT-DASH-02                    |
| RT-F02 | `/faculty/courses`                                             | Assigned courses and sections.                                                                      | Courses                             | AT-FACULTY-01                 |
| RT-F03 | `/faculty/courses/:courseId`                                   | Course shell with roster, materials, assessments, and grades.                                       | Course/sections/resources/gradebook | AT-FACULTY-01, AT-FACULTY-04  |
| RT-F04 | `/faculty/courses/:courseId/resources/new`                     | Resource form with upload and duplicate-submit protection.                                          | Resources/files                     | AT-FACULTY-02                 |
| RT-F05 | `/faculty/resources/:resourceId/edit`                          | Edit/archive an authorized resource with concurrency handling.                                      | Resources                           | AT-FACULTY-02                 |
| RT-F06 | `/faculty/assessments`                                         | Assigned assessment list with draft/published/closed filters.                                       | Assessments                         | AT-FACULTY-03                 |
| RT-F07 | `/faculty/assessments/new`                                     | Select course/section/type, author draft, request scheduler, then save.                             | Assessments/scheduler               | AT-FACULTY-03, AT-SCHED-01    |
| RT-F08 | `/faculty/assessments/:assessmentId`                           | Assessment detail, publication status, recommendations, and contextual actions.                     | Assessment                          | AT-FACULTY-03, AT-SCHED-02    |
| RT-F09 | `/faculty/assessments/:assessmentId/edit`                      | Edit draft or policy-approved mutable fields.                                                       | Assessment                          | AT-FACULTY-03                 |
| RT-F10 | `/faculty/assessments/:assessmentId/submissions`               | Filtered submission queue with missing/submitted/late/graded states.                                | Submissions                         | AT-FACULTY-05                 |
| RT-F11 | `/faculty/assessments/:assessmentId/submissions/:submissionId` | File review, feedback, marks validation, draft save, publish, and 409 conflict state.               | Submission/grade/files              | AT-FACULTY-06, AT-FACULTY-07  |
| RT-F12 | `/faculty/gradebook`                                           | Course/section gradebook with accessible table and publication state.                               | Gradebook                           | AT-ACADEMIC-04                |
| RT-F13 | `/faculty/calendar`                                            | Assigned timetable, deadlines, and campus events.                                                   | Calendar                            | AT-CALENDAR-03                |
| RT-F14 | `/faculty/scheduler`                                           | Standalone workload view and assessment-date recommendation workflow.                               | Scheduler                           | AT-SCHED suite                |
| RT-F15 | `/faculty/insights/risk`                                       | Scoped student list with risk, as-of, trend, stale, and unknown.                                    | Risk                                | AT-RISK-03 through AT-RISK-06 |
| RT-F16 | `/faculty/insights/risk/:studentId`                            | Assigned-student evidence and approved supportive action.                                           | Risk/interventions                  | AT-RISK-04, AT-RISK-07        |
| RT-F17 | `/faculty/insights/course/:courseId`                           | Course-level aggregates with privacy-safe group rules.                                              | Course insights                     | AT-DASH-04                    |

## Administrator routes

All routes below require `admin`; sensitive operations may require finer capabilities.

| ID     | Route                            | Purpose and required states                                                                          | Primary API family   | Primary tests                   |
| ------ | -------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------- |
| RT-A01 | `/admin/dashboard`               | Aggregate metrics, operational queue, campus quick publish, academic structure, and recent activity. | Admin dashboard      | AT-DASH-03                      |
| RT-A02 | `/admin/users`                   | Institution user list, filters, pagination, status, and bulk affordance only if approved.            | Admin users          | AT-ADMIN-01                     |
| RT-A03 | `/admin/users/new`               | Create/invite user according to approved identity contract.                                          | Admin users          | AT-ADMIN-01                     |
| RT-A04 | `/admin/users/:userId`           | View/edit/deactivate; protect last administrator and referenced records.                             | Admin user           | AT-ADMIN-01                     |
| RT-A05 | `/admin/departments`             | Department CRUD/archive.                                                                             | Departments          | AT-ADMIN-02                     |
| RT-A06 | `/admin/programs`                | Program CRUD/archive.                                                                                | Programs             | AT-ADMIN-02                     |
| RT-A07 | `/admin/terms`                   | Term setup and active-term state.                                                                    | Terms                | AT-ADMIN-02                     |
| RT-A08 | `/admin/courses`                 | Institution course catalog management.                                                               | Admin courses        | AT-ADMIN-02                     |
| RT-A09 | `/admin/sections`                | Section list/create and term/course filters.                                                         | Admin sections       | AT-ADMIN-03                     |
| RT-A10 | `/admin/sections/:sectionId`     | Enrollments and faculty assignment.                                                                  | Sections/enrollments | AT-ADMIN-03                     |
| RT-A11 | `/admin/timetable`               | Timetable management with conflict responses rendered from API.                                      | Timetable            | AT-ADMIN-04                     |
| RT-A12 | `/admin/campus`                  | Campus publication workspace and lifecycle filters.                                                  | Campus events        | AT-CAMPUS-01                    |
| RT-A13 | `/admin/campus/new`              | Minimal create/preview/publish path targeting under two minutes.                                     | Campus events/files  | AT-CAMPUS-01, AT-USABILITY-01   |
| RT-A14 | `/admin/campus/:eventId/edit`    | Edit/cancel/archive according to lifecycle and audience.                                             | Campus event         | AT-CAMPUS-04                    |
| RT-A15 | `/admin/campus/:eventId/preview` | Accurate pre-publication preview across representative widths.                                       | Draft campus event   | AT-CAMPUS-03                    |
| RT-A16 | `/admin/reports`                 | Approved aggregate reports only.                                                                     | Admin reports        | AT-DASH-05                      |
| RT-A17 | `/admin/settings/institution`    | Institution name, timezone, locale, term defaults, and permitted branding.                           | Institution settings | AT-ADMIN-05, AT-TIME-01         |
| RT-A18 | `/admin/settings/roles`+         | Optional advanced role editor.                                                                       | Roles/capabilities   | AT-AUDIT-01                     |
| RT-A19 | `/admin/audit`+                  | Optional audit-event viewer.                                                                         | Audit                | AT-AUDIT-02 through AT-AUDIT-05 |

## Route-level completion rule

A route is not complete until its authorized happy path, loading, empty, error, retry, stale, permission, not-found, responsive, keyboard, and deep-link behavior have been implemented and tested where applicable. A placeholder page or dead action does not satisfy route completion.
