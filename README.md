# factory-log

Generated factory records for `mgwinthrop/interview-studio`. This branch shares no history
with `main` and is never merged into it.

- `runs/`: one immutable record per factory run.
- `QUEUE.md`: the queue snapshot rebuilt by triage.
- `STATE.md`: the state snapshot.

The live queue is GitHub issue labels plus `factory-handoff:v1` comments. These files are
audit records only.

The rules for writing here, including the record format, live on `main` in
`docs/factory/LOG.md`, so changing them still goes through review. Agents push here
directly, without a pull request, and never force-push.

Records up to 2026-12-10 were copied unchanged from `main`, where `git log` keeps their
original history (#247).
