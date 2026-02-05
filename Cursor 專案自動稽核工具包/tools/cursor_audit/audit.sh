#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-.}"
OUT="${2:-audit}"

mkdir -p "$ROOT/$OUT"
python3 "$ROOT/tools/cursor_audit/audit.py" --root "$ROOT" --out "$ROOT/$OUT"
echo ""
echo "[OK] Audit done -> $ROOT/$OUT/summary.md"
