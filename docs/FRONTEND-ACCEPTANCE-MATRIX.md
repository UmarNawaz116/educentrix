# EduCentrix final frontend acceptance matrix

Evidence date: 2026-12-12. Classification is intentionally limited to the frontend-only MSW demonstration.

| Area | Route/component and source | Shared mock/persistence | Browser evidence | Automated evidence | Status | Remaining dependency |
|---|---|---|---|---|---|---|
| Administrator authentication/dashboard/directories | `/admin/*`, `src/features/administration/ui` | Auth and admin handlers; demo store | Admin shell screenshot and admin enrollment flow | Desktop auth/admin E2E | VERIFIED MOCK/DEMO COMPLETE | Backend authorization in production |
| User creation and permitted updates | `/admin/users/new`, `admin-user-create-form.tsx`, user management page | Admin user handler and shared demo directory | Form implementation audited; created records are fictional and persist | Typecheck/lint; directory invalidation covered by implementation | VERIFIED MOCK/DEMO COMPLETE | Account activation/invitation remains backend-owned |
| Teacher allocation and enrollment | `/admin/sections`, `/admin/enrollments` | Shared sections, allocations, enrollments | Enrollment creation, duplicate prevention and refresh persistence verified | `admin-enrollment-workflow.spec.ts` | VERIFIED MOCK/DEMO COMPLETE | Broader new-user allocation browser evidence remains a follow-up |
| Faculty course/roster/gradebook | `/faculty/courses`, `/faculty/gradebook` | Assigned sections, rosters, grades | Faculty teaching workflow and published feedback verified | Faculty E2E and unit tests | VERIFIED MOCK/DEMO COMPLETE | Backend authorization |
| Assignment builder/submission/grading | `/faculty/assessments`, `/student/assignments` | Academic handlers plus IndexedDB demo file storage | Real file bytes saved/restored/reviewed; draft marks hidden; published feedback visible | Assignment and faculty workflow E2E | VERIFIED MOCK/DEMO COMPLETE | Remote upload/security and malware scanning |
| Quiz builder/attempt/results | `/faculty/quizzes`, `/student/quizzes` | Shared quiz records and attempt handlers | Answer persistence, refresh recovery, submit and published result verified | Quiz workflow E2E | VERIFIED MOCK/DEMO COMPLETE | Production answer confidentiality and secure timing |
| Smart Assessment Scheduler | Assessment builder scheduler panel | Supplied scheduler fixtures | Fourteen-day display, recommendations, apply and calendar persistence verified | 10 deterministic scheduler scenarios plus E2E | VERIFIED MOCK/DEMO COMPLETE | Real scheduling/AI service |
| Academic Risk Detector | `/faculty/insights` | Section-linked fictional risk snapshots | Low/medium/high, stale/pending/unavailable states and scope verified | Risk workflow E2E | VERIFIED MOCK/DEMO COMPLETE | Real risk evaluation and governance |
| Student dashboard/courses/materials/calendar/grades/progress | `/student/*` | Shared academic records and query adapters | Course, calendar, submission, grade and role-shell workflows verified | Student academic E2E | VERIFIED MOCK/DEMO COMPLETE | Backend-authoritative records |
| Personal Space, habits, planner, goals/skills, XP and streaks | Existing student Personal Space routes | Existing feature adapters and browser persistence | Existing screens preserved; not all mutation paths were re-run in Phase 10 | Existing unit/build checks | PARTIAL | Dedicated browser acceptance pass for every mutation |
| Campus events and notifications | Existing campus/notification routes and shell popover | Existing event/notification handlers | Notification navigation and shell interactions verified; campus management preserved | Shell/auth E2E | VERIFIED MOCK/DEMO COMPLETE | Live institutional event/notification service |
| Appearance/accessibility preferences | Appearance settings and shell | Browser preference persistence | Existing themes, day/night controls, reduced-motion tokens and shell focus states preserved | Lint/typecheck/build; visual screenshots | VERIFIED MOCK/DEMO COMPLETE | Full WCAG audit and assistive-technology study |
| Responsive navigation | App shell compact bar and drawer | No data dependency | Mobile student/admin shell flows pass; faculty controls remain under targeted responsive repair | Mobile E2E currently has 3 remaining failures in grading/quiz/scheduler hit-testing | PARTIAL | Complete mobile card hit-testing repair |
| PWA behavior | `vite.config.ts`, public assets | Frontend build/runtime assets | Manifest/service-worker configuration inspected; offline production install not re-run | Production build | PARTIAL | Device install/offline acceptance |

## Architecture classification

- **VERIFIED FRONTEND COMPLETE:** React/Vite source, typed adapters, routes, query/cache integration, forms, persistence adapters, themes and accessibility primitives.
- **VERIFIED MOCK/DEMO COMPLETE:** Shared MSW records and the connected administrator, faculty and student academic workflows listed above.
- **PARTIAL:** Personal Space mutation matrix, PWA install/offline behavior, and the remaining mobile faculty card hit-testing failures.
- **DEFERRED BACKEND/AI INTEGRATION:** PostgreSQL, live endpoint alignment, production auth/security, remote uploads, authoritative grading, AI scheduling and AI risk evaluation.

No source `index.html` was opened with the file protocol. The supported launch is `npm run dev:mock`, served at `http://127.0.0.1:5173`.
