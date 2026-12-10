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
to the pull request body (`gh pr edit <n> --body-file <file>`, or
`gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@<file>` where GraphQL is refused). A run with no pull request
sets `pull_request: none`. If a later fact matters, write it in the next record or the pull
request body.

Records and snapshots become visible on GitHub without a human reading them first, and no
CI check runs on `factory-log`. Never put secrets, transcript text, model output, call
content or copied issue bodies in them. Link instead.

## Writing to the log

Use a separate worktree, named for the run, so the run's own checkout is never switched and
a worktree left by an aborted run cannot collide. `$TMPDIR` keeps it outside the repository;
if it is unset, use `/tmp`. Resolve the full path before you start, because the file-write
tool needs it written out.

**Start every shell call from the main checkout.** The shell hook is launched as
`$(git rev-parse --show-toplevel)/.claude/hooks/block-merge.sh`, resolved in the shell's
current directory. From inside the worktree (which has no `.claude/`) or from any directory
outside the repository, that path does not resolve, the hook fails to start, and none of its
checks run. So each step that works in the worktree is one shell call that starts in the
main checkout and enters the worktree with `cd ... &&` inside the same command. If your
shell keeps the directory between calls, return to the main checkout before the next call.

Use only the commands below, exactly as written. Never pass a force option, a `+` refspec,
`--delete`, `--mirror` or an empty source refspec to `git push`, never use `git -C` or
`git -c` for the push, and never change the branch through the GitHub API. The hook is a
text match and does not reliably catch these (see "Protection").

```sh
# call 1, from the main checkout
git fetch origin factory-log:refs/remotes/origin/factory-log && git worktree add --detach "$TMPDIR/factory-log-<run_id>" origin/factory-log

# write the record with the file-write tool at "$TMPDIR/factory-log-<run_id>/runs/<filename>.md";
# triage and spec also rebuild "$TMPDIR/factory-log-<run_id>/QUEUE.md" for the same commit

# call 2, from the main checkout, as one command
cd "$TMPDIR/factory-log-<run_id>" && git add runs/<filename>.md QUEUE.md && git commit -F <message file outside the repository> && git push origin HEAD:refs/heads/factory-log

# call 3, from the main checkout
git worktree remove "$TMPDIR/factory-log-<run_id>"
```

The explicit fetch refspec matters: some clones, including cloud sessions, fetch only the
default branch, and `git pull` would not update `refs/remotes/origin/factory-log` there.

If the push is rejected with `(fetch first)` or `(non-fast-forward)`, another run pushed
first. A run pushes at most twice in total:

1. From the main checkout, run
   `git fetch origin factory-log:refs/remotes/origin/factory-log && cd "$TMPDIR/factory-log-<run_id>" && git rebase origin/factory-log`.
   Record files never conflict because their names are unique.
2. If `QUEUE.md` conflicts, run (again from the main checkout, as one command)
   `cd "$TMPDIR/factory-log-<run_id>" && git rebase --abort && git reset --hard origin/factory-log`.
   The worktree holds only this run's commit. Write the record again, rebuild the affected
   `QUEUE.md` entries from live labels, and commit again.
3. Push a second time. After step 1 the commit already exists, so push only:
   `cd "$TMPDIR/factory-log-<run_id>" && git push origin HEAD:refs/heads/factory-log`
   (running call 2 again would stop at `git commit` with nothing to commit). After step 2,
   run call 2 in full. If the second push is rejected too, stop trying. Put the
   full record and the reason in the run's final output, with the status
   `infrastructure-failed`, so a human or the next run can push it. Never force-push and
   never push with a `+` refspec.

If `git worktree add` fails because the path exists, a run with the same id was aborted.
Add a suffix to the worktree directory (`factory-log-<run_id>-2`); the record's filename and
`run_id` stay the same.

The commit message ends with the same attribution lines as any other commit.

## Reading the log

```sh
git fetch origin factory-log:refs/remotes/origin/factory-log
git ls-tree --name-only origin/factory-log runs/
git show origin/factory-log:QUEUE.md
```

On GitHub, the branch is browsable at `tree/factory-log`. The branch started on 2026-12-10
with the 70 records and `STATE.md` copied unchanged from the default branch, where
`git log -- docs/factory/runs` keeps their history. Four things on it never were on the
default branch: the record `runs/2026-12-10T150000Z-triage-245.md` and the FQ-245 entry in
`QUEUE.md`, both taken from the unmerged pull request #246; `runs/README.md`, rewritten as a
pointer to this file; and the branch's root `README.md`.

## Protection

Immutability is a rule, enforced in three layers, and one of them is not in place yet:

1. **Ruleset (owner action, pending as of 2026-12-10):** a ruleset on `refs/heads/factory-log`
   that blocks deletion and non-fast-forward pushes and requires no pull request. Until it
   exists, nothing on GitHub stops a run from rewriting or deleting the branch.
2. **Shell hook:** `block-merge.sh` is a plain text match. It blocks the exact text
   `git push --force` and `git push -f`, and only when the shell call starts in the main
   checkout. It is not a reliable guard for this branch. Verification of #247 found many
   forms that pass it, for example: a force option after another argument, a `+` refspec,
   `--delete`, `--mirror`, an empty source refspec, `git -C` or `git -c` before `push`,
   doubled whitespace, and changing the ref through `gh api`. Treat the hook as catching
   only the most common mistake. Rewriting and deleting the branch are covered only by the
   ruleset.
3. **This file and the contract:** never force-push, never delete the branch, never edit a
   pushed record.

The default branch's history keeps the 70 records and `STATE.md` copied on 2026-12-10, so
those are recoverable whatever happens to the branch.
