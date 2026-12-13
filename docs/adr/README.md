# Architecture decision records

These records hold the architecture decisions that keep the path from a single-user personal project to a mid-market product open. Each one is cheap to build now and expensive to retrofit once there is real data, several users or a public API.

The roadmap they serve:

| Phase | When | Scope |
|---|---|---|
| 0. Foundations | Dec 2026 to Feb 2027 | These decisions, built while Interview Studio stays a single-user personal project |
| 1. Multi-user | Mar to Apr 2027 | Row-level security on, sign-in with Google and Microsoft, roles, audit (#216), API v1 (#228), stdio MCP (#229), CLI (#230) |
| 2. Mid-market GA | May to Jun 2027 | Multi-instance hosting, SCIM, admin console, retention per data class, accessibility audit, UI in more locales |

The tracking issue is #234.

| ADR | Decision | Implementation |
|---|---|---|
| [0001](0001-postgres-only-database.md) | Postgres is the only supported database | #253 |
| [0002](0002-tenant-key-on-every-table.md) | Every tenant table carries orgId and userId | #254 |
| [0003](0003-principal-and-auth-port.md) | Every request resolves to one Principal through an authentication port | #255 |
| [0004](0004-single-policy-function.md) | All permission checks go through can(principal, action, resource) | #256 |
| [0005](0005-tenant-scoped-data-access.md) | Tenant queries go through a scoped data-access layer | #257 |
| [0006](0006-no-correctness-in-process-memory.md) | No correctness depends on process memory | #258 |
| [0007](0007-settings-hierarchy.md) | Settings resolve system default, then org, then user | #259 |
| [0008](0008-own-the-user-model.md) | Interview Studio owns its users; identity providers only authenticate | #260 |
| [0009](0009-api-contract-rules.md) | API v1 contract rules | #228, #204 |
| [0010](0010-events-carry-tenant-and-actor.md) | Every event records org and actor | #207, #216 |
| [0011](0011-language-as-data.md) | Language is data | #261, #262 |
| [0012](0012-accessibility-release-gate.md) | WCAG 2.2 AA is a release gate | #263, #264 |

## Adding a record

Copy the shape of an existing record: status, date, who decided, implementation issues, then Context, Decision, Consequences, Build now and Deferred. Number records in order and never reuse a number. To change a decision, add a new record that supersedes the old one and set the old one's status to `Superseded by ADR NNNN`.

Architecture direction is the owner's call under the factory charter, so a new or changed record needs the owner's approval.

Two non-technical decisions were taken with these records: a scope statement that the product is not for employment, promotion or staffing decisions (#265), and settling how outside contributions are licensed before accepting them (#244).
