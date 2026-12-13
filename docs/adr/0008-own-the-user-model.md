# ADR 0008: Interview Studio owns its users; identity providers only authenticate

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #260

## Context

Phase 1 adds sign-in, and mid-market buyers expect OIDC and SCIM. Adopting a hosted auth vendor's user store now would create lock-in and a hard migration later.

## Decision

Users live in Interview Studio's own table with `idpIssuer`, `idpSubject` and `externalId` columns. Email is an attribute, unique per org, not the key. A `Membership` table holds org, user and role. Identity is standards-first: OIDC and SCIM are built in; SAML goes through a broker when a deal needs it.

## Consequences

Any OIDC provider can be added per org. SCIM maps onto existing columns.

## Build now (phase 0)

The columns and the membership table only.

## Deferred

All of OIDC, SAML and SCIM (phase 1 and later).
