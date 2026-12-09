#!/usr/bin/env bash
# Reset local smoke state. Safe for local educentrix_dev only.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "[smoke-clear] start"

echo "[smoke-clear] database reset skipped (no foundation database reset configured)"

rm -rf apps/api/tmp/uploads
mkdir -p apps/api/tmp/uploads
echo "[smoke-clear] cleared apps/api/tmp/uploads"

echo "[smoke-clear] done"
echo "Next: ./scripts/smoke.sh"
