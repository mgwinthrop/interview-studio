# ADR 0004: All permission checks go through can(principal, action, resource)

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #256

## Context

Permission checks are implicit in owner scoping. When roles arrive, checks scattered through handlers are hard to find, review and audit.

## Decision

One policy function, `can(principal, action, resource)`, with a typed list of actions, is called by every route and WebSocket command. Today it allows the owner everything.

## Consequences

Roles in phase 1 change the policy, not the handlers. A test fails if a route is added without a check.

## Build now (phase 0)

The function, the action list and the calls.

## Deferred

The roles and permission table from the platform plan.
