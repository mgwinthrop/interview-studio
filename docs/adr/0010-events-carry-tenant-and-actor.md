# ADR 0010: Every event records org and actor

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #207, #216

## Context

The session journal (#207), audit trail (#216) and usage rows are being designed now. Audit history without tenant and actor cannot be back-filled.

## Decision

Every journal, audit and usage event records `orgId` and the actor (type and id).

## Consequences

Audit export and per-org reporting work from day one of multi-user.

## Build now (phase 0)

The two fields in the event types when #207 and #216 are built.

## Deferred

Audit export and SIEM integration.
