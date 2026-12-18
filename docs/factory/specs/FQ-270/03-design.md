# FQ-270 - Gate 3: program design

Gate 2 approved by the owner on 2026-12-12, with: refresh hourly and on manual dispatch
only; v1 without cycle time, quality and guardrails; FQ-270 waits on #247. Pages is not
yet enabled on the repository (`has_pages: false`), so there is no custom domain.

The review-queue definition matches the charter (`STOP_IF: More than 3 items are already
awaiting human review`; `MIX`: at most 2 slots hold enabling or factory work) and the
implement skill's stop check: open issues labeled `factory:awaiting-review`.

## Language and runtime

Plain JavaScript ES modules (`.mjs`) with JSDoc types, run by Node 22 with no npm
dependencies and no build step. Tests use the built-in `node:test` and `node:assert`.
The repository's apps use TypeScript, but adding a compiler here means a `package.json`
and dependencies under a protected path for about 600 lines of code.

## Files

New:

| Path | Purpose |
|---|---|
| `.factory/status/build.mjs` | Entry point: reads settings from the environment, gathers inputs, writes the site |
| `.factory/status/records.mjs` | Reads and normalizes run-record front matter |
| `.factory/status/github.mjs` | Small REST client: pagination, partial failure |
| `.factory/status/link.mjs` | Links a pull request to its issue |
| `.factory/status/views.mjs` | Pure functions that compute each view |
| `.factory/status/render.mjs` | HTML rendering and the single escaping point |
| `.factory/status/assets/style.css` | Page styles (from the gate 1 mockup) |
| `.factory/status/assets/stale.js` | Shows the stale banner in the browser |
| `.github/workflows/factory-status.yml` | Hourly and manual build and Pages deploy |
| `tests/factory/status/*.test.mjs` | Unit tests (list below) |
| `tests/factory/status/fixtures/` | Record front matter copied from real records, plus API response samples with no bodies |

Modified:

| Path | Change |
|---|---|
| `.github/workflows/ci.yml` | New job `factory-status-test`: `node --test tests/factory/status/` on every pull request and push to `main`. No install step |
| `docs/factory/README.md` | "Status page" section: address, what each view means, how to refresh by hand, owner setup steps |

## Types (JSDoc)

```js
/** @typedef {'triage'|'spec'|'implement'|'verify'|'monitor'|'other'} Stage */
/** @typedef {'succeeded'|'stopped'|'rejected'|'infrastructure-failed'|'other'} RunStatus */
/** @typedef {'GREEN'|'RED'|'MISCONFIGURED'|'not-run'|'other'} GateStatus */
/** @typedef {'accepted'|'accepted-with-reservations'|'rejected'|'not-run'|'other'} Verdict */

/** @typedef {{
 *   file: string, stage: Stage, status: RunStatus, gateStatus: GateStatus, verifier: Verdict,
 *   issues: number[], pullRequests: number[], startedAt: Date|null, humanRequired: boolean,
 *   raw: {stage: string, status: string, gateStatus: string, verifier: string}
 * }} RunRecord */

/** @typedef {{ number: number, title: string, labels: string[], createdAt: Date,
 *   closedAt: Date|null, isPull: boolean }} IssueLite */
/** @typedef {{ number: number, title: string, headRef: string, user: string,
 *   mergedAt: Date|null, draft: boolean, closesIssues: number[] }} PullLite */
/** `closesIssues` is parsed from the body inside github.mjs; the body itself is dropped there
 *  and never reaches views or rendering. */

/** @template T @typedef {{ok: true, data: T} | {ok: false, error: string}} Result */

/** @typedef {{
 *   builtAt: Date, repo: string, telemetryUrl: string|null,
 *   reviewQueue: Result<{count: number, limit: 3, userFacing: number, other: number, items: ItemRef[]}>,
 *   waitingOnYou: Result<{needsInfo: ItemRef[], readyToSpec: {count: number, oldest: ItemRef[]}}>,
 *   shipped: Result<{weeks: {start: string, userFacing: number, other: number, unclassified: number}[]}>,
 *   flow: Result<{state: string, count: number, oldestDays: number|null}[]>,
 *   runs: {byStage: Record<Stage, {total: number, succeeded: number, stopped: number, envFailure: number, other: number}>,
 *          otherValues: Record<string, number>, unparsed: string[]},
 *   stuck: Result<{item: ItemRef, ageHours: number|null, branchMissing: boolean}[]>
 * }} StatusModel */

/** @typedef {{ number: number, title: string, kind: string|null, ageDays: number, pr: number|null }} ItemRef */
```

## Function contracts (no implementations)

`records.mjs`

- `parseFrontMatter(text: string): Record<string,string> | null` — the block between the
  first two `---` lines; `null` if absent.
- `normalizeRecord(fields: Record<string,string>, file: string): RunRecord` — maps by known
  prefix (`accepted-with-reservations (after one rejection)` → `accepted-with-reservations`);
  unknown values → `'other'`, original kept in `raw`; `issue`/`pull_request` split on commas,
  non-numbers (`none`, `pending`) dropped.
- `loadRecords(dir: string): {records: RunRecord[], unparsed: string[]}` — reads `*.md`
  except `README.md`; a file without front matter goes to `unparsed`; never throws on one
  bad file.

`github.mjs`

- `createClient({token, repo, fetchImpl = fetch}): GitHubClient`
- `client.openIssues(): Promise<Result<IssueLite[]>>` — all open issues, paginated, pull
  requests excluded.
- `client.closedIssuesSince(since: Date): Promise<Result<IssueLite[]>>`
- `client.pullsUpdatedSince(since: Date): Promise<Result<PullLite[]>>` — closed and open,
  newest first, stops paging past `since`.
- `client.claimTime(branch: string): Promise<Result<Date|null>>` — date of the first commit
  on the branch that is not on `main` (compare API); `null` data when the branch is missing.
- `client.callCount(): number` — for the run log and `status.json`.

`link.mjs`

- `issueForPull(pr: PullLite): number|null` — `claude/fq-<n>` or `codex/fq-<n>` branch
  first, then the first entry in `closesIssues`, else `null`.
- `isBot(pr: PullLite): boolean` — `dependabot[bot]` and other `[bot]` authors except
  `claude[bot]`.

`views.mjs` (all pure; `now` passed in)

- `weekStart(d: Date): string` — UTC Monday, `YYYY-MM-DD`.
- `reviewQueue(open: IssueLite[], prByIssue: Map<number,number>, now): ...`
- `waitingOnYou(open: IssueLite[], prByIssue, now): ...` — all `needs-info`; `ready-to-spec`
  count plus oldest three by creation.
- `shippedPerWeek(pulls: PullLite[], issues: Map<number,IssueLite>, now, weeks = 8): ...` —
  an issue counts once, in the week its last linked merged pull request merged; bots
  excluded; issue without `kind:` → `unclassified`.
- `flow(open: IssueLite[], now): ...` — one row per `factory:` state label, in the
  contract's order.
- `runOutcomes(records: RunRecord[], now, days = 14): ...` — environment failure is
  `gateStatus === 'MISCONFIGURED' || status === 'infrastructure-failed'`.
- `stuck(open: IssueLite[], openPullsByIssue, claimTimes: Map<number, Date|null>, now, hours = 24): ...`

`render.mjs`

- `cleanText(s: string): string` — removes control and bidirectional override characters
  (U+0000–U+001F, U+007F, U+200E–U+200F, U+202A–U+202E, U+2066–U+2069) and limits length to
  120 characters.
- `escapeHtml(s: string): string`
- `issueUrl(repo: string, n: number): string`, `pullUrl(...)`, `runUrl(repo, file)` —
  `file` must match `^[0-9TZ-]+-[a-z-]+-[a-z0-9-]+\.md$` or the link is omitted.
- `renderPage(model: StatusModel): string` — every dynamic string passes through
  `cleanText` then `escapeHtml`, and only here. Includes
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">`,
  `<meta name="factory-built-at" content="<ISO time>">`, no inline script or style.
- `renderJson(model: StatusModel): string`

`assets/stale.js`

- `isStale(builtAtIso: string, nowMs: number, thresholdMs = 7_200_000): boolean` — exported
  for tests; on load, reads the meta tag and un-hides the banner when stale.

`build.mjs`

- `main(env, deps = {client, fs, now}): Promise<number>` — returns the exit code. Settings:
  `GITHUB_TOKEN`, `GITHUB_REPOSITORY`, `FACTORY_RECORDS_DIR`, `FACTORY_OUT_DIR`,
  `FACTORY_TELEMETRY_URL` (optional). Exit `1` only when the output folder cannot be
  written, or when the records folder is unreadable **and** every API call failed.
  Otherwise `0`, with failed views marked unavailable.

## Workflow (`factory-status.yml`)

- `on: schedule (cron: '17 * * * *')` and `workflow_dispatch`. Nothing else.
- `permissions: contents: read, issues: read, pull-requests: read, pages: write, id-token: write`.
- `concurrency: {group: pages, cancel-in-progress: false}`.
- Job `build`: checkout `main` to `site-src/`; checkout `ref: factory-log` to `records/`;
  `setup-node` 22; run `node site-src/.factory/status/build.mjs` with
  `FACTORY_RECORDS_DIR=records/runs` and `FACTORY_OUT_DIR=_site`;
  `upload-pages-artifact` with `path: _site` only.
- Job `deploy`: `needs: build`, `environment: github-pages`, `deploy-pages`.
- Action versions follow the repository's existing style (major tags, as in `ci.yml`).

## Call stack (main flow)

```
workflow (hourly)
  build.mjs main(env)
    records.loadRecords(FACTORY_RECORDS_DIR)        -> records, unparsed
    client.openIssues()                             -> open
    client.pullsUpdatedSince(now - 8 weeks)         -> pulls
    client.closedIssuesSince(now - 8 weeks)         -> closed
    link.issueForPull(each pull)                    -> prByIssue, merged links
    client.claimTime('claude/fq-<n>') per in-progress issue with no open PR
    views.*(...)                                    -> StatusModel
    render.renderPage(model), render.renderJson(model)
    write _site/index.html, status.json, assets/*
  upload-pages-artifact(_site) -> deploy-pages
browser
  index.html (CSP: same-origin only) -> style.css, stale.js -> banner if built > 2h ago
```

Expected calls per run: 2–3 (open issues), 1–3 (pull requests), 1–2 (closed issues), plus
one per stuck candidate (usually 0–2). About 5–10 in total.

## Tests

| Test file | What it proves |
|---|---|
| `records.test.mjs` | Every drifted value found on 2026-12-12 normalizes as specified (`housekeeping`, `partial`, annotated verifier values, `issue: 43, 46, 47`, `pull_request: 91, 92`, `pending`); unknown values land in `other` with the raw value kept; a file without front matter is listed, not thrown |
| `link.test.mjs` | Branch name wins over a closing keyword; each keyword form links; a body mentioning `#n` without a keyword does not; Dependabot is excluded; `claude[bot]` is not |
| `views.test.mjs` | `weekStart` at Sunday 23:59:59 and Monday 00:00:00 UTC; review queue counts issues not PRs, splits kinds, and reports 4 as over the limit; ready-to-spec shows count and exactly the oldest three; a sliced issue counts once in the week of its last merge; unclassified is separate from zero; environment failures counted only for `MISCONFIGURED` or `infrastructure-failed`; stuck at 23h is not stuck and at 25h is; a missing branch is flagged; an in-progress issue with an open PR is not stuck |
| `render.test.mjs` | A hostile title (`<script>`, `"><img src=x onerror=…>`, `javascript:`, U+202E) never appears unescaped; every `href` matches a GitHub numeric URL, the run-record pattern or the telemetry variable; the CSP meta tag is present; the page has no inline `<script>` content and no `style=` attributes; an unavailable view renders its "data unavailable" text |
| `stale.test.mjs` | `isStale` at 1h59m is false and at 2h01m is true; a missing or malformed time counts as stale |
| `build.test.mjs` | With a fake client where one call fails, the page is written and exit is 0; with every call failing and no records folder, exit is 1; `status.json` has the same numbers as the page |
| `workflow.test.mjs` | `factory-status.yml` has only `schedule` and `workflow_dispatch` triggers, exactly the five permissions above, `cancel-in-progress: false`, and uploads only `_site` |

The workflow test guards against permission and trigger creep in later changes. It reads
the file as text; no YAML library.

## The three decisions I am least confident about

1. **Tests live in `tests/factory/status/`, outside the protected paths.** That follows the
   existing `tests/factory/hook.test.sh`, and the charter already forbids unattended runs
   from changing existing tests. But it means an interactive change could weaken a test
   without the approval label, while the code it guards needs the label. The alternative
   is `.factory/status/test/`, which makes every test change need your label too.
2. **Stuck age comes from the first commit on the claim branch.** It is the closest thing
   to "claimed at" without label-event calls, but a branch recreated after a failed run
   resets the clock, and 24 hours is a guess at what "stuck" means for this factory's run
   rhythm.
3. **Shipped per week links by branch name.** It fixes the missing `Closes #n` problem,
   but an interactive PR pushed to `claude/fq-<n>` for a different purpose would be
   credited to that issue. And with 13 of 21 November issues unclassified, the early weeks
   of the chart will mostly show "unclassified" until triage labels them. The chart will be
   honest about that, but it may look worse than reality for a few weeks.

## Size and slicing preview

About 600 lines of generator, 450 of tests and 40 of workflow. That is over the 400-line
limit for one change, so gate 4 will slice it, starting with a tracer bullet that deploys
the header and run outcomes from records alone.
