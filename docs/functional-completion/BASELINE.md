# Phase 00 Baseline

Date: 2026-12-11
Branch: `codex/functional-completion-phase-00`
Base commit: `c88de90 Prepare EduCentrix project upload`

## Git safety

- Starting branch: `codex/upload-to-husnain-oss`, tracking `origin/codex/upload-to-husnain-oss`.
- Remotes: `origin` points to `https://github.com/UmarNawaz116/educentrix.git`; `partner` points to `https://github.com/husnain-oss/educentrix.git`.
- Stable frontend references found locally: tag `frontend-v3.0-stable`, branches `frontend/liquid-aurora-stable`, `feat/frontend-completion`, and `frontend/development`.
- A new branch was created without switching, deleting, resetting, or modifying another branch.
- Pre-existing user changes were preserved and excluded from the baseline commit: `docs/requirements-traceability.md`, the pre-existing `docs/functional-completion/` program files, and `artifacts/fyp-report-screens/`.

## Runtime

The documented mock development command was launched successfully:

```text
npm run dev:mock -- --host 127.0.0.1 --port 5173
http://127.0.0.1:5173/
```

Playwright Chromium verified demo authentication and route rendering for:

| Role | Route | Rendered heading | Result |
| --- | --- | --- | --- |
| Student | `/student/dashboard` | `Good morning, Amina` | Passed |
| Faculty | `/faculty/dashboard` | `Teaching overview, Dr. Hammad` | Passed |
| Administrator | `/admin/dashboard` | `Institutional operations,made visible.` | Passed |

Screenshots are retained in `artifacts/phase-00-baseline/`:

- `login-desktop.png`
- `student-dashboard-desktop.png`
- `faculty-dashboard-desktop.png`
- `admin-dashboard-desktop.png`

The in-app browser was also attempted. It reached the local page but the current dev runtime emitted an `Invalid hook call` / `useContext` failure and showed the application error state. This is recorded as a separate browser-surface issue; Playwright Chromium is the repository's existing browser verification path.

## Automated baseline

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test`: passed, 7 files and 23 tests.
- `npm run build`: passed, with Vite warnings for chunks over 500 kB.
- `npm run test:e2e`: 21 passed and 18 failed across desktop, mobile, and tablet Chromium. Existing failures include stale `Institution overview` text, missing `View notifications`, and ambiguous duplicate `Courses`/assessment links. Failure artifacts are under `test-results/`.

No baseline result is treated as proof of live backend integration. The app was run in mock/test mode only.
