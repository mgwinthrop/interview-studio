item: FQ-270
scope: read-only public factory status page on GitHub Pages (Part A of #270); telemetry (Part B) is an owner step outside this spec
gate_1_product: approved 2026-12-12 (owner, interactive)
gate_2_architecture: approved 2026-12-12 (owner, interactive), with: hourly and manual refresh only; v1 defers cycle time, quality and guardrails; waits on #247
gate_3_design: approved 2026-12-12 (owner, interactive), with the recommendations: tests in tests/factory/status/; stuck age from the claim branch's first commit, 24h, reviewed after two weeks; branch-name linkage first
gate_4_slices: approved 2026-12-12 (owner, interactive): S0 #271, S1 #272, S2 #273, S3 #274, S4 #275, all interactive, labeled factory:wait-to-implement
slices_completed: 0 / 5
decisions:
  - "Published on GitHub Pages; public; shows only data already public in the repository (owner, 2026-12-12)"
  - "Code lives in .factory/status/ (protected; extracts with the factory machinery) (owner, 2026-12-12)"
  - "Cost from telemetry only; run-record format unchanged; no cost on the page (owner, 2026-12-12)"
  - "Refresh hourly and on manual dispatch only; one run at a time; no push trigger on factory-log (owner, gate 2, 2026-12-12; replaces the earlier decision that included a push trigger)"
  - "v1: header, waiting on you, review queue, shipped per week, flow counts, run outcomes, stuck. Cycle time, quality and guardrails deferred (owner, gate 2, 2026-12-12)"
  - "No custom domain: Pages not enabled on the repository as of 2026-12-12 (has_pages false)"
  - "Slices labeled factory:wait-to-implement, not ready-to-implement: every slice changes protected paths, so each runs only in an owner-requested interactive session (owner, gate 4, 2026-12-12)"
depends_on:
  - "#247 (PR #249, draft): run records move to factory-log:runs/; FQ-270 reads only there"
open_questions: []
