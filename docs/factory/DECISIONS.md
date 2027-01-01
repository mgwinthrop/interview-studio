# Factory decisions

Why the factory is configured the way it is. Written by a human, informed by
`/factory-tune`.

This file exists so a future tuning pass can tell whether a past loosening was a mistake.
Without it, every constraint review starts from scratch and the same argument gets had
twice a year.

Newest at the top.

---

## Template

### 2026-08-16 - <what changed>

**Change:** <the specific rule, before and after>

**Evidence:** <the run of data. "23 dependency bumps over 6 weeks, zero escapes" is
evidence. "It seemed fine" is not.>

**Risk accepted:** <what this makes more likely, stated plainly>

**Revisit if:** <the observation that would reverse this>

---

### <date you accept this> - Approved load-bearing work, and pull requests with reservations

**Change:** Two rules contradicted the contract or themselves.

1. Before: the verifier rejected every change to a load-bearing path, while the contract
   allowed approved ones. After: it accepts them only in an interactive run, with deep gates
   GREEN, when a `load_bearing_approval` line in the handoff names every such path.
   Unattended runs still never touch one.
2. Before: `factory-implement` opened a pull request only on `accepted`, but also described
   drafts for `accepted-with-reservations`. After: reservations always mean a draft that
   lists them, once anything in `must_fix` is fixed and verified again.

**Evidence:** Handoffs for #121 and #132 already carried a `load_bearing_approval` line that
no rule defined. 30 of the 50 implementation records up to 2026-12-27 ended in
`accepted-with-reservations`, and their pull requests were opened and merged anyway.

**Risk accepted:** Agents use the owner's GitHub account, so an agent could write its own
approval line. The draft, the human read and the owner's merge remain the real boundary.

**Revisit if:** A change merges with an approval line the owner did not give, or agents get
their own identity (#239). The approval should then have to come from the owner's account.

---

### 2026-12-10 - Run records and snapshots move to a factory-log branch (#247)

**Change:** Before: every run wrote a record under `docs/factory/runs/` on the default branch,
and triage and spec rebuilt `docs/factory/QUEUE.md`, all through pull requests the owner had
to merge. After: records, `QUEUE.md` and `STATE.md` live on `factory-log`, a branch with no
shared history that is never merged into the default branch. Runs push to it directly with no
pull request and never force-push. The record format and the write procedure moved to
`docs/factory/LOG.md` on the default branch, so changing them still needs review. The 70
existing records and `STATE.md` were copied unchanged, and the default branch's history keeps
them. `QUEUE.md` was copied with the FQ-245 entry added, and the #245 triage record was added;
both came from the unmerged #246 and were never on the default branch. `runs/README.md` became
a pointer to `LOG.md`. The first commit on `factory-log` and its `README.md` describe the copy
as "unchanged", which overstates it; `LOG.md` has the accurate account.

**Evidence:** Triage and spec runs on 2026-12-09 and 2026-12-10 opened PRs #235 and #246 only
to add records and snapshots. Neither changed factory behavior, because the contract already
made labels and handoff comments the live queue. Each still needed an owner merge, against a
review limit of three.

**Risk accepted:** Records are no longer reviewed before they land, so a wrong or misleading
record is visible only to someone who reads the branch. Records are audit evidence, never
input to a routine, so a bad record cannot change what the factory does. Records also become
public with no human check for secrets or transcript text, and no CI check runs on
`factory-log`. Implementation records used to sit in the pull request diff where the reviewer,
the verifier and the Protected-paths check saw them; now only a link does. GitHub push
protection still scans pushes for known secret formats, but nothing checks for transcript
text, so the rule against it in `LOG.md` is the only guard.

Agents push to a branch without a pull request, so immutability rests on the owner's ruleset
for `refs/heads/factory-log` (no deletion, no non-fast-forward pushes), which was not yet in
place when this was decided, and on the shell hook. The hook blocks `git push --force` only
in plain `git push` form, and only when the shell call starts in the main checkout.
Verification of #247 found many forms that pass it (a force option after another
argument, a `+` refspec, `--delete`, `--mirror`, `git -C` or `git -c` before `push`, doubled
whitespace, `gh api` on the ref; `LOG.md` lists them), and that the hook does not run at all
when a call starts outside the main checkout, including inside a `factory-log` worktree,
because the hook's path is resolved from the current repository's top level. So the hook
is not a real guard for this branch; only the ruleset is. `LOG.md` starts every call in the
main checkout and allows only the exact commands it lists.
Closing these gaps is a change to the hook and its settings, left to the owner.

When the push to `factory-log` fails twice, the run's record exists only in the run's
output, so the rule that an `in-progress` issue always has a run record is met only there
until a human or a later run pushes it.

**Revisit if:** A routine starts reading records as input, a record turns out to have
carried something that should not be public, or the `factory-log` ruleset is still missing
at the 2026-12-14 constraint review.

---

### 2026-12-09 - The shell hook stays a text match; protected files are checked in CI (#90)

**Change:** Before: the only shell-side guard for factory-policy files was the substring check
in `.claude/hooks/block-merge.sh`, which also blocked read-only commands and told agents they
were trying to merge. After: the hook's matching is unchanged; protected-path blocks get their
own message; gate runs use `npm run gates:<level>`, which does not name `.claude/`; a
must-block test table (`tests/factory/hook.test.sh`) runs in CI; and a "Protected paths" CI
check fails an agent pull request that changes a factory-policy file until the owner adds the
`owner-approved:protected-paths` label.

**Evidence:** On 2026-11-17, two independent verifications of a hook that parsed commands
found writes the plain text match had blocked but the parser let through, so parsing was
rejected (recorded in CLAUDE.md, not here until now). #90 (2026-11-14) recorded the friction:
gate runs holding a port open, `sed -n` reads and `ls` with `2>/dev/null` were all blocked.
The hook also never sees writes through `node -e`, `python -c`, `git apply`, `dd` or
`install`; a diff-based check does.

**Risk accepted:** Agent pull requests here are opened under the owner's own account, so the
label is a visible owner act at review, not an independent approval, and an agent could apply
it. CLAUDE.md forbids that; the owner's merge remains the boundary. Code-owner review was not
enabled, because an author cannot approve their own pull request and every pull request here
has the owner as author.

**Revisit if:** Agents get their own GitHub identity (then require code-owner review), or a
protected-file change reaches `main` without the label.

---

## Seed entries

### 2026-08-16 - Merge is never automated, on any tier

**Change:** No routine or session may merge, on any tier including `revival`. Enforced by a
GitHub ruleset or branch protection. Harness hooks block common shell routes as a second
layer.

**Evidence:** Structural rather than empirical. The merge decision is where accountability
lives, and it is the one point where a human takes responsibility for consequences.

**Risk accepted:** Throughput is capped by human review availability. This is intentional.
The binding constraint on a factory is decisions pending judgment, not agents running.

**Revisit if:** Never, at any tier.

---

### 2026-08-16 - Verification is a separate agent from implementation

**Change:** `factory-implement` must delegate to the `factory-verifier` subagent and may
not self-certify.

**Evidence:** An agent asked to check its own work grades the intent it already had. The
separation is the only thing that makes a green result mean anything.

**Risk accepted:** Roughly doubles token cost per item. Worth it.

**Revisit if:** Never. Tune the verifier's strictness instead.

---

### 2026-08-16 - Unattended runs may not modify existing test files

**Change:** An unattended run stops before modifying a pre-existing test file. An
interactive session requires explicit human approval, stays draft, and receives a human
read regardless of gate status.

**Evidence:** Agents can rewrite assertions to match broken behavior. An unexplained green
suite after the implementation agent changed the tests is weak evidence and can be
invisible to ordinary automated checks because everything passes.

**Risk accepted:** Legitimate test refactors need a human. Acceptable.

**Revisit if:** Never, while the gates depend on the tests being trustworthy.

### 2026-11-19 - Work mix: kind labels, a reserved user-facing review slot

**Change:**
- Every issue now carries one `kind:*` label (user-facing, enabling or factory), set at
  triage.
- Charter §4a reserves one of the 3 review-queue slots for user-facing work, and an
  implementation run takes a ready user-facing item first.
- `/factory` leads with user-facing changes shipped per week.
- Factory PRs say `Closes #<n>`, so merging closes the source issue.

Before this, there were no kinds, selection took any ready item, and PRs only linked their
issue.

**Evidence:**
- Nov 12-17: 15 user-facing outcomes shipped.
- Nov 17-19: 0 user-facing outcomes. All 9 merged items were FQ-108 phase 0 test slices or
  factory and spec work.
- The open issue count stayed near 23 across that period, so it hid the shift. Slicing
  FQ-108 opened 14 issues on Nov 17, and 3 issues stayed open after their PRs merged,
  because PR bodies linked their issues instead of closing them.
- The user-value backlog (#48-#55, #58, #60, #61) had not moved since Nov 14.
- Cause: the factory drifts toward work it can do without the owner (well-specified
  enabling slices), because user-facing items wait on owner spec time.

**Risk accepted:** The FQ-108 rebuild slows. With no user-facing item ready, the reserved
slot sits empty rather than being filled with enabling work. That is intended: it makes the
spec bottleneck visible instead of hiding it behind throughput.

**Revisit if:**
- The reserved slot sits empty for 2 weeks while ready user-facing items exist. That would
  mean selection is broken.
- The owner decides a rebuild phase must go faster and lifts the reservation for a named
  period.

### 2026-11-17 - Session core, runtime, history and adapters are load-bearing

**Change:** LOAD_BEARING gains `apps/frontend/app/session/core/**`,
`apps/frontend/app/session/runtime/**`, `apps/frontend/app/session/history/**`,
`apps/frontend/app/session/adapters/mic*` and `apps/frontend/app/session/adapters/socket*`
(FQ-108 gate 2; runtime added from gate 3 §8 Q3).

**Evidence:** 8 factory items and 4 follow-up fixes landed in the client session runtime in
about four days (FQ-40 to FQ-98, #86, #107, #110), all traced to state that was spread out
and kept in step after the fact (`docs/factory/specs/FQ-108/evidence/state-inventory.md`
section 6). The rebuild moves every session decision into one pure core; a wrong transition
there is a wrong session. The history must never record words (privacy). The runtime store
executes every command, and its ordering guarantees (synchronous run, FIFO) are what fixed
FQ-47 and FQ-98.

**Risk accepted:** Every later change to session behaviour, including #48 and #49, is a
`deep` slice with a human read. Throughput in this area is capped by owner review time
(about 11 to 13 deep slices for the rebuild itself, including about two for the runtime
store).

**Revisit if:** after the rebuild, 10 consecutive core changes pass deep gates and
verification with no escaped defect. Then consider `full` gates for core changes that add a
region transition with an exhaustive table test.
