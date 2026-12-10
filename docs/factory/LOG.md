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

A record is never edited after it is pushed. A run that opens a pull request opens it
first, then writes its record with the pull request number, then adds a link to the record
to the pull request body (`gh pr edit <n> --body-file <file>`). A run with no pull request
sets `pull_request: none`. If a later fact matters, write it in the next record or the pull
request body.

Records and snapshots become visible on GitHub without a human reading them first, and no
CI check runs on `factory-log`. Never put secrets, transcript text, model output, call
content or copied issue bodies in them. Link instead.

## Writing to the log

Use a separate worktree, named for the run, so the run's own checkout is never switched and
a worktree left by an aborted run cannot collide. `$TMPDIR` keeps it outside the repository.
Run the push from inside the worktree as a plain `git push`: the shell hook recognizes
force-push options only in that form, not after `git -C <dir>`.

```sh
git fetch origin factory-log:refs/remotes/origin/factory-log
git worktree add --detach "$TMPDIR/factory-log-<run_id>" origin/factory-log
# write the record with the file-write tool at "$TMPDIR/factory-log-<run_id>/runs/<filename>.md"
# triage and spec also rebuild "$TMPDIR/factory-log-<run_id>/QUEUE.md" in the same commit
cd "$TMPDIR/factory-log-<run_id>"
git add runs/<filename>.md QUEUE.md
git commit -F <message file outside the repository>
git push origin HEAD:refs/heads/factory-log
cd - && git worktree remove "$TMPDIR/factory-log-<run_id>"
```

The explicit fetch refspec matters: some clones, including cloud sessions, fetch only the
default branch, and `git pull` would not update `refs/remotes/origin/factory-log` there.

If the push is rejected as non-fast-forward, another run pushed first. A run pushes at most
twice in total:

1. From inside the worktree, run
   `git fetch origin factory-log:refs/remotes/origin/factory-log`, then
   `git rebase origin/factory-log`. Record files never conflict because their names are
   unique.
2. If `QUEUE.md` conflicts, run `git rebase --abort`, then `git reset --hard origin/factory-log`
   (this worktree holds only this run's commit), write the record again, rebuild the affected
   `QUEUE.md` entries from live labels, and commit again.
3. Push a second time. If that is rejected too, stop trying. Put the full record and the
   reason in the run's final output, with the status `infrastructure-failed`, so a human or
   the next run can push it. Never force-push and never push with a `+` refspec.

If `git worktree add` fails because the path exists, a run with the same id was aborted.
Run `git worktree prune`, then use a new run id.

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

Immutability is a rule, enforced in three layers, and one of them is not in place yet:

1. **Ruleset (owner action, pending as of 2026-12-10):** a ruleset on `refs/heads/factory-log`
   that blocks deletion and non-fast-forward pushes and requires no pull request. Until it
   exists, nothing on GitHub stops a run from rewriting or deleting the branch.
2. **Shell hook:** `block-merge.sh` blocks `git push --force` and `git push -f` typed as a
   plain `git push`. It does not see `git -C <dir> push --force`, and it does not see a `+`
   refspec. That is why the procedure above pushes from inside the worktree and forbids `+`.
3. **This file and the contract:** never force-push, never edit a pushed record.

`main` keeps the history of every record copied on 2026-12-10, so those are recoverable
whatever happens to the branch.
