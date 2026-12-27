#!/usr/bin/env bash
# Existing-test check for pull requests (CONTRACT.md rule 3). CI runs it on every pull request.
#
# Lists the test files that existed at the merge base and that the branch changes, deletes,
# renames or changes the type of. New test files are fine. If any are listed and APPROVED is
# not "true", it exits 1. The workflow sets APPROVED when the pull request carries the label
# owner-approved:existing-tests, which only the owner applies, after reading the diff.
#
# It reads the diff, not the handoff or the run, so it holds however the change was made and
# whatever the handoff says.
#
# Usage: existing-tests-check.sh <base-rev> [<head-rev>]   (head defaults to HEAD)
# Exit: 0 pass, 1 unapproved change to an existing test, 2 usage or git error.
# Test: bash tests/factory/existing-tests.test.sh

set -euo pipefail

base="${1:-}"
head="${2:-HEAD}"
if [ -z "$base" ]; then
  echo "usage: existing-tests-check.sh <base-rev> [<head-rev>]" >&2
  exit 2
fi

mb="$(git merge-base "$base" "$head")" || {
  echo "error: no merge base for $base and $head" >&2
  exit 2
}

# Test files: app test folders (e2e specs, goldens, unit tests), the factory's own tests,
# __tests__ folders, *.test.* / *.spec.* files anywhere, and the vitest and Playwright configs,
# where an exclude or testIgnore can skip a test without touching it.
pattern='^(apps/[^/]+/(e2e|tests)/|tests/)|(^|/)__tests__/|\.(test|spec)\.[cm]?[jt]sx?$|(^|/)(vitest|playwright)[^/]*\.config\.[cm]?[jt]s$'

# M modified, D deleted, T type changed. Without rename detection a rename is a delete of the
# old path plus an add, so moving a test away is caught as a delete. -z gives raw paths: without
# it git quotes paths with non-ASCII bytes, quotes or control characters, and they never match.
diff_file="$(mktemp)"
trap 'rm -f "$diff_file"' EXIT
git diff -z --name-status --no-renames --diff-filter=MDT "$mb" "$head" > "$diff_file" || exit 2

# Records are status NUL path NUL.
hits=()
while IFS= read -r -d '' status && IFS= read -r -d '' path; do
  if [[ $path =~ $pattern ]]; then
    hits+=("$path")
  fi
done < "$diff_file"

if [ "${#hits[@]}" -eq 0 ]; then
  echo "No existing test files changed."
  exit 0
fi

echo "Existing test files changed in this branch:"
printf '  %s\n' "${hits[@]}"
if [ "${APPROVED:-}" = "true" ]; then
  echo "Label owner-approved:existing-tests is present: passing."
  exit 0
fi
echo "::error::Existing test files changed without the owner-approved:existing-tests label. The owner adds it after reading the diff."
exit 1
