#!/usr/bin/env bash
# Pins the scope of the "Protected paths" workflow (.github/workflows/protected-paths.yml).
#
# The protected-paths and existing-tests jobs are required status checks on main. GitHub counts
# a skipped required check as passing, so a job-level `if:` (for example a branch-name filter)
# would let a pull request through without the check. Agents push with the owner's identity
# and pick their own branch names, so no filter on branch, actor or author is a boundary.
#
# This test fails if either job or one of its steps gains an `if:` or `continue-on-error`, if
# either job gains `needs:`, if a job is renamed or removed, or if the triggers gain a branch or
# path filter or stop covering label changes.
#
# Run from anywhere: bash tests/factory/protected-paths-workflow.test.sh (CI runs it on every
# pull request). Exit 0 when the workflow holds, 1 otherwise.

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORKFLOW="${PROTECTED_PATHS_WORKFLOW:-$ROOT/.github/workflows/protected-paths.yml}"

python3 - "$WORKFLOW" <<'PY'
import sys
import yaml

path = sys.argv[1]
with open(path) as f:
    wf = yaml.safe_load(f)

failures = []

# PyYAML reads the bare key `on` as the boolean True.
triggers = wf.get("on", wf.get(True)) or {}
pr = triggers.get("pull_request") if isinstance(triggers, dict) else None
if not isinstance(pr, dict):
    failures.append("the workflow is not triggered by pull_request with explicit types")
else:
    types = set(pr.get("types") or [])
    for t in ("opened", "synchronize", "reopened", "labeled", "unlabeled"):
        if t not in types:
            failures.append(f"pull_request types lack '{t}'")
    for key in ("branches", "branches-ignore", "paths", "paths-ignore"):
        if key in pr:
            failures.append(f"pull_request has a '{key}' filter, so some pull requests skip the checks")

jobs = wf.get("jobs") or {}
for name in ("protected-paths", "existing-tests"):
    job = jobs.get(name)
    if job is None:
        failures.append(f"job '{name}' is missing (it is a required status check by that name)")
        continue
    if "if" in job:
        failures.append(f"job '{name}' has an if: ({job['if']!r}); a skipped required check passes")
    # continue-on-error turns a failure into a pass; needs: skips the job when the job it waits
    # on fails or is skipped, and a skipped required check passes.
    if "continue-on-error" in job:
        failures.append(f"job '{name}' has continue-on-error ({job['continue-on-error']!r}); a failure would pass")
    if "needs" in job:
        failures.append(f"job '{name}' has needs: ({job['needs']!r}); it would be skipped when that job fails")
    for step in job.get("steps") or []:
        if not isinstance(step, dict):
            continue
        if "if" in step:
            failures.append(f"a step in job '{name}' has an if: ({step['if']!r})")
        if "continue-on-error" in step:
            failures.append(f"a step in job '{name}' has continue-on-error ({step['continue-on-error']!r})")

for f in failures:
    print("FAIL  " + f)
print(f"protected-paths workflow: {len(failures)} problem(s)")
sys.exit(1 if failures else 0)
PY
