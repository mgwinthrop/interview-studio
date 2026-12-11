# ADR 0009: API v1 contract rules

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #228, #204

## Context

The planned public API (#228) will be used by the MCP server (#229), the CLI (#230) and integrations. Changing resource ownership or pagination after clients exist is a breaking v2.

## Decision

`/api/v1` paths never contain an owner or org id; the org comes from the credential. Lists use cursor pagination. Writes accept idempotency keys. Errors use stable codes. API keys belong to an org from the first release, and a key's scopes never exceed its creator's role.

## Consequences

One API version serves single-user and multi-org deployments.

## Build now (phase 0)

These rules written into the #228 spec and the contracts package (#204).

## Deferred

Building #228, OAuth clients and webhooks (#233).
