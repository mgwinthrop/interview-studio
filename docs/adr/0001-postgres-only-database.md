# ADR 0001: Postgres is the only supported database

- **Status:** Accepted
- **Date:** 2026-12-11
- **Decided by:** owner
- **Implementation:** #253

## Context

The backend uses SQLite through Prisma: six SQLite migrations, three raw queries in `usage.ts` that use SQLite `strftime(..., 'unixepoch')` on epoch milliseconds, and a WAL pragma in `migrate.ts`. A Prisma schema binds one provider, so running SQLite on laptops and Postgres on servers would need two schemas, two migration histories and two test matrices. Every migration and raw query written for SQLite from now on is rework.

## Decision

Postgres is the only supported database. SQLite is dropped. Local development and the keyless tests run against Postgres through the dev container (#242) or Docker Compose. JSON columns stay as text until a query needs `jsonb`.

## Consequences

Local-first becomes "a single-tenant self-hosted deployment on Postgres", not "a file on a laptop". Getting started needs a running Postgres. Existing users need a one-off import of their SQLite file.

## Build now (phase 0)

Baseline migration, rewrite of the `usage.ts` raw queries, removal of the WAL pragma, Postgres in CI, SQLite import command.

## Deferred

Managed Postgres, connection pooling and backups for hosting.
