# EduCentrix route-by-route completion backlog

Status is based on the 2026-12-05 synchronization audit. “Functional but visually incomplete” means the route has meaningful implementation/API usage but does not yet meet the Liquid Aurora and acceptance evidence bar. No row is visually approved.

| ID | Route | Role | Current classification | Priority / next evidence |
|---|---|---|---|---|
| RT-P01 | `/` | public | Verified entry surface | P3; verify redirect and title |
| RT-P02 | `/login` | public | Functional; Liquid Aurora visual foundation | P1; add durable-session/deep-link E2E |
| RT-P03 | `/forgot-password` | public | Functional but incomplete | P2; verify service/error states |
| RT-P04 | `/reset-password` | public | Functional but incomplete | P2; verify token/validation states |
| RT-P05 | `/onboarding` | shared | Partial | P3; verify persistence or defer as optional |
| RT-P06 | `/403` | shared | Functional | P2; role-safe direct-route E2E |
| RT-P07 | `/404` | shared | Functional | P2; unknown-route E2E |
| RT-P08 | `/offline` | shared | Optional/deferred | P3; decide PWA scope |
| RT-P09 | `/profile` | shared | Missing/placeholder | P1; contract-backed profile page |
| RT-P10 | `/settings/appearance` | shared | Partial/placeholder | P1; wire preference adapter and acceptance tests |
| RT-P11 | `/settings/notifications` | shared | Missing/placeholder | P2; define settings contract |
| RT-P12 | `/notifications` | shared | Functional but visually incomplete | P1; deep-link and mark-read E2E |
| RT-P13 | `/campus` | shared/student | Functional but visually incomplete | P1; publish-to-notification flow |
| RT-P14 | `/campus/:eventId` | shared/student | Partial | P1; valid/unknown/permission states |
| RT-P15 | `/help` | shared | Missing/production-dependent | P3; decide scope |
| RT-P16 | `/search` | shared | Missing/placeholder; optional | P3; only after approved search contract |
| RT-S01 | `/student/dashboard` | student | Verified render in authenticated session; visual approval pending | P1; deep-link persistence and action E2E |
| RT-S02 | `/student/courses` | student | Functional but visually incomplete; deep-link blocked | P1; reload, enrollment filtering, empty/error tests |
| RT-S03 | `/student/courses/:courseId` | student | Broken to verify because session is lost; prior regression unresolved | P0; repair session, then test `cs-491` and real enrolled IDs |
| RT-S04 | `/student/assignments` | student | Functional but visually incomplete | P1; status/late/empty/error E2E |
| RT-S05 | `/student/assignments/:assessmentId` | student | Partial | P0; submission lifecycle, receipt, retry, resubmission |
| RT-S06 | `/student/quizzes` | student | Partial | P2; quiz-record states; no timed engine |
| RT-S07 | `/student/quizzes/:assessmentId` | student | Partial | P2; non-live quiz record detail |
| RT-S08 | `/student/grades` | student | Functional but visually incomplete | P1; draft/published distinction and privacy tests |
| RT-S09 | `/student/calendar` | student | Functional but visually incomplete | P1; URL-backed date/filter/timezone evidence |
| RT-S10 | `/student/deadlines` | student | Partial via portal routing | P1; explicit route/state tests |
| RT-S11 | `/student/insights` | student | Partial/backend-dependent | P2; supplied-data, stale, unavailable states |
| RT-S12 | `/student/studio` | student | Partial | P1; unified Personal Studio shell and privacy tests |
| RT-S13 | `/student/studio/planner` | student | Partial | P1; task/calendar merge and keyboard alternative |
| RT-S14 | `/student/studio/habits` | student | Functional but visually incomplete | P1; 90-day heatmap and non-visual equivalent |
| RT-S15 | `/student/studio/goals` | student | Functional but visually incomplete | P2; CRUD/error evidence |
| RT-S16 | `/student/studio/skills` | student | Functional but visually incomplete | P2; record/privacy evidence |
| RT-S17 | `/student/achievements` | student | Partial/backend-dependent | P2; authoritative rewards/history states |
| RT-F01 | `/faculty/dashboard` | faculty | Functional but visually incomplete | P1; role dashboard E2E and visual pass |
| RT-F02 | `/faculty/courses` | faculty | Functional but visually incomplete | P1; assigned-course filtering |
| RT-F03 | `/faculty/courses/:courseId` | faculty | Partial; deep-link blocked | P1; assigned/unassigned access and course workspace |
| RT-F04 | `/faculty/courses/:courseId/resources/new` | faculty | Partial | P1; resource validation/upload contract |
| RT-F05 | `/faculty/resources/:resourceId/edit` | faculty | Partial | P2; edit/archive/concurrency |
| RT-F06 | `/faculty/assessments` | faculty | Functional but visually incomplete | P1; filters/pagination/status |
| RT-F07 | `/faculty/assessments/new` | faculty | Partial | P1; draft plus scheduler contract |
| RT-F08 | `/faculty/assessments/:assessmentId` | faculty | Partial | P1; publication/recommendation states |
| RT-F09 | `/faculty/assessments/:assessmentId/edit` | faculty | Partial | P1; preserve form on error |
| RT-F10 | `/faculty/assessments/:assessmentId/submissions` | faculty | Partial | P0; queue filters and missing/late states |
| RT-F11 | `/faculty/assessments/:assessmentId/submissions/:submissionId` | faculty | Partial | P0; grade draft/publish/409 workflow |
| RT-F12 | `/faculty/gradebook` | faculty | Functional but visually incomplete | P0; student-submission-to-published-grade E2E |
| RT-F13 | `/faculty/calendar` | faculty | Partial | P2; authoritative event/timezone states |
| RT-F14 | `/faculty/scheduler` | faculty | Blocked by contract | P1; resolve scheduler policy before completion |
| RT-F15 | `/faculty/insights/risk` | faculty | Blocked by backend/AI contract | P2; render service-provided states only |
| RT-F16 | `/faculty/insights/risk/:studentId` | faculty | Blocked by backend/AI contract | P2; scoped evidence/intervention contract |
| RT-F17 | `/faculty/insights/course/:courseId` | faculty | Partial/backend-dependent | P2; privacy-safe aggregate contract |
| RT-A01 | `/admin/dashboard` | admin | Functional but visually incomplete | P1; operations/quick-publish evidence |
| RT-A02 | `/admin/users` | admin | Partial | P1; list/filter/pagination/status contract |
| RT-A03 | `/admin/users/new` | admin | Partial | P1; validation/invite flow |
| RT-A04 | `/admin/users/:userId` | admin | Partial | P2; lifecycle and last-admin safeguards |
| RT-A05 | `/admin/departments` | admin | Missing/partial | P1; approved CRUD/archive contract |
| RT-A06 | `/admin/programs` | admin | Missing/partial | P1; approved CRUD/archive contract |
| RT-A07 | `/admin/terms` | admin | Missing/partial | P1; active-term contract |
| RT-A08 | `/admin/courses` | admin | Partial | P1; catalog management |
| RT-A09 | `/admin/sections` | admin | Partial | P1; filters/create |
| RT-A10 | `/admin/sections/:sectionId` | admin | Partial | P1; enrollment/faculty assignment |
| RT-A11 | `/admin/timetable` | admin | Partial/backend-dependent | P1; conflict/timezone states |
| RT-A12 | `/admin/campus` | admin | Functional but visually incomplete | P1; lifecycle filters and publish evidence |
| RT-A13 | `/admin/campus/new` | admin | Partial | P1; create/preview/publish under two minutes |
| RT-A14 | `/admin/campus/:eventId/edit` | admin | Partial | P2; lifecycle mutation states |
| RT-A15 | `/admin/campus/:eventId/preview` | admin | Partial | P2; accurate responsive preview |
| RT-A16 | `/admin/reports` | admin | Missing/partial | P1; approved aggregate-only report contract |
| RT-A17 | `/admin/settings/institution` | admin | Missing/partial | P2; timezone/locale/branding contract |
| RT-A18 | `/admin/settings/roles` | admin | Optional/deferred | P3; approved capability editor |
| RT-A19 | `/admin/audit` | admin | Optional/deferred | P3; approved audit contract |

## Cross-role backlog order

1. **FC-001 / P0:** make demo/session behavior durable across reload and deep links; add regression coverage.
2. **FC-002 / P0:** verify student course-detail and assessment submission using actual fixture identifiers.
3. **FC-003 / P0:** verify faculty submission review, draft grade, publication, and student visibility.
4. **FC-004 / P1:** finish student calendar/deadlines/grades/Personal Studio route evidence.
5. **FC-005 / P1:** complete campus publish → targeted notification → student deep link.
6. **FC-006 / P1:** complete administrator users, academic structure, sections, timetable, and aggregate reports only where contracts exist.
7. **FC-007 / P1:** replace shared profile/settings/search placeholders or explicitly defer them with product approval.
8. **FC-008 / P2:** resolve scheduler, risk, rewards, upload, timezone, and preference persistence decisions.
9. **FC-009 / P2:** add route metadata, titles, focus movement, responsive/keyboard/reduced-motion evidence across inventory.
10. **FC-010 / P3:** optional onboarding/help/offline/PWA/search/role editor/audit/export/3D work.

