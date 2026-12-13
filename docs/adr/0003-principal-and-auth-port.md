# ADR 0003: Every request resolves to one Principal through an authentication port

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #255

## Context

`auth.ts` returns an `ownerId` string, which flows through routes, the WebSocket and the engine. Changing that shape after the API ships would break clients and touch every handler.

## Decision

Every request resolves to a `Principal`: org, user, actor type (person, API key, system), roles, scopes and highest data class. Authentication is a port. Today's local (loopback) and shared-token modes are its first adapters. A request context carries the principal through HTTP routes, the WebSocket upgrade, the session controller and the engine.

## Consequences

OIDC, API keys and SCIM arrive later as adapters. Handlers never read auth headers themselves.

## Build now (phase 0)

The port, the two existing modes as adapters, the request context.

## Deferred

OIDC, API-key and SCIM adapters (phase 1).
