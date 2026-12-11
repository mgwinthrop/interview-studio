# ADR 0005: Tenant queries go through a scoped data-access layer

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #257

## Context

Postgres row-level security is the second line of tenant isolation, but it needs the tenant context set per transaction, and pooled connections make session-level settings unsafe.

## Decision

Tenant queries go through a Prisma client extension (or repository layer) that injects `orgId` and sets `app.org_id` with `set_config(..., true)` per transaction. A lint or architecture rule (#203) rejects unscoped tenant queries. Row-level security policies are written and tested now but stay disabled.

## Consequences

Turning on row-level security in phase 1 is a configuration change. The app runs as a non-owner database role from then on.

## Build now (phase 0)

The extension, the lint rule, the policies (disabled), a cross-tenant isolation test suite.

## Deferred

Enabling and forcing row-level security.
