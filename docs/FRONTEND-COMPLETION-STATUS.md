# Frontend-only Phase 00 status

Status: standalone frontend separation implemented on `codex/functional-completion-phase-00`.

## Checkpoint

- Safe checkpoint branch: `backup/frontend-only-separation-2026-12-11`
- Checkpoint commit: `d081350` (`checkpoint: preserve frontend work before separation`)
- Stable remote backup already present: `origin/frontend/liquid-aurora-stable` at `38ba524`; `origin/frontend/development` at `77adb05`.
- No shared branch was modified, merged, reset, or force-pushed.

## Separation result

Removed the tracked `BACKEND/` subtree containing the Express API, Sequelize/PostgreSQL models and migrations, seeders, backend tests, server build output, backend web app, scripts, and service implementation. The frontend source, API adapters, typed schemas, MSW worker/handlers, demo store, assets, Liquid Aurora tokens, route guards, persistence, and automated tests remain.

The active client starts with `npm run dev:mock` at `http://127.0.0.1:5173`. It does not require a backend, PostgreSQL, or AI service. API mode remains an explicit integration path.

## Verification record

## Verification performed

- `npm run dev:mock`: Vite served the demo at `http://127.0.0.1:5173/`; a clean browser-origin verification used the same command on port `5176` to avoid an existing service-worker cache.
- Browser: cinematic login rendered; student, faculty, and administrator demo sign-in worked; student dashboard and `/student/courses` deep link rendered after refresh; faculty dashboard, risk, and scheduler routes rendered; administrator dashboard rendered; logout returned to login; no backend process was required; no new console errors were observed in the successful flows.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: 26 passed, 2 failed across 9 files. The two failures are existing `RequireAuth` test assumptions: custom `auth/me` fixtures do not seed the dashboard session used by the subsequent dashboard query, and the role-mismatch assertion receives the shell rather than the expected forbidden page. This remains a test blocker to resolve separately.
- `npm run build`: passed with the existing large-chunk warning. Main JavaScript is approximately 251 kB gzip; the student dashboard chunk is approximately 115 kB gzip.
- `npm run test:e2e`: 19 passed, 20 failed across desktop/mobile/tablet. The failures are existing contract drift and test isolation issues: stale `View notifications` and administrator heading selectors, tablet duplicate `Courses` matches, and connected workflow state/selector failures. The 19 passing tests include auth failure recovery, shell controls, search, logout, and visual login/dashboard coverage.

## Remaining blockers

The frontend-only separation is operational for manual demo flows, but the phase gate is not fully green until the two unit-test fixture assumptions and the 20 failing E2E cases are reconciled. Those fixes should remain frontend test maintenance and contract clarification; they do not justify restoring backend code or adding client-side business rules.

## Phase 01 — Administrative user creation

Status: implemented on the active frontend-only working copy. No backend, database, password, invitation, or live API implementation was added.

### Delivered

- Added the administrator `Add user` workflow at `/admin/users/new`, with canonical `student`, `teacher`, and `admin` roles. The UI presents Teacher / Faculty without introducing a second internal role identifier.
- Added a reusable React Hook Form + Zod form with conditional student registration validation, email/name validation, normalized email and identifier handling, field-level errors, form-level API errors, cancel behavior, success feedback, and submission disabling while a request is pending.
- Extended the MSW admin user handlers with administrator-only authorization, search/role filtering, normalized duplicate email and institutional identifier detection, a deterministic offline error fixture, and persistence into the shared demo repository.
- Updated the administrator dashboard user metric and query invalidation so newly created records are reflected in the management directory and dashboard counts.
- Deliberately did not collect passwords or claim that a real account was activated. Created records are fictional institutional records; server authentication and activation remain separate concerns.

### Browser evidence

Verified against the actual Vite demo server at `http://127.0.0.1:5176/` using the existing Admin demo login:

- Valid Student, Teacher / Faculty, and Administrator creations succeeded.
- Empty submission displayed required-field validation.
- Duplicate email detection returned `A user with this email or institutional identifier already exists.`
- The deterministic network fixture returned the recoverable connection error.
- Created Nadia, Owen, and Priya records appeared in the administrator directory, search results, and remained present after a browser refresh.
- Student demo access to `/admin/users` was rejected and routed to `/forbidden` with `Access restricted`.
- The cinematic login and existing administrator shell remained intact during the workflow.

### Automated verification

- Verified through the actual Vite server at `http://127.0.0.1:5173` using `npm run dev -- --host 127.0.0.1 --mode test`.
- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.
- Existing Phase 00 E2E contract-drift/isolation failures remain documented above; no backend code was restored to address them.

### Current limitations

- The canonical frontend user model currently supports name, email, role, active status, and student registration number for this workflow. Department, program, employee identifier, designation, and other institutional fields were not fabricated where the existing frontend contract does not define them.
- New demo records are not production-authenticated accounts and cannot be used to sign in; no real credentials or sensitive institutional data are stored.

## Phase 02 — Teacher-to-course and section allocation

Status: implemented and verified on the active frontend-only working copy.

### Delivered

- Added the administrator Teacher allocation workspace at `/admin/sections`, linked from Academic setup.
- Used the existing canonical relationship fields: `DemoCourse.facultyId` for the course offering and `DemoSection.facultyId` for the specific section. The demo model represents one current faculty assignment per course/section; no multi-instructor semantics were invented.
- Added searchable section filtering, term/course/section selection, eligible active faculty selection, review summary, assignment, reassignment, removal, loading, empty, error, success, and confirmation states.
- Added administrator-only MSW `GET /admin/allocations`, `POST /admin/allocations`, and `DELETE /admin/allocations/:sectionId` handlers. They validate references, prevent duplicate assignments, persist changes through the shared demo store, update faculty enrollment access, and preserve assessment/submission records.
- Updated course and student-section responses with instructor summaries, and corrected the faculty adapter to use nested course records so assigned faculty see the actual course code and title.
- Invalidated related admin, faculty, and student query keys after mutations.

### Browser evidence

Verified against the actual Vite demo server at `http://127.0.0.1:5176/`:

- Admin allocation page loaded with existing assignments and the Phase 01-created `Owen Demo Faculty` in the eligible teacher list.
- `CS 301 · Section A` was reassigned to Owen; the save feedback appeared and the assignment remained after refresh.
- Repeating the same assignment was rejected by the mock API and surfaced the allocation error without creating a duplicate relationship.
- The section was reassigned to the existing Faculty demo identity, `Dr. Hammad Iqbal`, for cross-role verification. Faculty `/faculty/courses` then displayed `CS 301 · Human-centred computing`; Student `/student/courses` displayed `Instructor: Dr. Hammad Iqbal`.
- Student access to `/admin/sections` routed to `/forbidden` with `Access restricted`.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.

### Current limitations

- Phase 01-created users remain fictional institutional records without sign-in credentials, so cross-role browser verification uses the existing Faculty demo identity after reassignment.
- Invalid references are rejected by the MSW handler; the UI only exposes valid shared-record selectors.
- Live backend route alignment and authoritative authorization remain deferred by design.

## Phase 03 — Student enrollment and roster management

Status: implemented on the active frontend-only working copy. The focused enrollment browser workflow passes; broader pre-existing E2E selector drift remains documented below.

### Delivered

- Added administrator Enrollment management at `/admin/enrollments`, linked from the administrator Academic setup navigation.
- Added shared student, term, course, section, enrollment-status, search, filter, review, change-section, withdrawal, reactivation, loading, empty, validation, error, success, and refresh-persistence states.
- Added administrator-only MSW `GET /admin/enrollments`, `POST /admin/enrollments`, and `PATCH /admin/enrollments/:enrollmentId` handlers backed by the central demo store.
- Enforced active-student eligibility, section/course relationship validation, duplicate active-enrollment prevention, represented section capacity, and term-aware section selection.
- Preserved assessment, submission, and grade records when changing or withdrawing enrollment. Withdrawn relationships no longer grant current course, assessment, calendar, or faculty-roster access.
- Updated student dashboard/course/calendar access and faculty roster filtering to use active enrollment relationships. Unauthorized students cannot open unrelated course workspaces by guessing a course ID.

### Browser and screenshot evidence

The focused Playwright test `tests/e2e/admin-enrollment-workflow.spec.ts` passed on the desktop Chromium project:

- Existing student Omar Siddiqui was enrolled in DS 210, and the success state appeared.
- The duplicate active enrollment attempt was rejected with the mock API conflict message.
- Browser reload preserved the new enrollment in the administrator directory.
- Screenshot: `test-results/admin-enrollment-workflow--6c4c9-sts-and-prevents-duplicates-desktop-chromium/admin-enrollment.png`.

The screenshot demonstrates the Liquid Aurora administrator enrollment surface and the persisted DS 210 relationship. A fresh in-app browser connector was unavailable during this turn, so I am not claiming additional interactive faculty/student screenshot evidence beyond the passing Playwright workflow and the existing Phase 02 cross-role evidence.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.
- `npx playwright test tests/e2e/admin-enrollment-workflow.spec.ts --project=desktop-chromium`: passed — 1 test.
- Existing `tests/e2e/student-academic-workflows.spec.ts` remains blocked by its pre-existing non-unique `Courses` link selector; this is unrelated to the enrollment implementation.

### Current limitations

- Phase 01-created student records are immediately returned by the shared admin enrollment API, but they remain fictional directory records without sign-in credentials. Cross-role sign-in for a newly created student is therefore not represented as production account activation.
- The current demo has one academic term and uses the existing single-section-per-course fixture relationships; no unsupported university enrollment policy was added.
- Failed-operation retry UI is implemented through the shared mutation error state, but no dedicated enrollment network-failure fixture exists in the current demo contract.

## Phase 04 — Faculty assignment and quiz workflows

Status: implemented on the active frontend-only working copy. The faculty create/publish path and frontend quiz-taking path are connected to the shared MSW store.

### Delivered

- Repaired the faculty assessment adapter to create through the existing `/assessments` contract and publish through `/assessments/:id/publish`; the previous publish adapter was an intentional hard failure.
- Assessment creation now uses assigned teaching sections, preserves draft records, validates title/instructions/date/marks, and persists scheduler-selected dates.
- Added quiz duration, attempt limit, question creation/removal, answer options, correct-answer selection, per-question marks, and total-mark validation.
- Added persisted objective quiz questions and `quizAttempts` to the central demo store. Published quizzes are available only to active enrolled students; attempts are scored in the frontend demonstration and duplicate attempts are rejected at the mock boundary.
- Added student quiz-taking UI with answer validation, submission loading/error states, result receipt, and attempt-limit protection. Assignment submission behavior and existing grading records remain unchanged.

### Browser and screenshot evidence

- The existing Playwright faculty workflow now reaches the student-facing published assessment after faculty draft creation and publication. It then stops at a pre-existing non-unique `Field observation brief` link selector in the test (`Assignment center` renders both the list row and timeline link); this is test-selector drift, not a failed assessment API operation.
- The run confirmed `POST /api/v1/assessments` returns the created draft and the existing publish route is reachable. No browser connector was available in this turn for an additional manual screenshot.

### Automated verification

- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npx playwright test tests/e2e/faculty-teaching-workflows.spec.ts --project=desktop-chromium`: reaches the published student record, then remains blocked by the pre-existing duplicate link selector described above.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.

### Current limitations

- The quiz demo supports single-answer multiple-choice and true/false records only; it is not a production examination engine and does not claim server-side security or authoritative timing.
- Existing assignment forms still expose the established demo submission metadata behavior rather than private blob upload. Live route alignment remains deferred in `docs/DEFERRED-BACKEND-INTEGRATION.md`.

## Phase 05 — Assignment file handling and submission lifecycle

Status: implemented and verified in the frontend-only demo.

### Delivered

- Replaced the previous filename/text-only submission path with `src/shared/storage/demo-file-storage.ts`, an IndexedDB-backed browser file adapter with a small in-memory fallback for environments without IndexedDB.
- Draft files are stored before a draft is acknowledged, draft metadata is kept separately in localStorage, and refresh restores the actual Blob and filename. Files are linked to the final submission identifier after the mock submission succeeds.
- Submission records now carry attachment metadata: stable file ID, submission/assessment/student references, name, MIME type, byte size, last-modified time, and creation time.
- Added assignment-specific MIME/size validation, empty-file rejection, replacement/removal handling, storage-failure messaging, duplicate-submission protection, late-submission enforcement, and resubmission support when the assignment record permits it.
- Faculty grading now renders the same shared Blob as an image/PDF preview where safe and provides a download fallback for other formats. Object URLs are revoked on cleanup.
- Existing draft grading and published feedback behavior remains connected to the same submission record.

### Browser evidence

Focused Playwright workflow passed:

- `tests/e2e/assignment-file-submission.spec.ts`
- Selected an actual PDF buffer, saved a draft, reloaded, restored `evidence.pdf`, submitted it, opened the same attachment from faculty grading, downloaded it, and compared downloaded bytes to the original buffer.
- Screenshot: `test-results/assignment-file-submission-*/faculty-submission-file.png`.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.
- `npx playwright test tests/e2e/assignment-file-submission.spec.ts --project=desktop-chromium`: passed — 1 test.

### Future integration boundary and limitations

- Demo files are local to the browser origin/profile and are not uploaded to a server, cloud bucket, or institutional storage. The adapter is the replacement point for a future multipart/form-data or signed-upload implementation.
- Client-side MIME/size checks and IndexedDB isolation are demonstration controls, not malware scanning, server authorization, or production file security. HTML/executable content is never rendered inline.
- The existing broad faculty workflow test still has its unrelated duplicate student-link selector issue documented in Phase 04.

## Phase 06 — Student online quiz-taking and answer submission

Status: implemented and verified in the frontend-only demo.

### Delivered

- Extended the central quiz attempt model with `in_progress` and `submitted` states, stable `startedAt`/`deadlineAt` values, persisted answers, review markers, score, receipt time, and result-publication state.
- Added explicit start/resume, question navigation, previous/next controls, answered indicators, mark-for-review, countdown timer, refresh recovery, save-progress, unanswered review, confirmation, idempotent submit, and timeout submission behavior.
- Added shared mock start/save/submit routes with enrollment, availability, due-date, attempt-limit, and closed-attempt checks. Objective questions are evaluated in the mock service, not the presentation component.
- Removed quiz answer keys from student assessment responses before result publication. Faculty can inspect shared attempts and publish results; published quiz scores flow into the existing grade/notification records.
- Preserved the existing assignment submission path and Liquid Aurora shell. No production examination security, proctoring, authoritative timing, or server-side answer confidentiality is claimed.

### Browser evidence

The focused Playwright workflow passed on desktop Chromium:

- `tests/e2e/quiz-taking-workflow.spec.ts`
- Student opened the published `Methods quiz 02`, started it, answered multiple questions, navigated, refreshed, recovered the active attempt, submitted with confirmation, and received a saved receipt.
- Faculty opened the same shared quiz record, saw the attempt, and published the result.
- Student returned to the Gradebook and saw the published `Methods quiz 02` result.
- Screenshot: `test-results/quiz-taking-workflow-takes-17bb1-pt-and-publishes-its-result-desktop-chromium/student-quiz-receipt.png`.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 30 tests across 10 files.
- `npm run build`: passed with the existing Vite large-chunk warning.
- `npx playwright test tests/e2e/quiz-taking-workflow.spec.ts --project=desktop-chromium`: passed — 1 test.

### Current limitations

- The demo supports single-answer multiple-choice and true/false questions, with deterministic local evaluation. Subjective/manual review question types remain outside the current builder contract.
- Browser persistence is local to the origin/profile and cannot provide production answer confidentiality or tamper-proof timing. Backend route alignment, authoritative grading, and secure examination infrastructure remain deferred.

## Phase 07 — Smart Assessment Scheduler

Status: implemented and verified in the frontend-only demo.

### Delivered

- Preserved the section-scoped mock scheduler contract and expanded its supplied fourteen-day response with timezone-safe day labels and existing published assessment commitments.
- Added explicit available, overloaded, unavailable, selected, insufficient-data, empty-recommendation, stale-response, failure and retry states without calculating workload in the browser.
- Recommendations preserve the service-supplied ranking and are limited to valid supplied dates; fewer than three recommendations remain fewer than three.
- Date selection is now separate from application. `Apply date to assessment` updates only the originating due-date field, retains other unsaved form values, and never publishes automatically.
- Overloaded supplied dates require an explicit override confirmation when the response permits overrides. Unavailable dates remain blocked. Changing section or assessment type clears the previous recommendation context.
- Re-enabled the shared calendar and task adapters used by the student calendar, allowing the saved/published date to flow through the existing academic calendar view.
- Added deterministic scheduler contract tests covering the ten requested scenarios.

### Browser evidence

Focused Playwright workflow passed on desktop Chromium:

- `tests/e2e/scheduler-workflow.spec.ts`
- Faculty entered title, instructions and submission rules, loaded the supplied fourteen-day window, confirmed 14 day controls and selected the ranked recommendation.
- Applying the recommendation preserved the other draft values, saved the draft, displayed the persisted due date in faculty detail, published the assessment, and showed the same assessment in the enrolled student's calendar.
- Screenshot: `test-results/scheduler-workflow-applies-28214-without-losing-draft-values-desktop-chromium/scheduler-fourteen-day-selection.png`.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 40 tests across 11 files, including the ten scheduler scenarios.
- `npm run build`: passed with the existing Vite large-chunk warning.
- `npx playwright test tests/e2e/scheduler-workflow.spec.ts --project=desktop-chromium`: passed — 1 test.

### Limitations

- Workload scores, overload classifications, eligibility, explanations, expiry and override policy remain supplied mock-service values. No AI or authoritative scheduling algorithm was implemented.
- The current browser demonstration persists assessment records through the existing demo store; live backend route alignment and publish-time server revalidation remain deferred.

## Phase 08 — Academic Risk Detector

Status: implemented and verified in the frontend-only demo.

### Delivered

- Added a dedicated `Risk Detector` navigation entry at `/faculty/insights` while preserving the existing student Academic Wellbeing/support surface.
- Replaced the section mock’s unconditional low-risk response with persisted, section-linked fictional fixtures for low, medium, high, stale, pending and unavailable states.
- Active enrolled students without a supplied snapshot receive `unknown` / `insufficient_data`; the UI never converts missing service data into low risk.
- Added assigned-section authorization, roster-derived student records, risk distribution counts, search, status filters, evaluation timestamps, stale indicators, evidence detail and supplied support guidance.
- Kept classifications and supporting indicators in the mock response/store boundary. No browser-side prediction, confidence score, probability or AI calculation was added.
- Added a focused Playwright workflow covering faculty navigation, medium/high records, filtering, search, evidence detail, stale/pending/unavailable states, screenshot capture and student route protection.

### Browser evidence

Focused Playwright workflow passed on desktop Chromium:

- `tests/e2e/faculty-risk-workflow.spec.ts`
- Faculty opened Risk Detector, saw Amina Rahman’s supplied medium record and Omar Siddiqui’s supplied high record, filtered high risk, searched and opened supplied evidence, then inspected stale, pending and unavailable section states.
- Student navigation to `/faculty/insights` was rejected by the existing faculty route guard.
- Screenshot: `test-results/faculty-risk-workflow-facu-643bd-ons-and-keeps-scope-private-desktop-chromium/faculty-risk-detector.png`.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed — 40 tests across 11 files.
- `npm run build`: passed with the existing Vite large-chunk warning.
- `npx playwright test tests/e2e/faculty-risk-workflow.spec.ts --project=desktop-chromium --workers=1`: passed — 1 test.

### Limitations

- Risk classifications, evidence, timestamps and support guidance are deterministic fictional mock responses. Weekly evaluation, model execution, explanation quality and AI accuracy remain external responsibilities.
- This frontend route guard is a demonstration boundary; backend authorization remains authoritative in a future integrated deployment.
- The demo store persists risk fixtures and academic relationships in browser storage. It does not provide production privacy, model confidentiality or institutional risk governance.

## Phase 09 - Standalone frontend cross-role connectivity

Status: completed and verified for the configured frontend demo workflows.

### Shared architecture audit and repairs

- Kept `src/mocks/demo-store.ts` as the shared source of truth for users, roles, courses, sections, allocations, enrollments, assessments, submissions, stored files, quiz attempts, grades, notifications, risk fixtures and scheduler responses. No competing role-specific academic repository was introduced.
- Confirmed logout clears TanStack Query state before returning to sign-in, preventing privileged cached records from leaking into another authenticated demo identity.
- Repaired the faculty grade publication adapter, which had been a hardcoded rejected promise. It now uses the existing mock publication route and preserves the draft-versus-published visibility boundary.
- Made the grade mock accept both the established adapter `PUT` payload (`marks`) and the existing mock/test `PATCH` payload (`score`) without duplicating grade records.
- Repaired the student course-material adapter to use the existing shared `/courses/:courseId/resources` mock contract, restoring course workspace material loading.
- Prevented the admin dashboard decorative atmosphere from expanding the document viewport horizontally at desktop widths.
- Updated stale E2E assertions to current accessible labels and current dashboard copy; no product behavior was bypassed.

### Verified connected workflows

- Admin enrollment: creates a shared enrollment, prevents duplicate active enrollment, and persists the visible roster row after refresh.
- Assignment lifecycle: faculty creates and publishes an assignment, the enrolled student sees it, a real local file is saved/restored/submitted, faculty opens the same stored bytes, draft marks stay hidden, published marks and feedback appear to the student, and the gradebook reflects the result.
- Quiz lifecycle: faculty-published questions are answered by the enrolled student, the attempt and timer recover after refresh, submission is idempotent, faculty sees the attempt and publishes the result, and the student gradebook receives the published score.
- Scheduler: supplied fourteen-day data and ranked recommendations are displayed, selection/application preserves unsaved assessment values, and the date persists through faculty and student calendar views.
- Risk detector: assigned-section scope, supplied low/medium/high and service-state records, filtering/search/detail evidence, and student route protection are verified.
- Authentication and role shells: student, faculty and administrator demo access, logout, invalid credentials, expired sessions, theme-aware application shells and the existing navigation controls are verified.

### Automated verification

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test -- --run`: passed - 40 tests across 11 files.
- `npm run build`: passed; Vite reports the existing large-chunk warning for the main bundle.
- `npx playwright test --project=desktop-chromium --workers=1`: passed - 18 tests, 18 passed, 0 failed, 0 skipped.

Browser evidence includes the existing screenshots for assignment file review, quiz receipt, scheduler date selection, faculty risk detector and the Phase 09 faculty grading workflow under `test-results/`.

### Remaining limitations

- This is a browser-local MSW demonstration. It does not provide live backend integration, production authentication/authorization, PostgreSQL, cloud file storage, secure answer confidentiality, malware scanning or authoritative AI/risk/scheduling execution.
- Newly created directory records remain fictional institutional records unless the backend activation/invitation contract is added; no real password or email account is created.
- The verified browser matrix for this phase is desktop Chromium. Unit and static checks are complete; mobile/tablet browser execution remains an additional QA pass rather than an unverified claim.
- Deferred live route differences remain documented in `docs/DEFERRED-BACKEND-INTEGRATION.md`.

## Phase 10 - Final strict frontend acceptance

Status: core standalone academic workflows verified; responsive faculty assessment controls remain partial.

### Confirmed repair

- Increased mobile main-content clearance above the fixed compact navigation in `src/app/shell/app-shell.tsx`.
- Added dense-card stacking protection for faculty grading and scheduler surfaces in `src/styles/globals.css`.
- Corrected stale root README documentation links.
- Added the detailed acceptance matrix at `docs/FRONTEND-ACCEPTANCE-MATRIX.md`.

### Actual verification

- Desktop Chromium: 18/18 passed in the complete E2E suite.
- Mobile Chromium: the initial complete run was 14/18 passed; risk navigation was repaired in the acceptance path and now passes independently. Three faculty assessment-detail mobile scenarios still time out because Playwright detects overlapping card hit regions around grading/quiz publication and scheduler controls.
- Unit tests, lint, typecheck and production build were previously green before the final responsive repair; they are rerun for the checkpoint after this section is written.

### Acceptance classification

- Core academic workflow: VERIFIED MOCK/DEMO COMPLETE.
- Responsive faculty grading/quiz/scheduler controls: PARTIAL, with reproducible mobile hit-testing defects remaining.
- Backend, PostgreSQL, live route alignment, real AI inference, remote uploads and production security: DEFERRED BACKEND/AI INTEGRATION.
