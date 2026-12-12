# Factory queue snapshot

The operational queue lives in GitHub issue labels. This file is a reviewable snapshot
written by `factory-triage` and reported by `/factory`; implementation routines query
GitHub directly.

An unmerged update to this file must never block a later routine from seeing work. Durable
run evidence lives in one file per run under `docs/factory/runs/`.

**Dispositions**

| Disposition | Next stage |
|---|---|
| `ready-to-implement` | factory-implement picks it up |
| `ready-to-spec` | human runs factory-spec |
| `needs-info` | parked, question is on the issue |
| `wait-to-implement` | parked, blocker named below |
| `awaiting-review` | PR open, human owns it |
| `done` | merged by a human |

The corresponding live labels use the `factory:` prefix, for example
`factory:ready-to-implement` and `factory:awaiting-review`. The live issue also carries a
`factory-handoff:v1` comment with the fields needed by implementation.

---

## Added by spec run `2026-12-12T163137Z-spec-270`

FQ-270 (factory status page) spec approved by the owner, all four gates, 2026-12-12; spec PR #276. Five slices, all touching protected paths, so all are `wait-to-implement` and interactive only.

## FQ-271: Factory status page S0: tracer bullet, empty page deployed end to end
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/271
- last_triaged: 2026-12-12
- blocked_on: owner-requested interactive session (protected paths); Pages source set to GitHub Actions
- files_expected: see the issue's handoff comment and `docs/factory/specs/FQ-270/04-slices.md`
- load_bearing: true
- gate_level: deep
- done_when: in the issue's handoff comment
- confidence: high
- notes: kind:factory. Estimated ~380 changed lines including tests.

## FQ-272: Factory status page S1: run outcomes from the run records
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/272
- last_triaged: 2026-12-12
- blocked_on: owner-requested interactive session (protected paths); #247 merged; #271 merged
- files_expected: see the issue's handoff comment and `docs/factory/specs/FQ-270/04-slices.md`
- load_bearing: true
- gate_level: deep
- done_when: in the issue's handoff comment
- confidence: high
- notes: kind:factory. Estimated ~330 changed lines including tests.

## FQ-273: Factory status page S2: waiting on you and the review queue
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/273
- last_triaged: 2026-12-12
- blocked_on: owner-requested interactive session (protected paths); #272 merged
- files_expected: see the issue's handoff comment and `docs/factory/specs/FQ-270/04-slices.md`
- load_bearing: true
- gate_level: deep
- done_when: in the issue's handoff comment
- confidence: high
- notes: kind:factory. Estimated ~360 changed lines including tests.

## FQ-274: Factory status page S3: flow and stuck work
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/274
- last_triaged: 2026-12-12
- blocked_on: owner-requested interactive session (protected paths); #273 merged
- files_expected: see the issue's handoff comment and `docs/factory/specs/FQ-270/04-slices.md`
- load_bearing: true
- gate_level: deep
- done_when: in the issue's handoff comment
- confidence: medium
- notes: kind:factory. Estimated ~260 changed lines including tests.

## FQ-275: Factory status page S4: shipped per week, and the docs
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/275
- last_triaged: 2026-12-12
- blocked_on: owner-requested interactive session (protected paths); #274 merged
- files_expected: see the issue's handoff comment and `docs/factory/specs/FQ-270/04-slices.md`
- load_bearing: true
- gate_level: deep
- done_when: in the issue's handoff comment
- confidence: medium
- notes: kind:factory. Estimated ~380 changed lines including tests.

## Added by triage run `2026-12-10T130000Z-triage-run`

Triaged #239–#244, the contributor and review issues filed on 2026-12-10. Not triaged: #234 (tracking issue). #237 was filed and implemented interactively (draft PR #238), so it went straight to awaiting-review.

## FQ-239: Run factory routines as the Claude GitHub App so agent pull requests are not authored by the owner
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/239
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: factory skills under .claude/skills/**, .github/workflows/** (owner edits)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:factory. Agents to open pull requests as claude[bot] via the Claude Code GitHub Action. Credential choice is the owner's.

## FQ-240: Add CODEOWNERS and tighten the Main ruleset once agents have their own identity
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/240
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: .github/CODEOWNERS; Main ruleset settings (owner action)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:factory. Blocked on #239. Required code-owner review before then would block every protected-path change.

## FQ-241: Set up automatic Claude review on pull requests (GitHub Action, Max subscription)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/241
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: .github/workflows/** (created by /install-github-app); repository secret (owner action)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:factory. Blocked on the owner running /install-github-app (review workflow only, Max subscription token). Best after #237 merges.

## FQ-242: Add a dev container so the gates are green on any machine
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/242
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: .devcontainer/** (new), docs/getting-started.md, docs/contributing.md
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Dependency choices (base image, engine prefetch, browser install) are the owner's; done-when needs a network-enabled build.

## FQ-243: Update the contributing guide for human contributors and keep CI fork-safe
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/243
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: docs/contributing.md, factory skills (owner edit), a pull_request_target check (overlaps #203)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Docs alone would be automatable; the skill change and the check are load-bearing.

## FQ-244: Decide how outside contributions are licensed (CLA, DCO or MIT only)
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/244
- last_triaged: 2026-12-10
- repro: not-attempted (process or tooling change, nothing to reproduce)
- files_expected: docs/factory/DECISIONS.md, docs/contributing.md, possibly a CLA or DCO check
- load_bearing: false
- gate_level: fast
- done_when: answer the question on the issue, then re-triage
- confidence: high
- notes: kind:enabling. Question: CLA, DCO sign-off or MIT only for outside contributions? Owner decision; worth a short legal check first.

## FQ-245: Give every interviewer escalation, failure, out-of-scope and trust-signal defaults
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/245
- last_triaged: 2026-12-10
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/interviewer/prompt.ts, apps/backend/src/interviewer/schema.ts, apps/backend/src/sessionController.ts, apps/frontend/app/session/page.tsx, docs/interviewers.md, new tests
- load_bearing: true
- gate_level: deep
- done_when: decided at spec (draft conditions in the issue body)
- confidence: medium
- notes: kind:user-facing. Touches `interviewer/prompt.ts` and `interviewer/schema.ts` (both LOAD_BEARING); likely over the line limit. Part of the multi-user minimum for #232; spec them together. Open spec questions: stop-phrase matching in code vs. a UI control only, and whether trust signals touch the session core (also LOAD_BEARING under FQ-108).

## FQ-269: Spike: expert interview that produces a confirmed agent context pack
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/269
- last_triaged: 2026-12-12
- repro: not-attempted (spike, nothing to reproduce)
- files_expected: decided at spec (likely a new preset under apps/backend/src/interviewer/presets/, a pack generator, a frontend review screen, a run write-up under docs/)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec (draft conditions in the issue body)
- confidence: medium
- notes: kind:user-facing. A spike: the spec must say what may merge to main. Open questions: pack format, storing the expert's accept, edit and reject decisions without committing transcript text, and the agent task set to measure. Depends on the Context, Judgment and Direction goal set (#231 amendment); does not wait for #232 or #245.

---

## Added by triage run `2026-12-09T233739Z-triage-run`

Triaged the remaining 17 untriaged open issues: #203–#213 and #80, #84, #90, #155, #156, #157. Not triaged: #234 (tracking issue, not a work item). Plan: #234.

## FQ-203: Fill the empty architecture gate with dependency rules, and add a backend lint
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/203
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/package.json, backend lint config, gate rules (owner edit)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:factory. Touches `.claude/scripts/gates.sh`, CI and the root `package.json` (all load-bearing; `.claude/**` changes are the owner's edit). The dependency-checker choice is reserved for the owner.

## FQ-204: Share one contracts package between backend and frontend
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/204
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: packages/contracts (new), apps/*/package.json, wsMessages.ts, frontend types
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:enabling. Touches `wsMessages.ts`, `interviewer/schema.ts` and the root `package.json` (load-bearing); changes the workspace layout; more than 5 files.

## FQ-205: Extract the conversation engine from SessionController as a pure core
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/205
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/sessionController.ts, orchestrator.ts, new engine and runtime modules
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Architectural direction (owner gate). One architecture spec covers #205, #206, #207 and #209. Touches `wsServer.ts` and the session controller.

## FQ-206: Route every model and speech call through one gateway with an interceptor chain
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/206
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/**, new gateway module
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Architectural direction (owner gate), in the shared architecture spec with #205, #207, #209. Touches `providers/**`.

## FQ-207: Emit typed session events to a journal with subscribers
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/207
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: new journal module, apps/backend/prisma/schema.prisma
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Architectural direction, in the shared architecture spec with #205, #206, #209. Implementation follows #205.

## FQ-208: Finish the client session rebuild (FQ-108 phases 2–5) before new session UI
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/208
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: docs/factory/specs/FQ-108/*, apps/frontend/app/session/core|runtime|adapters/**
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. FQ-108 has an approved spec; phases 2-5 need the owner checkpoint (reopen gate 3) before slicing. Also update the stale FQ-108 status file. Participant consent screens for the two-month target will need the session screen.

## FQ-209: Move the engine into packages that a second product can use
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/209
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: packages/engine-core, engine-runtime, gateway (new)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Blocked on #205, #206, #207 (shared architecture spec and implementation). Real work, but not needed for the two-month multi-user target; recommended after it.

## FQ-210: Quick security hardening: headers, blocking audit, secret scanning, pinned actions, HTTP rate limits
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/210
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/frontend/next.config.mjs, apps/backend/src/app.ts, .github/workflows/** (owner read)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Mixed items: workflow changes and action pinning are load-bearing (`.github/**`); header and rate-limit libraries are dependency choices. Expect the spec to split it.

## FQ-211: Classify every stored field, message and provider payload by data class
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/211
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/security/dataClass.ts (new), Prisma field and message tables
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:enabling. Touches `prisma/**`, `wsMessages.ts`, `providers/**`. Critical path for interviewing other people (their words are C3). Spec can run alongside #203 and #204.

## FQ-212: Enforce where each data class may go, in one place in the provider layer
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/212
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/egress.ts (new), config.ts, callsRoutes.ts
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Blocked on #211 (data classes), #206 (gateway). Critical path for the two-month target; spec together with or right after #211, once the gateway shape (#206) is agreed.

## FQ-213: Replace console logging with a structured logger that cannot accept text
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/213
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/security/log.ts (new), every backend module with console.*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:enabling. More than 5 files; touches `wsServer.ts` and `providers/**`; logging library is a dependency choice. Its spec needs only the C0 idea from #211.

## FQ-80: factory-tune: the 400-line STOP_IF counts tests, which blocks well-tested load-bearing fixes
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/80
- last_triaged: 2026-12-09
- repro: not-attempted (policy question, nothing to reproduce)
- files_expected: docs/factory/CHARTER.md (owner edit), docs/factory/DECISIONS.md
- load_bearing: false
- gate_level: fast
- done_when: decided at constraint review
- confidence: high
- notes: kind:factory. Charter change (STOP_IF counting tests and run records); owner-only. Bundle with #84, #157 and today's charter gaps for the constraint review due 2026-12-14 (factory-tune).

## FQ-84: factory-monitor: charter gaps collected from the 2026-11-14 triage runs
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/84
- last_triaged: 2026-12-09
- repro: not-attempted (policy question, nothing to reproduce)
- files_expected: docs/factory/CHARTER.md (owner edit), docs/factory/DECISIONS.md
- load_bearing: false
- gate_level: fast
- done_when: decided at constraint review
- confidence: high
- notes: kind:factory. Charter wording decisions; owner-only. Bundle with #80, #157 for the 2026-12-14 constraint review.

## FQ-90: Factory hook blocks read-only commands that mention a protected path
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/90
- last_triaged: 2026-12-09
- repro: not-attempted (policy question)
- files_expected: root package.json, .claude/settings.json, .claude/hooks/block-merge.sh, CLAUDE.md, .github/CODEOWNERS, .github/workflows/** (protected-paths check), tests/factory/hook.test.sh (all owner edits)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: kind:factory. Owner decision (2026-12-09): keep the substring hook; parsing approach closed per the 2026-11-17 ruling. Re-scoped to a gates alias, CODEOWNERS plus a required protected-paths CI check, and honest hook messages with a must-block test table. Moved from needs-info.

## FQ-155: factory-monitor: flaky backend test — custom-interviewer stored phase read as "middle" instead of "end"
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/155
- last_triaged: 2026-12-09
- repro: not-attempted (needs Prisma engines and a test loop under CPU load)
- files_expected: apps/backend/src/sessionController.ts, apps/backend/src/persistence.ts, src/__tests__/server.session.test.ts (interactive only)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. Flaky test once in 120 runs. Deciding between a short wait timeout and out-of-order phase writes needs a reproduction under load; a write-order fix touches load-bearing `persistence.ts`, and the test file is load-bearing.

## FQ-156: factory-monitor: live session page changed 17 times by the factory; its new behaviours are not in docs/
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/156
- last_triaged: 2026-12-09
- repro: confirmed (grep of docs/ finds no debug=1 or end dialog)
- files_expected: docs/how-it-works.md
- load_bearing: false
- gate_level: fast
- done_when: docs/how-it-works.md "Session lifecycle" describes the end dialog (including End session from the pause screen), the Resume microphone-warning timing and ?debug=1, matching apps/frontend/app/session/; grep finds debug=1; only docs/ changes; gates fast GREEN
- confidence: medium
- notes: kind:enabling. Home chosen at triage with the owner present. #208 will change the page again.

## FQ-157: factory-monitor: charter gaps from the 2026-11-16 triage runs (follow-up to #84)
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/157
- last_triaged: 2026-12-09
- repro: not-attempted (policy question, nothing to reproduce)
- files_expected: docs/factory/CHARTER.md (owner edit), docs/factory/DECISIONS.md
- load_bearing: false
- gate_level: fast
- done_when: decided at constraint review
- confidence: high
- notes: kind:factory. Charter wording decisions (overlaps #84 item 1); owner-only. Bundle with #80, #84 for the 2026-12-14 constraint review.

---

## Added by triage run `2026-12-09T232957Z-triage-run`

Triaged 20 of 37 qualifying open issues (#214–#233, the 20 most recently updated), under the 20-item cap. Not triaged in this run: #203–#213, #234 (tracking issue, not a work item), #80, #84, #90, #155, #156, #157. Plan and dependency graph: #234.

## FQ-214: Bind each model role to a provider, with credentials stored only by reference
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/214
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/**, apps/backend/src/settings*.ts, apps/backend/prisma/schema.prisma, apps/backend/src/config.ts, apps/frontend/app/settings/*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #206 (gateway), #211 (data classes), #212 (egress). Load-bearing (providers/**, prisma/**). Design depends on the gateway (#206) spec; spec after #206 is approved. Includes dependency choices (registry format) reserved for the owner.

## FQ-215: Check a model is fit for its role before it can be used
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/215
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/**, apps/frontend/app/settings/*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #214; session-screen warning also #208. Load-bearing (providers/**). User-visible feature; spec after #214.

## FQ-216: Record an append-only audit trail of access, export, deletion and data leaving the machine
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/216
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/prisma/schema.prisma, new audit module and route, apps/frontend/app/audit (new)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #207 (journal), #211, #212, #213. Load-bearing (prisma/**, persistence.ts). Adds an audit page and route.

## FQ-217: Record what produced every report and draft
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/217
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/prisma/schema.prisma, apps/backend/src/reportGenerator.ts, apps/backend/src/interviewer/designer.ts, apps/frontend/app/components/report/*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #206, #207, #214. Load-bearing (prisma/**). Shown on the report page.

## FQ-218: Complete the usage record: speech, cache and thinking tokens, stop reasons, latency, and history that survives deletion
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/218
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/prisma/schema.prisma, apps/backend/src/usage.ts, apps/backend/src/usageRoutes.ts, apps/frontend/app/usage/*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #206, #214. Load-bearing (prisma/**, providers/**). Owner decided 2026-12-09: usage rows survive session deletion. Changes a REST response shape.

## FQ-219: Use prompt caching for the stable part of each prompt, and measure the saving
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/219
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/interviewer/prompt.ts, apps/backend/src/providers/**
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. blocked on #218 (usage record must exist for a baseline), #214, #215. Load-bearing (interviewer/prompt.ts, providers/**). Must keep VOICE_REMINDER last.

## FQ-220: Add an OpenAI-compatible provider adapter (covers OpenAI, Azure, OpenRouter, vLLM, Ollama, LM Studio, llama.cpp)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/220
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/** (new adapter)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #214, #212, #215. Load-bearing (providers/**). New third-party recipients: owner set direction 2026-12-09 (bring your own model); each endpoint's location and allowed classes are operator policy. SDK versus fetch is a dependency choice.

## FQ-221: Add a decision provider for typed, probability-scored decisions (Jev-style, with an LLM fallback)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/221
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/types.ts, apps/backend/src/providers/** (new adapters)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. blocked on #206, #214, #212. Load-bearing (providers/**). Hosted decision API is a new third party (never-automate); recommended out of v1.

## FQ-222: Treat stored and model-written text in prompts as untrusted data
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/222
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/interviewer/prompt.ts, apps/backend/src/interviewer/schema.ts, apps/frontend/app/interviewers/edit/*
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. Load-bearing (interviewer/prompt.ts, interviewer/schema.ts). Spec can start now; adds editor warnings, so user-facing.

## FQ-223: Support Claude through Amazon Bedrock and Google Vertex AI
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/223
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/** (new adapters)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. blocked on #214, #212, #215. Load-bearing (providers/**). SDK packages are a dependency choice for the owner.

## FQ-224: Move phases on coverage of goals, not only on turn counts
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/224
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/interviewer/schema.ts, apps/backend/src/interviewer/prompt.ts, apps/backend/src/orchestrator.ts, apps/backend/src/wsMessages.ts, apps/backend/prisma/schema.prisma, presets
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #205 (engine core), #207, #211, #212, #213, #214; session screen #208. Load-bearing (interviewer/schema.ts, prompt.ts, wsMessages.ts, prisma/**). Product decisions listed in the issue.

## FQ-225: Add a silent analyst that steers the interviewer without slowing replies
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/225
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/**, apps/backend/src/interviewer/prompt.ts, apps/backend/src/wsServer.ts, apps/backend/src/wsMessages.ts
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #207, #208, #224, #214, #222, #213. Load-bearing (providers/**, prompt.ts, wsServer.ts, wsMessages.ts).

## FQ-226: Support local speech-to-text and text-to-speech
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/226
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/providers/** (new adapters)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #214, #212, #215. Load-bearing (providers/**). Transcoding versus protocol change is an owner decision.

## FQ-227: Add a fully local mode where nothing leaves the machine
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/227
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/config.ts, apps/backend/src/providers/**, apps/frontend session and report screens
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #212, #214, #220, #221, #226; badge #208. Load-bearing (providers/**).

## FQ-228: Publish a versioned API with scoped credentials
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/228
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/src/auth.ts, route modules, apps/backend/prisma/schema.prisma
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. blocked on #203, #204, #211, #212, #213, #216. Load-bearing (auth.ts, prisma/**). Owner decided 2026-12-09: keys receive up to C2 by default; C3 needs operator opt-in per key.

## FQ-229: Add a read-only MCP server on top of the API
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/229
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: new MCP server package
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #228, #212, #216. Sends content to the MCP client's model, a new third-party path (never-automate). Owner decided the data ceiling 2026-12-09 (C2 default, C3 opt-in per key); the spec must re-confirm it.

## FQ-230: Add a CLI for evals and operations
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/230
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: packages/cli (new)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:enabling. blocked on #228, #204. New package; more than 5 files.

## FQ-231: Add a study: many sessions with shared goals and one synthesis
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/231
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/prisma/schema.prisma, engine packages (new)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. Owner answers (2026-12-09): personal project; interviewing others is in scope within two months. Moved from needs-info; blocked on #207, #209, #211 and consent from #232. Which use comes first is left to the spec.

## FQ-232: Prerequisites before more than one user, or before interviewing other people
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/232
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: epic; child issues decide files
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. Owner answer (2026-12-09): multi-user and interviewing people other than the user within two months; stays a personal project. Moved from needs-info. Critical path for that target.

## FQ-233: MCP write tools and webhooks
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/233
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: MCP server package, webhook module (new)
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: medium
- notes: kind:user-facing. blocked on #232 (identity and consent), #229, #228. Parked behind the multi-user decision.

---

Snapshot from triage run `2026-11-14T163251Z-triage-run`, which re-triaged #40, #41 and #45 (the only open issues untriaged or updated since `2026-11-14T131849Z-triage-run`) and carries the other 18 entries forward from that run unchanged. Live labels on 2026-11-14: ready-to-implement 1, ready-to-spec 13, needs-info 3, wait-to-implement 3, in-progress 0, awaiting-review 0.

## Closed since the 2026-11-14T13:18Z snapshot
- FQ-42: merged in PR #63.
- FQ-44: superseded by spec FQ-44 (docs/factory/specs/FQ-44, PR #69); slices #65, #66, #67, #68 merged in PRs #71, #70, #72, #73.

---

## FQ-45: Use one vocabulary: interviewer, not persona
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/45
- last_triaged: 2026-11-14
- repro: confirmed ("Persona selection" at FlowStepper.tsx:7; "persona(s) used" at dashboard/page.tsx:501)
- files_expected: apps/frontend/app/components/FlowStepper.tsx, apps/frontend/app/dashboard/page.tsx, apps/frontend/app/lib/interviewerWording.ts, apps/frontend/tests/unit/interviewerWording.test.ts
- load_bearing: false
- gate_level: full
- done_when: new interviewerWording.test.ts fails on main and passes (FLOW_STEPS step 2 is "Choose an interviewer"; interviewersUsedLabel gives "1 interviewer used" / "N interviewers used"); both files render them and contain no "persona" (case-insensitive); gates full GREEN
- confidence: medium
- notes: Narrowed after FQ-44 shipped the panel heading. "Persona" in the calls feature is deliberate (field and feature name) and out of scope; renaming it is an open product question.

## FQ-40: Use the microphone chosen on the mic check in the session
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/40
- last_triaged: 2026-11-14
- repro: confirmed (useVAD.ts getStream calls getUserMedia without deviceId; only the mic-check page reads one, and nothing stores it)
- files_expected: apps/frontend/hooks/useVAD.ts, apps/frontend/app/mic-check/page.tsx, apps/frontend/app/lib/micDevice.ts, apps/frontend/tests/unit/micDevice.test.ts
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: Load-bearing (useVAD.ts) and changes an existing interaction. Spec must settle persistence, the missing-device fallback and the auto-select behaviour.

## FQ-41: Serve ONNX Runtime WASM from the app instead of a CDN pinned to 1.24.3
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/41
- last_triaged: 2026-11-14
- repro: confirmed (installed onnxruntime-web 1.31.1; wasmPaths pinned to the jsDelivr 1.24.3 build). One unexplained runtime fetch failure was also seen in FQ-65 mock checks.
- files_expected: apps/frontend/hooks/useVAD.ts, apps/frontend/next.config.mjs
- load_bearing: true
- gate_level: deep
- done_when: decided at spec
- confidence: high
- notes: Suggested priority high. It is the only reliability defect seen in testing, and it means a third-party request on every session.

## FQ-43: Stop dimming the live transcript while the interviewer speaks
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/43
- last_triaged: 2026-11-14
- repro: confirmed (LiveTranscript.tsx:75 sets opacity 0.4 while aiSpeaking)
- files_expected: apps/frontend/app/components/LiveTranscript.tsx
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Charter NEEDS_SPEC: changes an existing interaction (visual focus while the interviewer speaks). One-file change; a short spec suffices.

## FQ-46: Show latency and session ID in the live panel only in debug mode
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/46
- last_triaged: 2026-11-14
- repro: confirmed (AgentPanel.tsx:25-26)
- files_expected: AgentPanel.tsx, session/page.tsx, app/lib/debug.ts
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Charter NEEDS_SPEC: removes visible elements and adds a debug flag, which changes an existing interaction.

## FQ-47: Confirm before ending a session
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/47
- last_triaged: 2026-11-14
- repro: not-attempted (interaction design, nothing to reproduce)
- files_expected: session/ModeParts.tsx, session/page.tsx
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Charter NEEDS_SPEC: new interaction. Spec chooses confirm dialog versus undo.

## FQ-48: Let the speaker control turn-taking
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/48
- last_triaged: 2026-11-14
- repro: not-attempted (needs real microphone speech)
- files_expected: hooks/useVAD.ts, app/session/*, backend interviewer/schema.ts
- load_bearing: true
- gate_level: deep
- done_when: Decided in spec
- confidence: high
- notes: Touches load-bearing useVAD.ts and interviewer/schema.ts. Adopting Smart Turn is a dependency choice (NEVER_AUTOMATE), so the owner decides it inside the spec.

## FQ-49: Show that the mic is hearing you during the session
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/49
- last_triaged: 2026-11-14
- repro: confirmed (useVAD.ts:113 onSpeechStart is a no-op when the interviewer is silent)
- files_expected: hooks/useVAD.ts, AgentPanel.tsx, InterviewerAvatar.tsx, globals.css
- load_bearing: true
- gate_level: deep
- done_when: Decided in spec
- confidence: high
- notes: Touches load-bearing useVAD.ts; new avatar state must follow the avatar contract in CLAUDE.md.

## FQ-50: Render the transcript inside the report
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/50
- last_triaged: 2026-11-14
- repro: confirmed (ReportView.tsx:300 is a download link; transcript route is text/plain)
- files_expected: ReportView.tsx, components/report/*, backend reportRoutes.ts
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Charter NEEDS_SPEC: user-visible feature and a REST route change. #51 depends on its answer cards.

## FQ-52: Show delivery progress across sessions, without scores
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/52
- last_triaged: 2026-11-27
- blocked_on: slices #187, #181, #190, #182, #183 (#180 merged in PR #185; closed when #183 merges)
- load_bearing: true (S1 only: persistence.ts)
- gate_level: per slice
- done_when: all slices merged (S0, S1a, S1b, S2a, S2b, S3)
- confidence: medium
- notes: Spec approved at all four gates (docs/factory/specs/FQ-52/). Charter NEEDS_SPEC was satisfied by that spec.

## FQ-55: Make the mic check a one-time step, not a gate
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/55
- last_triaged: 2026-11-14
- repro: confirmed (page.tsx:22-26 redirects when the sessionStorage flag is missing)
- files_expected: app/page.tsx, mic-check/page.tsx, hooks/useVAD.ts
- load_bearing: true
- gate_level: deep
- done_when: Decided in spec
- confidence: high
- notes: Touches load-bearing useVAD.ts and changes the start flow. Pairs with #40 and #54.

## FQ-56: Move Usage and Settings out of the main navigation
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/56
- last_triaged: 2026-11-14
- repro: confirmed (Nav.tsx lists Usage and Settings)
- files_expected: components/Nav.tsx, docs/usage.md
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Charter NEEDS_SPEC: information-architecture change. #57 waits on it.

## FQ-58: Give each interviewer its own avatar variant and voice
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/58
- last_triaged: 2026-11-14
- repro: not-attempted (feature request)
- files_expected: InterviewerAvatar.tsx, backend providers/cloud.ts
- load_bearing: true
- gate_level: deep
- done_when: Decided in spec
- confidence: high
- notes: Touches load-bearing providers/**.

## FQ-59: Remove the second sidebar from the report when embedded in History
- disposition: ready-to-spec
- source: https://github.com/mgwinthrop/interview-studio/issues/59
- last_triaged: 2026-11-14
- repro: confirmed (dashboard/page.tsx:298 list plus ReportView.tsx:119 sidebar)
- files_expected: ReportView.tsx, dashboard/page.tsx
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: medium
- notes: Charter NEEDS_SPEC: user-visible layout change. Charter gap: no AUTOMATABLE entry covers layout-only changes.

## FQ-51: Turn report feedback into a next practice rep
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/51
- last_triaged: 2026-11-14
- repro: not-attempted (feature request)
- files_expected: components/report/*, backend interviewer/prompt.ts, docs/websocket-protocol.md
- load_bearing: true
- gate_level: deep
- done_when: Decided in spec
- confidence: high
- notes: Blocked on #50: Redo this answer needs #50's answer cards. Re-triage to ready-to-spec once #50's spec is approved.

## FQ-57: Add navigation on phones
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/57
- last_triaged: 2026-11-14
- repro: confirmed (globals.css:228 hides nav links below 768px)
- files_expected: components/Nav.tsx, globals.css
- load_bearing: false
- gate_level: full
- done_when: Decided in spec
- confidence: high
- notes: Blocked on #56: the phone menu should carry the items #56 settles.

## FQ-61: PhaseStrip: use studio tokens and remove the off-palette purple glow
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/61
- last_triaged: 2026-11-14
- repro: confirmed (PhaseStrip.tsx:63 rgba(68,66,227,0.18))
- files_expected: components/PhaseStrip.tsx, globals.css
- load_bearing: false
- gate_level: full
- done_when: Decided after #60
- confidence: medium
- notes: Blocked on #60's styling decision. The purple-to-teal glow is a visible change, so it does not fit the charter's no-visual-change colour entry.

## FQ-53: Decide on opt-in replay kept only in the browser
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/53
- last_triaged: 2026-11-14
- repro: not-attempted (decision request)
- files_expected: depends on the decision
- load_bearing: true
- gate_level: deep
- done_when: Owner decision recorded in docs/factory/DECISIONS.md
- confidence: high
- notes: Charter NEVER_AUTOMATE: anything that would store audio. Question: Does opt-in, device-only recording (IndexedDB, never sent to the backend, deleted with the session) fit the promise that audio is never stored?

## FQ-54: Add a short pre-session brief with optional context
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/54
- last_triaged: 2026-11-14
- repro: not-attempted (decision request)
- files_expected: app/page.tsx, SessionLoader.tsx, backend interviewer/prompt.ts, docs/websocket-protocol.md
- load_bearing: true
- gate_level: deep
- done_when: Owner answers the question, then re-triage to ready-to-spec
- confidence: medium
- notes: Charter NEVER_AUTOMATE: sending new data to a third-party provider. Charter gap: "new data" is undefined. Question: Does text the user types into the brief (role, pasted job description) count as new data sent to Anthropic, given spoken answers already go there?

## FQ-60: Consolidate inline colours into the --studio-* tokens
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/60
- last_triaged: 2026-11-14
- repro: confirmed (39 component files use inline style objects)
- files_expected: docs/factory/DECISIONS.md
- load_bearing: false
- gate_level: fast
- done_when: Approach recorded in docs/factory/DECISIONS.md; per-component issues filed
- confidence: high
- notes: Charter NEVER_AUTOMATE: architectural direction. Question: Which styling approach: a Tailwind theme mapped to the --studio-* tokens, or CSS variables inside the existing inline styles?

## FQ-101: Remove the unused demo badge from the main navigation
- disposition: ready-to-implement (spec approved by the owner 2026-11-16)
- source: https://github.com/mgwinthrop/interview-studio/issues/101
- last_triaged: 2026-11-16
- repro: confirmed (Nav declares demo?: boolean; 7 files import Nav, none passes demo)
- files_expected: apps/frontend/app/components/Nav.tsx
- load_bearing: false
- gate_level: full
- done_when: Nav no longer declares demo or imports DemoBadge; DemoBadge stays for the session header; pages render unchanged; gates.sh full GREEN (compile-time proof by owner exception)
- confidence: high
- notes: Charter NEEDS_SPEC: changes the props of an exported component. Charter gap: unused-code removal has no AUTOMATABLE entry and cannot meet DONE's failing-test rule; the proposed proof is compile-time (tsc and build fail if a caller still passes demo), which needs owner acceptance.

## FQ-105: Correct the stale DemoBadge doc comment about the nav bar
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/105
- last_triaged: 2026-11-16
- repro: confirmed (DemoBadge.tsx:14 mentions "the nav bar adds a right margin"; since #104 the only caller passes no style)
- files_expected: apps/frontend/app/components/DemoBadge.tsx
- load_bearing: false
- gate_level: full
- done_when: The DemoBadge doc comment no longer mentions the nav bar and describes current use; git diff shows only comment lines in that one file; grep for "nav bar" in the file finds nothing; gates.sh full GREEN
- confidence: high
- notes: Charter AUTOMATABLE: documentation and comment corrections. Proof is the textual check, not a failing test (charter gap, same as FQ-101). Out of scope: the now-unused style prop (exported props change, needs a spec).

---

Slices added by spec run `2026-11-17T220107Z-spec-108` (FQ-108 gate 4, owner-approved). Each issue's `factory-handoff:v1` comment carries the full `done_when` and `files_expected`; plan in `docs/factory/specs/FQ-108/04-slices.md`.

## FQ-121: FQ-108 S0 - Speech test seam, separate e2e build output, seam guard in CI
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/121
- last_triaged: 2026-11-17
- blocked_on: interactive session with the owner
- load_bearing: true
- gate_level: deep
- done_when: see the issue's factory-handoff:v1 comment (spec §s0)
- confidence: medium

## FQ-122: FQ-108 S1 - Tracer: protocol proxy, silent MP3, probes, reply-audio e2e
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/122
- last_triaged: 2026-11-17
- blocked_on: #121
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s1)
- confidence: medium

## FQ-123: FQ-108 S2 - Unit tests for AudioQueue
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/123
- last_triaged: 2026-11-17
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s2)
- confidence: high

## FQ-124: FQ-108 S3 - Unit tests for useWebSocket message handling
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/124
- last_triaged: 2026-11-17
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s3)
- confidence: high

## FQ-125: FQ-108 S4 - Interrupt e2e
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/125
- last_triaged: 2026-11-17
- blocked_on: #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s4)
- confidence: medium

## FQ-126: FQ-108 S5 - Connection-lost and server-event e2e
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/126
- last_triaged: 2026-11-17
- blocked_on: #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s5)
- confidence: medium

## FQ-127: FQ-108 S6 - Design and Try it mode e2e
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/127
- last_triaged: 2026-11-17
- blocked_on: #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s6)
- confidence: medium

## FQ-128: FQ-108 S7 - Footer Pause during end-dialog settling e2e
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/128
- last_triaged: 2026-11-17
- blocked_on: #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s7)
- confidence: medium

## FQ-129: FQ-108 S8 - Realism smoke with a synthetic spoken phrase
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/129
- last_triaged: 2026-11-17
- blocked_on: #121
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s8)
- confidence: medium-low

## FQ-130: FQ-108 S9 - Region recorder and first three golden traces
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/130
- last_triaged: 2026-11-17
- blocked_on: #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s9)
- confidence: medium

## FQ-131: FQ-108 S10 - Golden traces for interrupt and connection-lost-start-over
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/131
- last_triaged: 2026-11-17
- blocked_on: #125, #126, #130
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s10)
- confidence: medium

## FQ-132: FQ-108 S11 - Session history core with the no-words privacy test
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/132
- last_triaged: 2026-11-17
- blocked_on: interactive session with the owner
- load_bearing: true
- gate_level: deep
- done_when: see the issue's factory-handoff:v1 comment (spec §s11)
- confidence: high

## FQ-133: FQ-108 S12 - Wire the session history and debug panel
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/133
- last_triaged: 2026-11-17
- blocked_on: #132, #122
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s12)
- confidence: medium

## FQ-134: FQ-108 S13 - Remount the session on Start over (D3, D4, D7 reset)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/134
- last_triaged: 2026-11-17
- blocked_on: #126, #131, then an interactive session
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §s13)
- confidence: medium

---

Slices added by spec run `2026-11-19T213000Z-spec-50` (FQ-50, owner-approved at all four gates). Each issue's `factory-handoff:v1` comment carries the full `done_when` and `files_expected`; plan in `docs/factory/specs/FQ-50/04-slices.md`. All `kind:user-facing`.

## FQ-151: FQ-50 S0 - The conversation on the Transcript tab (tracer)
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/151
- last_triaged: 2026-11-19
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S0)
- confidence: medium

## FQ-152: FQ-50 S1 - Answer cards show their question and open the answer
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/152
- last_triaged: 2026-11-19
- blocked_on: #151
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S1)
- confidence: medium

## FQ-153: FQ-50 S2 - Strength quotes link to their answer
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/153
- last_triaged: 2026-11-19
- blocked_on: #152
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S2)
- confidence: high

---

Slices added by spec run `2026-11-27T083620Z-spec-52` (FQ-52, owner-approved at all four gates). Each issue's `factory-handoff:v1` comment carries the full `done_when` and `files_expected`; plan in `docs/factory/specs/FQ-52/04-slices.md`. S0-S2 are `kind:enabling` (nothing links to `/progress` until S3); S3 is `kind:user-facing`.

## FQ-180: FQ-52 S0 - Delivery trend route and /progress page skeleton, unlinked (tracer)
- disposition: done (merged in PR #185)
- source: https://github.com/mgwinthrop/interview-studio/issues/180
- last_triaged: 2026-11-27
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S0)
- confidence: high

## FQ-187: FQ-52 S1a - Delivery trend calculations (median, filler rate, session point)
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/187
- last_triaged: 2026-11-28
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S1a)
- confidence: high
- notes: Added by the owner's S1 split on 2026-11-28. Pure functions, no database access.

## FQ-181: FQ-52 S1b - Delivery trend numbers from stored reports (load-bearing)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/181
- last_triaged: 2026-11-28
- blocked_on: #187
- load_bearing: true
- gate_level: deep
- done_when: see the issue's factory-handoff:v1 comment (spec §S1b)
- confidence: medium
- notes: Interactive only, with a human read of the diff (charter §2).

## FQ-190: FQ-52 S2a - Card, filter and sparkline logic, and shared delivery formatters
- disposition: ready-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/190
- last_triaged: 2026-12-04
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S2a)
- confidence: high
- notes: Added by the owner's S2 split on 2026-12-04. Pure frontend logic; depends only on S0.

## FQ-182: FQ-52 S2b - Delivery cards, lines and interviewer filter on /progress
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/182
- last_triaged: 2026-12-04
- blocked_on: #181, #190
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S2b)
- confidence: medium

## FQ-183: FQ-52 S3 - Dashboard line linking to /progress (release)
- disposition: wait-to-implement
- source: https://github.com/mgwinthrop/interview-studio/issues/183
- last_triaged: 2026-11-27
- blocked_on: #182
- load_bearing: false
- gate_level: full
- done_when: see the issue's factory-handoff:v1 comment (spec §S3)
- confidence: medium-high
