# ADR 0006: No correctness depends on process memory

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #258

## Context

Live sessions are tracked in an in-memory map, and the two-sessions limit counts that map. On startup the server marks every `active` session `abandoned`. Retention runs once at startup. All of these break the day a second instance runs.

## Decision

Live-session ownership is a lease in Postgres (instance id plus heartbeat); a reaper ends only sessions whose lease expired, so a session still leaves `active` exactly once. Concurrency limits count leases in Postgres. Background work runs as scheduled jobs guarded by an advisory lock. The in-memory registry remains only as a local lookup.

## Consequences

One instance behaves as today. Scale-out later needs sticky WebSocket routing, not a redesign.

## Build now (phase 0)

Leases, reaper, database-backed limits, scheduled retention.

## Deferred

Several instances, sticky routing, autoscaling.
