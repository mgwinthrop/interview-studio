# Factory log

Generated factory records live on the `factory-log` branch, not on the default branch:

| Path on `factory-log` | What it is |
|---|---|
| `runs/` | One immutable record per run |
| `QUEUE.md` | The queue snapshot, rebuilt by triage |
| `STATE.md` | The state snapshot, refreshed deliberately when a summary helps |

`factory-log` shares no history with the default branch and is never merged into it. Runs
push to it directly, without a pull request. This file stays on the default branch so that
changing the rules for the log still goes through review.

Why (#247): these records are write-once audit evidence. Sending each one through a pull
request on the default branch used the owner's review attention, the factory's binding
constraint, for changes that alter no factory behavior.

## Run records

Write one immutable Markdown file per run. This avoids merge conflicts between parallel
routines and leaves enough structured evidence to measure the factory later.

Use a filename that is unique without coordination:

```
YYYY-MM-DDTHHMMSSZ-<stage>-<issue-or-run-id>.md
```

Start each file with this front matter:

```yaml
---
run_id: 2026-08-18T153012Z-implement-142
stage: triage | spec | implement | verify | monitor
started_at: 2026-08-18T15:30:12Z
finished_at: 2026-08-18T15:41:09Z
status: succeeded | stopped | rejected | infrastructure-failed
issue: 142 | none
pull_request: 318 | none
gate_level: fast | full | deep | none
gate_status: GREEN | RED | MISCONFIGURED | not-run
verifier: accepted | accepted-with-reservations | rejected | not-run
human_required: true | false
---
```

Then record what was checked, what changed, what was clean, and why the run stopped. Do not
include secrets, full transcripts, or copied issue bodies. Link to those systems instead.

These records support simple measurements without a separate service: queue age, gate
failure rate, verifier rejection rate, time to review, and escaped defects linked back to a
run or pull request.

A record is never edited after it is pushed. If a later fact matters (for example the pull
request number of an implementation run), write it in the next record or the pull request
body. An implementation run that opens its pull request before writing its record puts the
number in the record; one that writes its record first sets `pull_request: none` and links
the record from the pull request body.

## Writing to the log

Use a separate worktree so the run's own checkout is never switched. `$TMPDIR` keeps it
outside the repository.

```sh
git fetch origin factory-log:refs/remotes/origin/factory-log
git worktree add --detach "$TMPDIR/factory-log" origin/factory-log
# write the record with the file-write tool at "$TMPDIR/factory-log/runs/<filename>.md"
# triage also rebuilds "$TMPDIR/factory-log/QUEUE.md" in the same commit
git -C "$TMPDIR/factory-log" add runs/<filename>.md QUEUE.md
git -C "$TMPDIR/factory-log" commit -F <message file outside the repository>
git -C "$TMPDIR/factory-log" push origin HEAD:refs/heads/factory-log
git worktree remove "$TMPDIR/factory-log"
```

The explicit fetch refspec matters: some clones, including cloud sessions, fetch only the
default branch.

If the push is rejected as non-fast-forward, another run pushed first:

1. Run `git -C "$TMPDIR/factory-log" pull --rebase origin factory-log` and push once more.
   Record files never conflict because their names are unique.
2. If `QUEUE.md` conflicts, abort the rebase, rebuild the affected entries from live labels
   on top of the new `origin/factory-log`, and push once more.
3. A second rejection ends the attempt. Report the record in the run's final output and set
   the run's status to `infrastructure-failed`. Never force-push.

The commit message ends with the same attribution lines as any other commit.

## Reading the log

```sh
git fetch origin factory-log:refs/remotes/origin/factory-log
git ls-tree --name-only origin/factory-log runs/
git show origin/factory-log:QUEUE.md
```

On GitHub, the branch is browsable at `tree/factory-log`. Records up to 2026-12-10 were
copied unchanged from the default branch, where `git log -- docs/factory/runs` keeps their
original history.

## Protection

The owner keeps a ruleset on `refs/heads/factory-log` that blocks deletion and
non-fast-forward pushes and requires no pull request. Without it, the "never force-push"
rule rests on the shell hook alone.
