# FQ-270 - Gate 4: slices

Gate 3 approved by the owner on 2026-12-12, with its recommendations: tests in
`tests/factory/status/`; stuck age from the claim branch's first commit with a 24-hour
threshold, reviewed after two weeks of data; issues linked by branch name first.

## How these slices run

Every slice changes `.factory/**` or `.github/workflows/**`. Both are `LOAD_BEARING`, and
the contract forbids changing `.factory/` unless the owner asks in the current session.
The unattended implement routine stops on load-bearing work by design. So:

- **Every slice is interactive.** It is implemented only in a session where the owner
  asks for that slice by name, like #237.
- **Queue label: `factory:wait-to-implement`, not `ready-to-implement`.** The handoff
  comment names the blocker as "owner-requested interactive session (protected paths)".
  This keeps unattended routines from claiming work they must stop on. It departs from the
  spec skill's default label, and the departure is recorded here and in `00-status.md`.
- **Each pull request is a draft, gate level `deep`, with an independent verifier run,**
  and needs the owner's `owner-approved:protected-paths` label to pass its check.
- **Each slice is `kind:factory`.** The charter's mix rule allows at most 2 such items in
  the review queue at once; the slices are sequential anyway.
- **S1 to S4 wait on #247** (PR #249). S0 reads no records, so it does not.

Line estimates include tests. The charter limit is 400 changed lines per change.

---

### S0 - Tracer bullet: an empty status page deployed end to end

- **Issue:** #271 (`kind:factory`, `factory:wait-to-implement`)

The whole pipeline with no data: the workflow builds a page that has the header, build
time, stale banner, footer and one "coming soon" panel per view, and deploys it to Pages.
Proves the trigger, permissions, deploy, Content Security Policy, escaping and stale
detection before any metric exists.

- **Files (new):** `.github/workflows/factory-status.yml`, `.factory/status/build.mjs`,
  `.factory/status/render.mjs` (`cleanText`, `escapeHtml`, URL builders, `renderPage` with
  placeholder sections, `renderJson`), `.factory/status/assets/style.css`,
  `.factory/status/assets/stale.js`, `tests/factory/status/workflow.test.mjs`,
  `tests/factory/status/render.test.mjs`, `tests/factory/status/stale.test.mjs`.
  **Modified:** `.github/workflows/ci.yml` (job `factory-status-test`).
- **Estimate:** about 380 lines.
- **Owner steps before merge:** Settings → Pages → Source: GitHub Actions.
- **done_when:**
  - `node --test tests/factory/status/` passes locally and in the new CI job.
  - The workflow test asserts: only `schedule` and `workflow_dispatch` triggers; exactly
    the five permissions; `cancel-in-progress: false`; upload path `_site` only.
  - The render test proves a hostile title (`<script>`, an `onerror` attribute,
    `javascript:`, U+202E) never appears unescaped; every `href` is a numeric GitHub URL
    or the telemetry variable; the CSP meta tag is present; there is no inline script or
    `style=` attribute.
  - The stale test: 1h59m is not stale; 2h01m is; a missing time is stale.
  - After merge and a manual dispatch, the page loads at the Pages address with the build
    time, and the browser console shows no CSP violations.
  - Deep gates GREEN; the verifier accepts.
- **Confidence:** high.

### S1 - Run outcomes from the records

- **Issue:** #272 (`kind:factory`, `factory:wait-to-implement`)

- **Files (new):** `.factory/status/records.mjs`, `.factory/status/views.mjs`
  (`runOutcomes` only), `tests/factory/status/records.test.mjs`,
  `tests/factory/status/views.test.mjs`, `tests/factory/status/fixtures/records/` (front
  matter only, copied from real records, including every drifted value).
  **Modified:** `build.mjs` (load records), `render.mjs` (run outcomes section and
  "other values" count).
- **Estimate:** about 330 lines.
- **Depends on:** #247 merged, #271 merged.
- **done_when:**
  - Every drifted value found on 2026-12-12 normalizes as gate 3 specifies; an unknown
    value lands in "other" with its raw value counted on the page; a file without front
    matter is listed, not thrown.
  - Environment failures count only `MISCONFIGURED` or `infrastructure-failed`.
  - The deployed page shows run outcomes for the last 14 days matching a hand count of
    the records on `factory-log`.
  - Deep gates GREEN; the verifier accepts.
- **Confidence:** high.

### S2 - Waiting on you and the review queue

- **Issue:** #273 (`kind:factory`, `factory:wait-to-implement`)

- **Files (new):** `.factory/status/github.mjs` (`createClient`, pagination, `Result`,
  `openIssues`, `callCount`), `tests/factory/status/github.test.mjs`,
  `tests/factory/status/build.test.mjs`, `tests/factory/status/fixtures/api/` (responses
  with bodies removed). **Modified:** `views.mjs` (`reviewQueue`, `waitingOnYou`),
  `build.mjs`, `render.mjs`, `views.test.mjs`.
- **Estimate:** about 360 lines.
- **Depends on:** #272 merged.
- **done_when:**
  - The review queue counts open issues labeled `factory:awaiting-review`, never pull
    requests; splits user-facing and other; shows 4 as over the limit.
  - Needs-info items are listed in full; ready-to-spec shows the count and exactly the
    oldest three, with a link to the full list.
  - With one failing API call the page still builds, that view says "data unavailable",
    and the exit code is 0; with every call failing and no records, the exit code is 1.
  - The deployed page's queue count matches GitHub's label filter at the time of the run.
  - Deep gates GREEN; the verifier accepts.
- **Confidence:** high.

### S3 - Flow and stuck work

- **Issue:** #274 (`kind:factory`, `factory:wait-to-implement`)

- **Files:** **Modified** `github.mjs` (`claimTime`), `views.mjs` (`flow`, `stuck`),
  `render.mjs`, `build.mjs`, `views.test.mjs`, `github.test.mjs`.
- **Estimate:** about 260 lines.
- **Depends on:** #273 merged.
- **done_when:**
  - Flow shows one row per `factory:` state label in the contract's order, with count and
    oldest by creation date.
  - Stuck: 23 hours is not stuck, 25 hours is; a missing claim branch is flagged; an
    in-progress issue with an open pull request is not stuck.
  - Deep gates GREEN; the verifier accepts.
- **Confidence:** medium (the stuck definition is one of gate 3's least-confident
  decisions).

### S4 - Shipped per week, and the docs

- **Issue:** #275 (`kind:factory`, `factory:wait-to-implement`)

- **Files (new):** `.factory/status/link.mjs`, `tests/factory/status/link.test.mjs`.
  **Modified:** `github.mjs` (`pullsUpdatedSince`, `closedIssuesSince`), `views.mjs`
  (`weekStart`, `shippedPerWeek`), `render.mjs` (weekly chart in HTML and CSS, no
  script), `build.mjs`, `views.test.mjs`, `github.test.mjs`, `docs/factory/README.md`
  ("Status page" section: address, what each view means, manual refresh, owner setup, and
  the telemetry link variable).
- **Estimate:** about 380 lines.
- **Depends on:** #274 merged.
- **done_when:**
  - The branch name wins over a closing keyword; a bare `#n` mention does not link;
    Dependabot is excluded and `claude[bot]` is not.
  - `weekStart` is correct at Sunday 23:59:59 and Monday 00:00:00 UTC; a sliced issue
    counts once, in the week of its last merge; unclassified is shown separately from zero.
  - The page shows 8 weeks, and the current week is marked as partial.
  - `docs/factory/README.md` describes every view and the owner setup steps.
  - Deep gates GREEN; the verifier accepts.
- **Confidence:** medium (branch-name linkage is one of gate 3's least-confident
  decisions).

---

## After S4

- Close #270 when S4 merges. Part B (telemetry) stays an owner action on #234.
- Kill check (gate 1): two weeks after S4, if the owner still opens a session to check
  status, remove the page rather than extend it. Otherwise, consider the deferred views
  (cycle time, quality, guardrails) as a new spec item.
- Review the 24-hour stuck threshold after two weeks of data (gate 3).
