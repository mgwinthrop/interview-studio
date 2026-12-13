# ADR 0002: Every tenant table carries orgId and userId

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #254

## Context

Every query is scoped by an `ownerId` string, which is `local` or `token` today. There are 177 references in 22 non-test backend files. Adding a not-null tenant column to populated tables, and threading it through every call site, is the most expensive retrofit once there is real data and a public API.

## Decision

Add `Organization` and `User`. Every tenant table carries `orgId` (not null) and `userId`. At first start the server creates one personal org and one user. Composite indexes lead with `orgId`. Presets stay system rows visible to every org. Another org's record answers 404, as another owner's does today.

## Consequences

Single-user behaviour is unchanged. Multi-user work in phase 1 adds members, not columns.

## Build now (phase 0)

Columns, indexes, backfill to the personal org, replacement of `ownerId`.

## Deferred

Several orgs per deployment; Postgres row-level security enforcement.
