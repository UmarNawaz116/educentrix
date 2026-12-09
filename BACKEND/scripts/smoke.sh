#!/usr/bin/env bash
# Foundation-ready smoke runner. Extend per phase in Docs/SMOKE_TESTS.md
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

API_URL="${API_URL:-http://localhost:4000}"

pass() { echo "PASS  $*"; }
fail() { echo "FAIL  $*"; exit 1; }
skip() { echo "SKIP  $*"; }

echo "[smoke] API_URL=$API_URL"

if ! curl -sS -o /tmp/educentrix_health.json -w "%{http_code}" "$API_URL/api/health" >/tmp/educentrix_health.code; then
  fail "API not reachable at $API_URL (start api first: npm run dev -w @educentrix/api)"
fi

code="$(cat /tmp/educentrix_health.code)"
[[ "$code" == "200" ]] || fail "health HTTP $code"
if grep -Eq '"ok"[[:space:]]*:[[:space:]]*true' /tmp/educentrix_health.json; then
  pass "health"
else
  fail "health body missing ok:true"
fi

docs_code="$(curl -sS -o /dev/null -w "%{http_code}" "$API_URL/api/docs/" || true)"
if [[ "$docs_code" == "200" || "$docs_code" == "301" || "$docs_code" == "302" ]]; then
  pass "swagger docs ($docs_code)"
else
  fail "swagger docs HTTP $docs_code"
fi

# Later phases append checks below this line.
# Auth / Academic Hub / Uploads / Productivity / Gamification / Events / Notifications / Preferences

echo "ALL CURRENT SMOKE CHECKS PASSED"
echo "Next: implement prompts under prompts/ and extend this script phase by phase."
