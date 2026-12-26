---
run_id: 2026-12-26T132000Z-implement-134-reservations
stage: implement
started_at: 2026-12-26T13:20:00Z
finished_at: 2026-12-26T17:50:00Z
status: succeeded
issue: 134
pull_request: 286
gate_level: full
gate_status: GREEN
verifier: accepted-with-reservations
human_required: true
---

# Address the verifier reservations on #134 (PR #286, interactive, owner-requested)

Follow-up to `runs/2026-12-26T121432Z-implement-134.md`. That record stays as written.

The owner asked for the first verifier's reservations to be addressed so they do not recur,
and decided that the `?debug=1` history stays cleared on Start over.

## Override

- **Line limit.** The change now has 427 changed lines against main (9 files, +362/-65).
  That exceeds the charter's 400-line STOP_IF. The run stopped at 419 and handed back. The
  owner was offered three options: a recorded override in one PR, splitting out the spec
  correction, or dropping the timer cleanup. They chose the recorded override in one PR.
  Splitting would have added a fifth review item to a queue already over its limit. Two later
  verifier fixes added 8 lines.
- **Review queue.** The review-queue and MIX override from the first record still applies.

## What changed

- **c8711f2**, `e2e/start-over-clean.spec.ts`:
  - New tests pin that Start over clears unsent typed text and the `?debug=1` history (owner
    decision).
  - The not-paused/not-thinking check samples the status for 1.5 s, with the new greeting held
    in the thinking case. A single read and a retrying assertion both passed on main's runtime,
    so neither could fail: during the reconnect the page shows "Connecting…" or "Listening"
    for a moment, and a new greeting clears a carried-over "Thinking" on its own.
- **c8711f2**, `page.tsx`: clears the view's timers on unmount.
- **c8711f2**, FQ-108 specs: `04-slices.md` S13 now lists both connection goldens. New
  `03-design.md` §3.4 maps each D item to every file that records it.
  - Root cause of the miss: the end-dialog golden was added by owner decision on 2026-11-19,
    and the slice was never updated.
- **25bc80b**: restores main's per-error STT toast timers. c8711f2 had restarted the timer on
  repeated errors, a side effect caught by verifier 2. Also completes the §3.4 rows.
- **11e688b**: corrects the §3.4 D10 row (verifier 3). Doc only.
- No existing test file changed beyond the first record's.

## Evidence

```
FACTORY_GATES: level=full status=GREEN passed=5 failed=0 failing=none skipped=none misconfigured=none
```

- Gates on c8711f2 and on 25bc80b, run by the implementer and the verifiers. 11e688b changes
  spec text only and was not re-gated.
- Verifier 2 (c8711f2): `prove-test.sh b2513fc` PROVEN. Each of the 7 tests fails at its own
  assertion on main's runtime. `--repeat-each=10`: 70/70. Reservations:
  - the PR body was out of date;
  - the §3.4 table was missing rows;
  - the STT timer behavior had changed.
  All three are addressed.
- Verifier 3 (25bc80b, narrow): accepted with reservations. STT timing matches main.
  Reservation: the D10 row. Fixed in 11e688b.

## Deviations

- Line-limit override (above).
- Open: no test pins the STT toast's timing for a burst of errors. The behavior is main's.
- Same `PLAYWRIGHT_BROWSERS_PATH` alias as the first record.

## Labels

#134 stays `factory:awaiting-review`. PR #286 stays a draft.
