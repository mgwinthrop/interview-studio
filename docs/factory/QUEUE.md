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
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/231
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: apps/backend/prisma/schema.prisma, engine packages (new)
- load_bearing: true
- gate_level: deep
- done_when: answer the question on the issue, then re-triage
- confidence: high
- notes: kind:user-facing. Product intent, which the charter reserves for the owner. Question: Which product, if any, should use studies first (knowledge capture at roll-off is the recommendation), is it a personal project or a firm accelerator, and has ownership of the engine been confirmed with Legal?

## FQ-232: Prerequisites before more than one user, or before interviewing other people
- disposition: needs-info
- source: https://github.com/mgwinthrop/interview-studio/issues/232
- last_triaged: 2026-12-09
- repro: not-attempted (feature request, nothing to reproduce)
- files_expected: epic; child issues decide files
- load_bearing: true
- gate_level: deep
- done_when: answer the question on the issue, then re-triage
- confidence: high
- notes: kind:user-facing. Product intent, which the charter reserves for the owner. Question: Will Interview Studio become multi-user, or interview people other than its user, and if so when? Until decided, identity, encryption at rest, consent and data-rights work stays parked.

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
