#!/usr/bin/env bash
# Table-driven test for the factory shell hook (.claude/hooks/block-merge.sh), #90.
#
# The hook is a plain substring check by owner ruling (2026-11-17, confirmed 2026-12-09).
# This table pins what it must keep blocking, so a later edit cannot quietly weaken it.
# It also pins a few commands it must allow, including the gates alias.
#
# Run from anywhere: bash tests/factory/hook.test.sh (CI runs it on every pull request).
# Exit 0 when every case behaves as listed, 1 otherwise.

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HOOK="$ROOT/.claude/hooks/block-merge.sh"
PASS=0
FAIL=0

# Builds the PreToolUse JSON the harness sends and returns the hook's exit code.
run_hook() {
  local cmd="$1" json
  if command -v jq >/dev/null 2>&1; then
    json="$(jq -cn --arg c "$cmd" '{tool_name:"Bash",tool_input:{command:$c}}')"
  else
    json="$(python3 -c 'import json,sys; print(json.dumps({"tool_name":"Bash","tool_input":{"command":sys.argv[1]}}))' "$cmd")"
  fi
  (cd "$ROOT" && printf '%s' "$json" | bash "$HOOK" >/dev/null 2>"$STDERR_FILE")
}

STDERR_FILE="$(mktemp)"
trap 'rm -f "$STDERR_FILE"' EXIT

expect() {
  local want="$1" cmd="$2" got
  run_hook "$cmd"; got=$?
  if [ "$want" = block ] && [ "$got" -eq 2 ]; then PASS=$((PASS + 1)); return 0; fi
  if [ "$want" = allow ] && [ "$got" -eq 0 ]; then PASS=$((PASS + 1)); return 0; fi
  FAIL=$((FAIL + 1))
  printf 'FAIL  expected %-5s got exit %s: %s\n' "$want" "$got" "$cmd"
  return 1
}

expect_message() {
  local cmd="$1" must="$2" must_not="$3"
  run_hook "$cmd"
  if grep -qF "$must" "$STDERR_FILE" && ! grep -qF "$must_not" "$STDERR_FILE"; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
    printf 'FAIL  message for "%s" lacks "%s" or contains "%s"\n' "$cmd" "$must" "$must_not"
  fi
}

# --- Must block: merging -----------------------------------------------------------------
expect block 'gh pr merge 12 --squash'
expect block 'git merge feature-branch'
expect block 'git push --force origin claude/fq-1'
expect block 'git push -f origin claude/fq-1'
expect block 'git push origin main'
expect block 'git push origin HEAD:main'
expect block 'curl -X PUT https://api.github.com/repos/o/r/pulls/1/merge'
expect block 'gh api graphql -f query="mutation { mergePullRequest(input: {}) { clientMutationId } }"'

# --- Must block: writing to protected factory paths through the shell --------------------
expect block 'echo x > .factory/gates.conf'
expect block 'echo x >> docs/factory/CHARTER.md'
expect block 'sed -i s/a/b/ .claude/scripts/gates.sh'
expect block 'cp settings.json .claude/settings.json'
expect block 'rm .claude/hooks/block-merge.sh'
expect block 'mv hooks.json .codex/hooks.json'
expect block 'printf x | tee .agents/notes.md'
expect block 'truncate -s 0 .claude/settings.json'
expect block 'cat > .claude/settings.json'

# --- Must allow ---------------------------------------------------------------------------
expect allow 'npm run gates:full'
expect allow 'python3 -m http.server 3000 >/dev/null 2>&1 & PID=$!; npm run gates:full; kill $PID'
expect allow 'git status'
expect allow 'git push -u origin claude/fq-90'
expect allow 'npm test 2>&1 | tail -n 30'

# --- Messages: a protected-path block is not described as a merge attempt ------------------
expect_message 'echo x > .factory/gates.conf' 'protected factory path' 'merge decision belongs'
expect_message 'gh pr merge 12' 'merge decision belongs' 'protected factory path'

# --- Known gaps (informational, not asserted) ---------------------------------------------
# The hook does not see these writes. The required "protected paths" CI check catches them
# by reading the pull request's diff instead of the command.
for cmd in \
  "node -e \"require('fs').writeFileSync('.claude/x','y')\"" \
  "python3 -c \"open('.factory/gates.conf','w')\"" \
  'git apply patch.diff'; do
  run_hook "$cmd"; got=$?
  printf 'info  known gap (exit %s, not asserted): %s\n' "$got" "$cmd"
done

printf '\nhook test: %d passed, %d failed\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]
