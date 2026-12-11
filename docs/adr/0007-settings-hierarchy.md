# ADR 0007: Settings resolve system default, then org, then user

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #259

## Context

`AppSettings` and `ModelPrice` are keyed by owner. Moving them after orgs hold data needs a data migration.

## Decision

Settings resolve system default, then org, then user. Model prices and provider bindings are org-level. Personal preferences (for example UI locale) may be overridden per user. Sessions keep snapshotting settings at start.

## Consequences

Org admins in phase 1 manage org settings; users keep personal preferences.

## Build now (phase 0)

Re-key to `orgId`, optional user-override table, resolution order.

## Deferred

Admin UI for org settings.
