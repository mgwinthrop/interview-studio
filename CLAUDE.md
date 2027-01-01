# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Interview Studio: a voice-conversation tool where an AI interviewer asks questions and then produces a transcript and a written reflection. Two independent npm projects (no workspace root install): `apps/backend` (Node/Express/WebSocket/Prisma+SQLite) and `apps/frontend` (Next.js 16 App Router). Single-user prototype: local mode (no `AUTH_TOKEN`) accepts loopback peers only, with `Host` and `Origin` checks; setting `AUTH_TOKEN` enables an optional shared-token mode. Read `AGENTS.md` for the binding repo rules (never commit credentials, transcripts, databases or deployment identifiers; keep changes inside this repo).

## Commands

Requires Node 22.12+. Install per app: `npm --prefix apps/backend ci` and `npm --prefix apps/frontend ci`. Copy `apps/backend/.env.example` to `.env` and `apps/frontend/.env.example` to `.env.local`.

Backend (`apps/backend`):
- `npx prisma generate` — required once after install, and after schema changes
- Upgrading an existing database (migrations run at startup, `prisma generate` does not): see "Updating an existing install" in `docs/getting-started.md`
- `npm run dev` — tsx watch on `127.0.0.1:3001`. With the default `PROFILE=cloud` it needs `ANTHROPIC_API_KEY` and `ELEVENLABS_API_KEY`; `PROFILE=mock npm run dev` runs a full conversation (greeting, replies, interrupt, report) with no keys
- `npm test` — vitest unit tests plus the keyless end-to-end conversation test (`src/__tests__/conversation.test.ts`, mock providers, temp SQLite DB; no keys or running server) (also `npm test` at repo root); single file: `npx vitest run src/__tests__/orchestrator.test.ts`; single test: `npx vitest run -t "name"`
- `npm run test:integration` — opt-in run of a real session against real providers over WebSocket with an LLM judge. Needs the backend already running with `PROFILE=cloud` and real API keys (also `ANTHROPIC_API_KEY` in the test's environment for the judge); sets `INTEGRATION_TEST=1`; `TEST_WS_URL` overrides the default `ws://localhost:3001`. Excluded from `npm test`.
- `npm run build` — `tsc`
- `npm run lint` — ESLint (recommended rules; rules with pre-existing violations warn, see `eslint.config.mjs`). Both apps' configs apply the test-quality rules in `.factory/eslint/test-quality.mjs` to test files

Frontend (`apps/frontend`): `npm run dev` (port 3000), `npm run lint`, `npm run build`, `npm test` (vitest unit tests for the pure logic under `app/`, in `tests/unit/`), `npm run test:e2e` (Playwright smoke tests in `e2e/` against the mock backend and a production build, with a fake microphone; needs `npx playwright install chromium` once and ports 3000 and 3001 free). Real microphone speech is not automated.

Server tests share one harness: see "Adding a server test" in `docs/contributing.md`.

Before publishing, run all of: `npm test`, frontend `npm test`, frontend lint, frontend build, `npm run test:e2e`, backend build.

Factory gates: `./.claude/scripts/gates.sh fast|full|deep` gives the deterministic verdict; run it as `npm run gates:fast|gates:full|gates:deep` from the root (see "Working with the shell hook"). The root `package.json` fans each gate out to both apps (`typecheck`, `lint`, `test` = backend then frontend unit tests, `build`, `e2e` = the Playwright suite, `audit`). `e2e` is required at `full` and `deep`; it needs the Chromium build the pinned `@playwright/test` expects and free ports 3000 and 3001, and without them the verdict is MISCONFIGURED. CI also runs it on every pull request. The gates need `npx prisma generate` to have run, which downloads engines from `binaries.prisma.sh`.

`http://localhost:3000/avatar` previews every avatar state with no backend, keys or microphone. Use it to check UI states and reduced motion.

## Architecture

Pipeline: browser mic → AudioWorklet (PCM16, 16kHz mono) → Silero VAD (`@ricky0123/vad-web`, client-side, decides end of turn) → WebSocket binary frame (one whole utterance) → STT (one request per utterance, not streaming) → LLM → `sentenceChunker.ts` → TTS → binary MP3 frames back → `lib/audioQueue.ts` (Web Audio, serialised playback). `docs/how-it-works.md` has the latency budget and diagrams.

Backend:
- `index.ts` — thin entrypoint: `loadConfig` (`config.ts`; exits on a bad setting), `runMigrations` (`migrate.ts`; exits on failure), `createProviders`, `createApp`, `listen`.
- `app.ts` — `createApp` wires the Express app and the single WebSocket endpoint at the root path without listening (tests use it on port 0). The session and report routes (list, get, delete, regenerate) are in `reportRoutes.ts`, the WebSocket upgrade, `session_start` handling and connection lifecycle in `wsServer.ts` (frame parsing and limits in `wsMessages.ts`, `send` in `wsUtils.ts`), and shared HTTP helpers in `httpUtil.ts`. `auth.ts` runs on every HTTP request and on the upgrade (origin check, loopback-only local mode, optional `AUTH_TOKEN`) and yields the `ownerId` every query filters by. The server issues session IDs; binary frames (`isBinary`) are audio, everything else is typed JSON, and `session_start` must be the first frame and names an `interviewerId` or carries a `draft`.
- `providers/` — STT, LLM and TTS interfaces with cloud (ElevenLabs Scribe, Claude, ElevenLabs TTS with optional Cartesia fallback) and mock implementations; `PROFILE=mock` needs no keys.
- `sessionController.ts` — one controller per connection: turn queue, interrupt and abort flow, idle timeout, end and report; `sessionRegistry.ts` tracks live controllers. `orchestrator.ts` holds the pure turn helpers, including `advancePhase`. Phase transitions are driven by per-phase user-turn counts from the interviewer's own settings, never decided by the LLM.
- Interviewers (see `docs/interviewers.md`): `interviewer/schema.ts` defines the record, its caps and validation; `interviewer/presets/` holds the four preset interviewers (`tell-a-story`, `explain-an-idea`, `rehearse-an-interview`, `work-out-a-point-of-view`) as repo files, plus the hidden designer preset (`designer.ts`, `interviewer-designer`; not listed by `GET /api/interviewers`, synced with the others through `SYNCED_PRESETS`); `interviewer/prompt.ts` builds the system prompt (fixed voice-rules wrapper around the interviewer's text); `interviewerStore.ts` is the owner-scoped store over the `Interviewer` table (50 custom interviewers per owner, versioned updates, `syncPresets`); `interviewerRoutes.ts` serves `/api/interviewers`. `index.ts` syncs the presets into the database after migrations. A session stores a full snapshot of its interviewer (`Session.interviewerJson`), so editing or deleting an interviewer never changes a past or running session or its report; sessions from before interviewers have no snapshot and show as "Earlier interview".
- `persistence.ts` + `prisma/schema.prisma` write to SQLite as turns complete, on phase changes and when the session ends (`complete`, `failed` or `abandoned`). `reportGenerator.ts` builds the post-session report.
- Delivery metrics: `delivery/metrics.ts` computes per-turn numbers (pace, pauses, filler count, answer length, response gap) from the STT word timings in code, and `summarizeDelivery` rolls them up. `sessionController.ts` stores them as numbers only in `ConversationTurn.metricsJson` for audio turns (text input has none). The client measures the response gap and sends it as `turn_timing` just before the audio frame (`noteResponseGap`).
- Report v2: `reportGenerator.ts` makes one structured LLM call (`REPORT_MAX_TOKENS` 3072, a deliberate exception to the 300-token conversational limit) and returns `ReportV2` (`format: 2`: Content, Delivery, Next steps). The interviewer's `contentFeedback` and `deliveryFeedback` switches choose which parts are asked for; the delivery numbers are put in by code, and the model only writes a plain-language `reading`, which `delivery/readingCheck.ts` drops (with a fixed log line) if it quotes a number outside the summary. `Report.reportJson` holds the `ReportV2` and the legacy report columns are still filled; a row without `reportJson` is served as `format: 1`. `REPORT_FILLER_COUNTS=1` (or `true`) shows filler counts in reports; they are stored either way (see `docs/reports.md`).
- Designer and ephemeral sessions (see "Creating your own" and "For contributors" in `docs/interviewers.md`): the hidden preset `interviewer-designer` (`interviewer/presets/designer.ts`) talks through an interviewer and, on `session_end`, `generateDraft` (`interviewer/designer.ts`) turns the conversation into a validated draft sent as a `draft` message; a `session_start` with an inline `draft` runs it as a trial ("Try it"). Both are controller kinds (`designer`, `trial`) wired in `wsServer.ts` to `EPHEMERAL_PERSIST` (`ephemeralPersist.ts`) and share the stored session's start path, caps and cleanup. `POST /api/interviewers/draft` makes a draft from one description over HTTP.
- Settings (see `docs/settings.md`): `GET/PUT /api/settings` and `POST /api/settings/reset` (`settingsRoutes.ts`) over the tables `AppSettings` and `ModelPrice`; `settingsService.ts` resolves and remembers default models, `modelCatalog.ts` fetches the live Claude and ElevenLabs lists, and a session takes a snapshot of the settings at start.
- Persona from calls (see `docs/calls-and-privacy.md`): `callsRoutes.ts` serves `POST /api/interviewers/calls/speakers`, `/redact` (local, no LLM, work with the switch off) and `/draft` (needs `CLOUD_SEND_TRANSCRIPTS` or the mock profile, and `confirmed: true`; never saves); `GET /api/features` reports the switch. Interviewers have an optional `behaviours` field (up to 1500 chars). `usage.ts` writes numbers-only rows to `LlmUsage` (served by `usageRoutes.ts` at `/api/usage/summary`, `/api/usage/trend`, `/api/usage/totals` (the same UTC calendar days as the trend, totals only, for the Dashboard line) and `/api/usage/session/:id`; purged by `RETENTION_DAYS` and on session delete; prices are entered on the Settings page and stored in `ModelPrice`).
- Regenerate: `POST /api/session/:sessionId/report/regenerate` rewrites the report of a `failed` session synchronously (same deadline as session end) and moves it to `complete` through `completeFailedSession` in `persistence.ts`.
- Data lifecycle: `DELETE /api/session/:sessionId` (owner-scoped; 204, 404 for unknown or foreign, 409 while the session is live) removes a session with its turns and report; the dashboard has a delete button. Set `RETENTION_DAYS` to have `retention.ts` purge ended sessions older than that once at startup (a failure is logged and does not block startup).

Frontend: `app/session/page.tsx` is the live conversation (its hooks and view; the loader and mode parsing are in `SessionLoader.tsx`, the mode-specific screens in `ModeParts.tsx`, styles in `styles.ts`), built on `hooks/useWebSocket.ts`, `hooks/useVAD.ts` and `lib/audioQueue.ts`. `app/components/InterviewerAvatar.tsx` is an inline SVG animated by CSS in `globals.css`. `app/lib/interviewers.ts` loads interviewers from the API (the frontend hard-codes no interviewer ids except the hidden designer's, `DESIGNER_ID`); the session page loads the interviewer before it opens the WebSocket. The session page also takes `mode=design` (a designer session; the `draft` goes to the editor) and `mode=try` (Try it on the stored draft, then back to the editor); neither shows a report (the designer's id implies `mode=design`). Talk it through and Try it open the session through `startVoiceSession` (`app/lib/voiceSession.ts`): straight there when the mic check has just passed, otherwise via `/mic-check?next=<path>`, which honours only same-site `/session?` paths. `app/interviewers/page.tsx` lists the interviewers and offers the three ways to create one (talk it through, describe it, blank form) plus duplicate and delete; `app/interviewers/edit/` is the editor (`?id=` to edit or view a preset read-only, `?from=design|draft` for a stored draft, nothing for a blank form) with Save, Try it, Duplicate and Delete. `app/lib/interviewerForm.ts` holds the form model, a copy of the backend's `INTERVIEWER_LIMITS`, and the `sessionStorage` draft hand-off (`interviewer_draft`, shape-checked on read; a corrupt value opens a blank form). Report and history pages are `app/report/[sessionId]` and `app/dashboard`. The usage page is `app/usage/` (page, `Controls`, `UsageTiles`, `UsageTables`) over `app/components/usage/` (`TrendChart`, `TrendTable`, pure geometry and wording in `chartLayout.ts`, shared table styles in `tableStyles.ts`) and `app/lib/usageChart.ts` (series, labels and chart data); the Dashboard's one-line summary is `app/components/UsageLine.tsx`. See `docs/usage.md`. The three-part report is rendered by `app/components/ReportView.tsx` (tabs and format choice) with its sections in `app/components/report/` (types and parser in `app/lib/report.ts`). Shared button styles and constants are in `app/lib/ui.ts`, and the report page has a regenerate button for failed reports.

## Contracts to keep stable

- The WebSocket protocol is specified in `docs/websocket-protocol.md`. Keep client, server and that doc in sync. Do not change the audio framing or message types unless the task says to.
- `turn_timing` (`{ type, responseGapMs }`, client to server) is optional, attaches only to the next audio frame, is never applied to text input, and is ignored unless it is a finite number from 0 to 600000. Its shape is in `docs/websocket-protocol.md`.
- Audio is never stored. Per turn only the delivery numbers are kept (no audio, no word list), and text-input turns have none.
- Delivery numbers shown in a report come from code, never from model output. The model's `reading` is interpretation only: numbers in a reading must come from the summary; otherwise the reading is omitted (`delivery/readingCheck.ts`; the report still completes, so `delivery.reading` is optional).
- Old reports keep loading: a report row without `reportJson` is `format: 1` and renders as before, and the legacy report columns stay filled.
- A session leaves `active` exactly once. The only other transition is `failed` to `complete`, done by `completeFailedSession` for regenerate.
- `session_start` carries `interviewerId` xor `draft` (both keys, neither key, or any other malformed start closes 1008). Designer and trial sessions are ephemeral and write no session, turn or report rows (no `persistSessionCreate`, only `EPHEMERAL_PERSIST`); the only things they write are numbers-only usage rows (owner id, no session id) and, the first time default models are remembered, the owner's settings row (model ids only). A draft is never saved except by the client through `POST`/`PUT /api/interviewers`.
- Interrupts must stop both audio playback (`audioQueue.flush()`, which bumps a generation counter to discard in-flight decodes) and the server's TTS and LLM streams (one abort signal per turn) and drop queued utterances. The client snaps to the interrupt state locally before any server round-trip.
- Avatar states must reflect real connection, pause, interrupt and audio-playback state, not timers, and must respect `prefers-reduced-motion`.
- `docs/how-it-works.md` lists the "Technology choices". The Claude models, the 300-token reply ceiling (the report call has its own budget of 3072), the speech models and the spoken-reply format are the built-in defaults of settings that are configurable on the Settings page (`docs/settings.md`). The microphone format (16kHz PCM16) and the 40-word voice rule remain fixed. Phase thresholds are not locked: they are per-interviewer settings. The presets default to 2/5/10 cumulative user turns (intro 2, share 3 more, deep dive 5 more), and demo mode ends each phase at its `minTurns`.

## Review checklist

Every review of a diff, by a person, `/code-review`, or the review workflow, checks these. Report a broken item as important, with the file and line.

1. **Data stays where it belongs.** Nothing stores audio or a word list. No log line, error message, usage row or analytics event contains transcript text, model output, keys or tokens (log text only behind `DEBUG_LOG_TEXT`). No new code sends session or call content to a new destination.
2. **Numbers come from code.** Delivery numbers in a report are computed, never model-written; a model `reading` that quotes a number outside the summary is dropped.
3. **The prompt keeps its shape.** `VOICE_REMINDER` stays the last text of the system prompt; stored interviewer text (`persona`, `style`, `behaviours`) cannot change phase, tools or session control.
4. **Session rules hold.** A session leaves `active` exactly once (plus `failed` to `complete` on regenerate); designer and trial sessions write no session, turn or report rows; `session_start` stays `interviewerId` xor `draft`.
5. **Interrupts stop everything.** Playback flush, one abort signal for the turn's LLM and TTS streams, queued utterances dropped.
6. **Contracts move together.** A change to WebSocket messages updates the server, the client and `docs/websocket-protocol.md` together; old `format: 1` reports still load.
7. **Owner scoping.** Every new query filters by `ownerId`; another owner's id returns 404, not 403.
8. **Tests can fail.** A new or changed behavior has a test that fails without the change. Existing tests are not weakened to pass.
9. **Protected paths.** Changes to `.claude/`, `.factory/`, `.agents/`, `.codex/`, `.github/`, `AGENTS.md`, `CLAUDE.md`, the charter or the root `package.json` are owner-requested in the pull request and called out in its body.
10. **Nothing private is committed.** No credentials, `.env` files, databases, transcripts or deployment identifiers.

---

# Factory rules

This repository runs a software factory. Read `docs/factory/CONTRACT.md`, then
`docs/factory/CHARTER.md`, before acting. The contract is shared with Codex through
`AGENTS.md`; it is the source of truth for queue semantics and non-negotiable rules.
For first-time setup and the local dry run, follow `docs/factory/README.md`.

## Read first

The live queue is GitHub issue labels plus `factory-handoff:v1` comments.
`QUEUE.md` on the `factory-log` branch is a snapshot for humans and audit, so a snapshot
must never be used as the handoff between routines.

## Non-negotiable

1. **Never merge.** GitHub branch protection is the enforcement boundary; the local hook is
   a second layer.
2. **Never edit factory policy** unless the human explicitly asks in this session. Protected
   paths are listed in the contract.
3. **Never modify an existing test in an unattended run.** An interactive change needs
   explicit human approval and a human read.
4. **Gates fail closed.** Quote the `FACTORY_GATES:` line verbatim. `RED`,
   `MISCONFIGURED`, and required skips all block progress.
5. **Verification uses a fresh context.** Delegate to `factory-verifier`.
6. **Claim one live issue per run.** Win the deterministic remote-branch claim described in
   the contract, then replace `factory:ready-to-implement` with `factory:in-progress`.

## Working with the shell hook

`.claude/hooks/block-merge.sh` (wired for Claude and Codex) checks the whole text of every
shell command, including quoted arguments and heredoc bodies. It blocks a command when that
text contains merge words (`gh pr merge`, `git merge `, `git push --force`,
`mergePullRequest`), or names a protected path (`docs/factory/CHARTER.md`,
`.factory/gates.conf`, `.claude/`, `.agents/`, `.codex/`) anywhere alongside `sed`, `tee`,
`rm`, `mv`, `cp`, `truncate` or a `>` redirect. When the match is only in text, avoid it
with these habits. Never reword a command to slip past the check.

- Read files with your file-read tool, not `sed -n`, `cat` or `awk`.
- Write PR bodies, issue bodies and commit messages to a file outside the repo (the
  session scratchpad or `$TMPDIR`) with your file-write tool. Then pass the file:
  `gh pr create --body-file <file>`, `gh pr edit <n> --body-file <file>`,
  `git commit -F <file>`.
- Don't redirect `git show <rev>:<protected path>` to a file. Read its output directly,
  or pipe it to the next command.
- Give commands that name a protected path (`git add`, `git diff`, `git show`) their own
  shell call. Don't chain them with `sed`, `tee`, `rm`, `mv`, `cp` or a redirect.
- Run the gates as `npm run gates:fast`, `npm run gates:full` or `npm run gates:deep` from
  the repository root. They call `./.claude/scripts/gates.sh <level>` without naming
  `.claude/` in the command, so holding a port open (`>/dev/null`, `&`, `kill`) or
  capturing output no longer trips the hook. Calling `gates.sh` directly still works, but
  then never redirect it to a file or through `tee`.
  - For a long `full` or `deep` run, use your shell tool's background mode and read its
    captured output, which ends with the `FACTORY_GATES:` line.
  - Don't add a log option to `gates.sh`. It is deny-listed for editing in
    `.claude/settings.json`.
- List protected directories with your file-search tool, not `ls` with a redirect.
- Never apply the `owner-approved:protected-paths` label. The "Protected paths" CI check
  fails an agent pull request that changes a factory-policy file until the owner adds it at
  review (#90).
- Never apply the `owner-approved:existing-tests` label. The `existing-tests` check fails an
  agent pull request that changes, deletes or renames an existing test file until the owner
  adds it at review (CONTRACT.md rule 3).

Shell-parsing exceptions in the hook were tried and rejected on 2026-11-17: two
independent verifications found commands the old hook blocked that got through. Keep the
hook a plain substring check.

## Stopping conditions

Stop and hand back to a human when any of these is true:

- gates went red twice on the same item
- the work turns out to touch a `LOAD_BEARING` path the owner has not approved for this run
- the diff would exceed the charter's line limit
- the item is still ambiguous after one clarification attempt
- the review queue is already at the charter's limit

The last one is the important one and the easiest to ignore. The constraint on this factory
is not how many agents can run in parallel. It is how many decisions are pending a human's
judgment at once. When that queue is full, producing more is not progress.

## State lives in files, not conversations

Write one immutable record under `runs/` on the `factory-log` branch, pushed directly with
no pull request, as `docs/factory/LOG.md` describes. Never open a pull request only for a
record or a snapshot. Update GitHub labels for operational state. Sessions end and
transcripts are not the queue.

## Writing for the next reader

Commit messages and PR bodies are written for someone who was not in this session and
cannot ask you what you were thinking. On a `client-production` repo, assume that reader is
not the author and the time is six months from now.
