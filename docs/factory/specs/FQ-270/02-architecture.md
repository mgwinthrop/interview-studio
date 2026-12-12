# FQ-270 - Gate 2: architecture

Gate 1 approved by the owner on 2026-12-12. This gate covers Part A only (the page).
Part B (telemetry) is an owner step and changes nothing in the repository.

Revised after a `factory-critic` review (summary at the end). Facts checked on 2026-12-12
against `main` (`fc1d83d`), `factory-log`, and live GitHub state.

## Findings that shape this design

1. **The run records parse, with drift.** All 73 records on `factory-log` have all 11
   front-matter keys. Values drift from the documented lists: `stage: housekeeping`,
   `status: partial`, annotated verifier values (`accepted-with-reservations (after one
   rejection)`), list-valued `issue` (`43, 46, 47`) and `pull_request` (`91, 92`), and
   `pull_request: pending`. The parser normalizes by known prefix, splits lists, treats
   `pending` as unknown, and counts anything else as "other". It never drops a record.
2. **Queue state lives on issues, not pull requests.** The contract puts
   `factory:awaiting-review` on the issue; its PR carries no queue label (today issue #247
   is labeled, its PR #249 is not). Counting open factory PRs would show 3 of 3 ("full")
   when the real queue holds 1, because a draft monitor PR (#252) and an interactive PR
   (#266) are also open. **The review queue is the count of open issues labeled
   `factory:awaiting-review`, split user-facing and other as the charter's mix rule
   does.** The same definition the implement skill's stop check uses (confirmed in
   gate 3).
3. **`human_required` is too broad to mean "waiting on you".** It is `true` on 52 of 73
   records. "Waiting on you" is built from live labels instead (below).
4. **Ready-to-spec is too long to list.** 33 issues are open with `factory:ready-to-spec`.
   Listing them would break gate 1's 10-second measure, so they appear as a count plus the
   oldest three, with a link to the full list.
5. **Issue-to-PR links are mostly implicit.** Several merged factory PRs (#142, #143,
   #144, #147) say no `Closes #n`, and 13 of 21 issues closed in November have no `kind:`
   label. **Link a PR to its issue by the `claude/fq-<n>` branch name first, then by a
   closing keyword.** Issues with no `kind:` label count as "unclassified", shown
   separately from zero. Dependabot PRs are left out.
6. **A push to `factory-log` cannot start this workflow as decided.** For `push` events
   GitHub runs the workflow files on the pushed branch, and `factory-log` holds only
   records. **Proposed change to decision 4:** hourly and manual dispatch only. Success
   measure 3 (about an hour) is met by the hourly run, and the alternative, a relay
   workflow on `factory-log`, would sit on a branch no pull request check covers.
7. **A failed refresh cannot update the page that reports it.** The page carries its
   build time, and a small same-origin script shows the "refresh failed" banner when that
   time is more than 2 hours old.
8. **This depends on #247 (PR #249, still a draft).** `factory-log` already holds the
   records under `runs/`, but `main` still holds 70 under `docs/factory/runs/` until #249
   merges. The generator reads `factory-log:runs/` only, and FQ-270 does not ship before
   #249 merges.

## Proposed v1 scope (change to gate 1's screen list)

The critic's strongest point: the views with the weakest definitions need the most API
calls and upkeep, and every change to them needs the owner's approval label.

| Section | v1 | Why |
|---|---|---|
| Header, stale banner, footer | Yes | Gate 1 measures 3 and 5 |
| Waiting on you, review queue | Yes | Gate 1 measure 1; the factory's constraint |
| Shipped per week | Yes | Gate 1 measure 4; the charter's headline |
| Run outcomes | Yes | Needs only the records |
| Stuck | Yes | Few items, cheap to compute |
| Flow (counts per state) | Yes, counts and oldest by issue creation date | Ages from label events deferred |
| Cycle time, quality, guardrails | **Later, optional** | Weakest definitions, most calls. Added only if the gate 1 kill signal does not fire after a few weeks |

**Needs owner approval** (it narrows an approved gate).

## What this touches

| Area | Change | Load-bearing |
|---|---|---|
| `.github/workflows/factory-status.yml` | **New.** Builds and deploys the page | Yes (`.github/workflows/**`) |
| `.factory/status/` | **New.** Generator, page template, stale-check script | Yes (`.factory/**`) |
| Tests for the generator | **New.** Location settled in gate 3 | No, unless under a protected path |
| `docs/factory/README.md` | Where the page is and what each view means | No |
| Repository settings | Pages source "GitHub Actions"; optional variable `FACTORY_TELEMETRY_URL` | Owner step |

Nothing under `apps/` changes. No application code, database, API or user data.

## Data definitions (v1)

| View | Source | Definition |
|---|---|---|
| Review queue | Open issues labeled `factory:awaiting-review` | Count against the charter limit of 3, split user-facing and other. Each item links to its issue and, when found by branch name, its PR |
| Waiting on you | The review queue, then issues labeled `factory:needs-info` (all), then `factory:ready-to-spec` (count, oldest three, link) | Age from issue creation in v1 |
| Shipped per week | PRs merged in the last 8 UTC weeks (Monday start), excluding Dependabot, linked to an issue by finding 5 | Counted by the issue's `kind:`: user-facing, other, unclassified. An issue counts once, in the week its last linked PR merged |
| Flow | Open issues per `factory:` state label | Count and oldest by creation date |
| Run outcomes | Run-record front matter, last 14 days | By stage: succeeded, stopped, environment failure (`gate_status: MISCONFIGURED` or `status: infrastructure-failed`), other |
| Stuck | Issues labeled `factory:in-progress` with no open PR from `claude/fq-<n>` | Older than 24 hours from the claim commit on that branch; if the branch is gone, shown as stuck with "claim branch missing" |
| Telemetry link | Repository variable `FACTORY_TELEMETRY_URL` | Absent: footer says telemetry is not set up |

## End-to-end flow

1. Trigger: hourly schedule or manual dispatch, on `main` only. One run at a time, with
   `cancel-in-progress: false` so a deployment is never cut off halfway (GitHub's Pages
   pattern).
2. Check out `main` (the generator) and `factory-log` (the records) into separate folders.
3. Run the generator with Node 22, no npm dependencies. It reads records from disk, calls
   the GitHub REST API with the workflow's read-only token, and computes each view.
4. It writes a static site into one output folder: `index.html`, the stale-check script,
   and `status.json` (the same numbers).
5. Upload **only that output folder** as the Pages artifact, never either checkout, and
   deploy with GitHub's official Pages actions.
6. The browser loads a page with no third-party requests. The stale-check script compares
   the build time with the clock and shows the banner if needed.

If an API call fails, the affected view says "data unavailable" and the rest of the page
still builds. The run fails only when no page can be produced, which limits failure emails.

## External dependencies

| Dependency | Required? |
|---|---|
| GitHub REST API via `GITHUB_TOKEN` | Yes. v1 estimate: about 15–25 calls per run (labeled issue lists, closed PRs for 8 weeks with pagination, branch lookups for in-progress items). Far under the token's 1,000 per hour; gate 3 gives the exact count |
| `actions/checkout`, `actions/setup-node` | Already used by CI |
| `actions/upload-pages-artifact`, `actions/deploy-pages` | Yes, new; GitHub's supported Pages deploy |
| npm packages | **None** |
| Telemetry backend | No. Only a link |

## Permissions and security

- Workflow permissions: `contents: read`, `issues: read`, `pull-requests: read`,
  `pages: write`, `id-token: write`. No `checks` or `actions` permission in v1; the
  guardrail view, if added later, needs `actions: read` to list `protected-paths.yml`
  runs, because the checks API keeps only the latest run per name and loses failures the
  owner later approved.
- No secrets. Triggers are `schedule` and `workflow_dispatch` only; no `pull_request` or
  `pull_request_target`, so no fork can run it.
- **Titles are untrusted text on a public page.** For gate 3 to make exact:
  - every string is HTML-escaped at one point in the generator;
  - a Content Security Policy in a `<meta>` tag (Pages cannot set headers) allows only
    same-origin scripts and styles, with no inline script;
  - every link is built from numbers, never from title text;
  - bidirectional and control characters are stripped from titles.
- An issue appears only once triage or the owner labels it, so a stranger's title cannot
  reach the page directly. The remaining risk is social engineering through a labeled
  title. Accepted.
- Published fields: titles, numbers, labels, dates, counts and links. No bodies, no
  record text beyond front matter, no cost.
- The Pages address is the default `mgwinthrop.github.io/interview-studio`, already public;
  no custom domain. Owner confirms in settings.

## What could break elsewhere

- **Nothing in the app.** The workflow does not run on pull requests.
- **Failure emails.** Limited by building a page with partial data (above).
- **Schedules pause after 60 days without repository activity** on public repos. The
  banner then shows the page is stale. Accepted.
- **Late schedules** when GitHub is busy. The 2-hour threshold allows for that.
- **Record drift.** New values show as "other", with the count visible.
- **Protected-path friction.** Every change needs the owner's approval label. Accepted in
  decision 2.

## Changes to owner decisions and gate 1 that this gate proposes

1. **Decision 4 (refresh):** hourly and manual only, no push trigger (finding 6).
2. **v1 scope:** defer cycle time, quality and guardrails (table above).
3. **Dependency:** FQ-270 waits on #247 (finding 8).

## Critic review

`factory-critic` reviewed the first draft on 2026-12-12. Verdict: proceed with changes.
One blocking finding (the queue read pull requests instead of issues) and seven
important ones (ready-to-spec volume, missing issue links, messy record fields,
guardrail failures lost by the checks API, rework undefined, stuck detection tied to the
branch, unstated #247 dependency). It confirmed the GitHub Actions and Pages claims, apart
from the concurrency setting. Every finding is addressed above; the blocking and #247
ones were checked against live GitHub state. The critic could not check the Pages
settings or custom domain (the API path was blocked), hence the owner confirmation.
