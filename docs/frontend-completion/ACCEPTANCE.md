# Phase 20 strict frontend acceptance audit

Date: 2026-12-05

## Evidence boundary

This audit distinguishes implemented mock-client behavior from verified backend/AI integration. The repository contains 7 passing Vitest files with 21 tests, and the latest Playwright run produced 24 passing and 15 failing tests across desktop, tablet, and mobile projects. No complete WCAG 2.2 AA claim is made because no axe command is configured and manual browser evidence is incomplete.

## Compulsory requirement matrix

| Requirement | Implementation evidence | Automated/manual evidence | Status | Dependency or gap |
|---|---|---|---|---|
| FYP-001 roles and critical flows | `src/app/router/router.tsx`, role shells, auth mocks | Auth/shell E2E partially passes; 15 E2E failures remain | Partial | Complete route coverage and real backend auth pending |
| FYP-002 academic records | student/faculty/admin adapters and MSW handlers | Unit/connected workflow coverage exists; cross-role E2E failures | Partial | Several route families still broad/wildcard |
| FYP-003 scheduler | No verified scheduler route/contract evidence in current route implementation | No passing scheduler suite present | Blocked | Approved scheduler API and ten scenarios required |
| FYP-004 risk detector | `src/features/faculty/ui/faculty-risk-page.tsx` | No complete classification/failure evidence | Partial | AI contract, freshness, visibility and scenario tests pending |
| FYP-005 rewards | Personal-space/achievement UI and mock records | No full reward acceptance suite | Partial | Backend-approved reward history/rules pending |
| FYP-006 campus lifecycle | `src/features/campus`, admin campus handlers | Phase 14 checks passed; browser evidence absent | Partial | Real publication timing and durable save contract pending |
| FYP-007 notifications | notification API, shell, center, MSW | Phase 15 checks passed; E2E selector failure | Partial | Preference mutation/reminder policy pending |
| FYP-008 themes/preferences | appearance provider/page and dashboard preferences | Vitest passed; live eight-combination evidence absent | Partial | Density/server preference contract pending |
| FYP-009 SUS study | `USABILITY-STUDY.md` procedure | No participants/results | Blocked | Supervisor approval and real study required |
| FYP-010 Personal Studio | `src/features/personal-space` | No complete 90-day/cross-route acceptance evidence | Partial | Persistence schemas and deadline merge contract pending |
| FYP-011 role dashboards | student/faculty/admin dashboard pages | Visual/E2E coverage partial | Partial | Aggregate definitions and route evidence pending |
| FYP-012 submissions | student assessment detail and mock submission handlers | Connected tests exist; faculty workflow fails in latest E2E | Partial | Real uploads, late policy, idempotency pending |
| FYP-013 faculty assessment/grading | faculty portal and mock records | Latest faculty workflow fails | Partial | Dedicated grading routes and concurrency evidence pending |
| FYP-014 administration | admin portal and campus operations | No complete admin CRUD suite | Partial | Users/departments/programs/sections/timetable routes incomplete |
| FYP-015 calendar/timezone | student calendar and adapters | Covered by a failing dependent workflow; no manual evidence | Partial | Faculty/admin calendar and approved timezone policy pending |
| FYP-016 quiz records | student quiz record page and faculty quiz records | Unit/UI implementation exists; no full acceptance evidence | Partial | No live quiz engine by design; publish/grading evidence pending |

## Mandatory workflow audit

1–7 connected faculty-create → student-submit → faculty-grade → student-view result: implemented in mock seams but not accepted; latest faculty E2E fails, so status is **partial**.

8 quiz records: **partial**, records exist but full cross-role evidence is missing.

9–10 administrator course/section/enrollment propagation: **partial/blocked by route and contract coverage**.

11–13 campus publication and notification synchronization: **partial**, mock behavior exists and Phase 14/15 checks passed, browser evidence and durable preference coverage are missing.

14–16 scheduler: **blocked**, no verified implementation/evidence for the required 14-day/three-recommendation/ten-scenario gate.

17 risk states: **partial**, faculty UI exists but complete API fixtures and evidence are absent.

18–20 habits, deadlines, goals, skills, XP, levels, badges, streaks: **partial**, UI/mock records exist but full persistence and acceptance evidence are absent.

21–23 themes, widgets, preference persistence: **partial**, local provider tests pass; live all-combination/browser evidence is absent.

24 mobile critical workflows: **partial**, Playwright projects exercise mobile/tablet, but dependent workflow failures remain.

## Engineering results

- Lint: passed.
- Strict typecheck: passed.
- Unit tests: 21 passed across 7 files.
- E2E: 24 passed, 15 failed.
- Accessibility automation: skipped; no configured axe/Accessibility Insights command.
- Production build: passed with Vite large-chunk warning.
- Browser screenshots/manual visual audit: not verified in this acceptance turn.
- Root README and setup/testing/integration/usability/limitations documentation: added in this audit.

## Final disposition

The repository is **not accepted as production-ready**. It is a functioning mock-backed frontend foundation with substantial implemented student/dashboard/auth/campus/notification behavior, but compulsory cross-role, scheduler, risk, administration, accessibility, browser-evidence, and real-backend integration gates remain partial or blocked.
