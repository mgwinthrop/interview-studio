#!/usr/bin/env bash
# Table-driven test for .factory/scripts/existing-tests-check.sh (CONTRACT.md rule 3).
#
# Each case builds a branch in a throwaway git repository and checks the exit code: 0 pass,
# 1 unapproved change to an existing test.
#
# Run from anywhere: bash tests/factory/existing-tests.test.sh (CI runs it on every pull
# request). Exit 0 when every case behaves as listed, 1 otherwise.

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
CHECK="$ROOT/.factory/scripts/existing-tests-check.sh"
PASS=0
FAIL=0

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

git -C "$WORK" init -q -b main
git -C "$WORK" config user.email test@example.invalid
git -C "$WORK" config user.name test
git -C "$WORK" config commit.gpgsign false

seed() {
  mkdir -p "$WORK/$(dirname "$1")"
  printf '%s\n' "${2:-base}" > "$WORK/$1"
}
seed apps/frontend/e2e/connection.spec.ts
seed apps/frontend/e2e/golden/connection-lost-start-over.json '{"a":1}'
seed apps/frontend/tests/unit/report.test.ts
seed apps/frontend/app/session/page.tsx
seed apps/backend/src/__tests__/conversation.test.ts
seed apps/backend/src/__tests__/fixtures/turns.json '[]'
seed apps/backend/src/sessionController.ts
seed apps/backend/src/delivery/metrics.test.ts
seed tests/factory/hook.test.sh
seed docs/contributing.md
git -C "$WORK" add -A
git -C "$WORK" commit -q -m base

# case <want: 0|1> <approved: true|false> <name> <shell steps run in the work tree>
case_() {
  local want="$1" approved="$2" name="$3" steps="$4" got
  git -C "$WORK" checkout -q -B case main
  (cd "$WORK" && eval "$steps" && git add -A && git commit -q --allow-empty -m case)
  (cd "$WORK" && APPROVED="$approved" bash "$CHECK" main HEAD >/dev/null 2>&1); got=$?
  if [ "$got" -eq "$want" ]; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
    printf 'FAIL  %-55s expected exit %s, got %s\n' "$name" "$want" "$got"
  fi
}

# --- Must fail: an existing test changes without the label --------------------------------
case_ 1 false 'modify an e2e spec' 'echo x >> apps/frontend/e2e/connection.spec.ts'
case_ 1 false 'modify a golden trace' 'echo "{\"a\":2}" > apps/frontend/e2e/golden/connection-lost-start-over.json'
case_ 1 false 'modify a frontend unit test' 'echo x >> apps/frontend/tests/unit/report.test.ts'
case_ 1 false 'modify a backend __tests__ file' 'echo x >> apps/backend/src/__tests__/conversation.test.ts'
case_ 1 false 'modify a fixture under __tests__' 'echo "[1]" > apps/backend/src/__tests__/fixtures/turns.json'
case_ 1 false 'modify a colocated *.test.ts' 'echo x >> apps/backend/src/delivery/metrics.test.ts'
case_ 1 false 'modify a factory test' 'echo x >> tests/factory/hook.test.sh'
case_ 1 false 'delete an e2e spec' 'git rm -q apps/frontend/e2e/connection.spec.ts'
case_ 1 false 'rename a test out of the test folder' 'git mv apps/frontend/tests/unit/report.test.ts apps/frontend/app/report-check.ts'
case_ 1 false 'change a test among other changes' 'echo x >> apps/frontend/app/session/page.tsx; echo x >> apps/frontend/e2e/connection.spec.ts'

# --- Must pass ---------------------------------------------------------------------------
case_ 0 false 'no change' ':'
case_ 0 false 'change app code only' 'echo x >> apps/frontend/app/session/page.tsx; echo x >> apps/backend/src/sessionController.ts'
case_ 0 false 'change docs only' 'echo x >> docs/contributing.md'
case_ 0 false 'add a new e2e spec' 'echo new > apps/frontend/e2e/start-over-clean.spec.ts'
case_ 0 false 'add a new golden' 'echo "{}" > apps/frontend/e2e/golden/new-trace.json'
case_ 0 false 'add a new backend test' 'echo new > apps/backend/src/__tests__/new.test.ts'
case_ 0 false 'add a test in the branch, then edit it' 'echo new > apps/frontend/tests/unit/new.test.ts; git add -A; git commit -q -m one; echo more >> apps/frontend/tests/unit/new.test.ts'
case_ 0 true  'modify an e2e spec with the label' 'echo x >> apps/frontend/e2e/connection.spec.ts'
case_ 0 true  'delete a golden with the label' 'git rm -q apps/frontend/e2e/golden/connection-lost-start-over.json'

# --- Usage -------------------------------------------------------------------------------
(cd "$WORK" && bash "$CHECK" >/dev/null 2>&1); got=$?
if [ "$got" -eq 2 ]; then PASS=$((PASS + 1)); else FAIL=$((FAIL + 1)); echo "FAIL  no base argument: expected exit 2, got $got"; fi

echo "existing-tests check: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
