# Smoke tests and smoke-clear

Smoke tests prove the critical path works on a clean machine. They are not a full unit suite.

## Scripts to add at repo root

### `scripts/smoke-clear.sh`
Purpose: reset local state so smokes are deterministic.

Expected behavior:
1. Drop and recreate `educentrix_dev` (or migrate:undo:all + migrate + seed).
2. Clear API upload temp directories if any.
3. Clear local caches that can poison smoke.
4. Print what was cleared.

Suggested shape:
```bash
#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "[smoke-clear] resetting database"
# Prefer sequelize seed undo + migrate refresh from apps/api
npm run db:reset -w @educentrix/api

echo "[smoke-clear] clearing tmp uploads"
rm -rf apps/api/tmp/uploads/* 2>/dev/null || true

echo "[smoke-clear] done"
```

Wire `db:reset` in `apps/api/package.json` to a safe local-only script, for example:
```bash
npx sequelize-cli db:seed:undo:all || true
npx sequelize-cli db:migrate:undo:all || true
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

Never point smoke-clear at production.

### `scripts/smoke.sh`
Purpose: hit live local API (and light web checks) and exit non-zero on failure.

Suggested shape:
```bash
#!/usr/bin/env bash
set -euo pipefail
API_URL="${API_URL:-http://localhost:4000}"

pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; exit 1; }

# Foundation
code=$(curl -s -o /tmp/health.json -w "%{http_code}" "$API_URL/api/health")
[[ "$code" == "200" ]] || fail "health status $code"
grep -q '"ok":true\|"ok": true' /tmp/health.json && pass "health" || fail "health body"

code=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/api/docs/")
[[ "$code" == "200" ]] || fail "swagger"
pass "swagger"

# Auth (after Phase 1)
# register/login/me checks go here as modules land

echo "ALL SMOKE CHECKS PASSED"
```

Grow this file phase by phase. Each module prompt lists the exact smoke cases to append.

## Module smoke matrix
| Phase | Must pass |
|---|---|
| 0 Foundation | health 200; swagger 200 |
| 1 Auth | register; login; me with token; reject bad token |
| 2 Academic Hub | teacher creates course/assignment; student lists |
| 3 Uploads | auth upload returns URL; unauth rejected |
| 4 Productivity | create habit; check-in; planner CRUD |
| 5 Gamification | rewarded action increments XP |
| 6 Notice Board | admin creates event; student filters by category |
| 7 Notifications | list contains campus + deadline fixtures |
| 8 Preferences | PUT then GET round-trip |
| 9 Integration | full ordered path after smoke-clear |

## How to run
```bash
# terminal A
npm run dev -w @educentrix/api

# terminal B
./scripts/smoke-clear.sh
./scripts/smoke.sh
```

## Rules
1. If smoke fails, fix before starting a new module.
2. After fixing, re-run clear + smoke.
3. Record smoke command + result in the module note under `intern-context/`.
4. Do not delete failing assertions to "make green".
