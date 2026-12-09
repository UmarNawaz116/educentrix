# Onboarding plan (Mirza Muhammad Husnain)

Supervisor: Abdullah Ashraf (SNKOSOl)  
Role: Backend Engineer Intern (remote)  
Product: Educentrix.online non-AI modules  
Dates: 16 Sep 2026 to 28 Oct 2026

## Day 0 checklist (before coding)
1. Read `Docs/ARCHITECTURE.md`.
2. Read `Docs/IMPLEMENTATION_PLAN.md`.
3. Skim `Docs/SMOKE_TESTS.md` and `Docs/GRAPHIFY_INTERN_UPDATES.md`.
4. Install tools from `Docs/SETUP.md` and `Docs/TOOLING.md`.
5. Copy `COPILOT_INSTRUCTIONS.md` into your Copilot custom instructions (or pin it in chat).
6. Confirm AI modules are **out of scope** for this internship track.

## Week map (high level)
| Week | Focus | Exit criteria |
|---|---|---|
| 1 | Tooling + monorepo + shared package + smoke harness | `scripts/smoke.sh` runs and passes foundation checks |
| 2 | Auth (JWT, roles) | register/login/me smoke green |
| 3 | Academic Hub core APIs + uploads | CRUD smoke for courses/assignments + upload |
| 4 | Productivity + Gamification backends | habits/planner/XP smoke green |
| 5 | Notice Board + Notifications | events + notification cron smoke green |
| 6 | Preferences + integration polish + context docs | full non-AI smoke path green; intern-context updated |

Adjust dates with Abdullah if blockers appear. Do not skip smoke gates.

## Daily working loop
1. Pick the next incomplete item from `IMPLEMENTATION_PLAN.md`.
2. Open the matching prompt under `prompts/<module>/`.
3. Paste into Copilot with the expected outcomes listed in that prompt.
4. Implement with CLI-first installs.
5. Run module smoke, then full `scripts/smoke.sh` if the module is foundational.
6. If DB is dirty, run `scripts/smoke-clear.sh` then re-smoke.
7. Update `intern-context/` notes for that day/module.
8. Run `graphify update intern-context`.
9. Push and send Abdullah a short summary (what, how to test, one theory note).

## What good looks like
- Shared models live in `packages/shared`, not duplicated.
- Endpoints documented in Swagger.
- Happy path + auth failure covered by smoke.
- No AI/risk/scheduler work mixed into PRs.
- Intern Graphify context stays current.

## Communication defaults
- Blockers older than one working day: message Abdullah.
- Prefer small vertical slices over giant branches.
- Ask before changing stack choices in `ARCHITECTURE.md`.
