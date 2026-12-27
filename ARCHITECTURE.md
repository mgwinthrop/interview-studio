# Architecture

This file is a map of Interview Studio for someone about to change it. It describes the
parts that rarely change: what the system does, where each thing lives, and the rules that
hold across the code. It names files and symbols but does not link to them. Use your
editor's file or symbol search to find them by name.

It is kept short on purpose and is reviewed a couple of times a year, not on every change.
For how one part works, read that part's doc in `docs/` or the comments in the code.

## Bird's-eye view

A person talks to an AI interviewer in the browser. The interviewer asks questions,
listens, and replies out loud. When the session ends, the person gets a transcript and a
written report with feedback on what they said and how they said it.

One conversation turn goes like this:

1. The browser records the microphone and decides when the person has stopped speaking.
2. It sends that one finished utterance to the backend over a WebSocket.
3. The backend transcribes it (STT), asks a language model for a reply, and speaks the reply
   (TTS) sentence by sentence while the model is still writing.
4. The browser plays the audio back in order, and the person can talk over it to interrupt.

Interviewers are data, not code. Each one is a record with a persona, a style, phases with
turn counts, and feedback switches. Four presets ship with the repo. People make their own by
talking one through with a hidden "designer" interviewer, by describing it, or by filling in
a form.

The app is a single-user prototype. It runs locally, accepts loopback connections only, and
has an optional shared token. It is two independent npm projects with no workspace root:
`apps/backend` (Node, Express, WebSocket, Prisma) and `apps/frontend` (Next.js App Router).

## Codemap

### Backend (`apps/backend/src`)

- **Startup.** `index.ts` loads the config (`config.ts`), runs migrations (`migrate.ts`),
  creates the providers, syncs the preset interviewers into the database, and listens.
  `createApp` in `app.ts` wires everything without listening, which is how the tests run it.
- **Edge.** `auth.ts` runs on every HTTP request and on the WebSocket upgrade. It checks the
  origin and host, enforces loopback-only local mode or the token, and produces the `ownerId`
  that every query filters by.
- **The live conversation.** `wsServer.ts` accepts the socket and the first `session_start`
  frame. Frame parsing and limits are in `wsMessages.ts`. `sessionController.ts` owns one
  connection: turn queue, interrupts, idle timeout, end of session, report.
  `sessionRegistry.ts` tracks live controllers. `orchestrator.ts` holds the pure turn
  helpers, including `advancePhase`. `sentenceChunker.ts` cuts the model's stream into
  speakable sentences.
- **Providers.** `providers/` defines the STT, LLM and TTS interfaces (`types.ts`) with a
  cloud implementation (`cloud.ts`) and a mock (`mock.ts`). `PROFILE=mock` runs a full
  conversation with no keys.
- **Interviewers.** `interviewer/schema.ts` defines the record and its limits.
  `interviewer/presets/` holds the presets, including the hidden designer.
  `interviewer/prompt.ts` builds the system prompt. `interviewerStore.ts` is the
  owner-scoped store, and `interviewerRoutes.ts` serves it.
- **Reports and delivery.** `reportGenerator.ts` makes the post-session report.
  `delivery/` computes speaking metrics (pace, pauses, fillers, response gap) from the STT
  word timings and checks that the model's reading of them quotes only real numbers.
- **Storage.** `persistence.ts` writes sessions, turns and reports as they happen.
  `prisma/schema.prisma` is the schema. `ephemeralPersist.ts` is the write-nothing stand-in
  for designer and trial sessions. `retention.ts` purges old sessions.
- **Everything else over HTTP.** `reportRoutes.ts` (sessions and reports),
  `settingsRoutes.ts` with `settingsService.ts` and `modelCatalog.ts` (default models and
  prices), `callsRoutes.ts` with `redaction/` (turning call transcripts into an
  interviewer's behavior), and `usageRoutes.ts` with `usage.ts` (token and cost numbers).

### Frontend (`apps/frontend`)

- **Audio path.** `app/lib/audioWorklet.ts` and `pcmEncoder.ts` capture the microphone as
  16 kHz mono PCM16. `hooks/useVAD.ts` runs the Silero voice detector and decides end of
  turn. `app/hooks/useWebSocket.ts` owns the socket. `lib/audioQueue.ts` plays reply audio
  in order and can flush it at once.
- **Session page.** `app/session/page.tsx` is the live conversation (`SessionView`).
  `SessionLoader.tsx` loads the interviewer, reads the mode (normal, `design`, `try`), and
  remounts the view on Start over. `ModeParts.tsx` holds the screens specific to each mode.
  `session/history/` is the debug-only event history, and `testSeams.ts` is compiled in only
  for the Playwright build.
- **Interviewers.** `app/interviewers/` lists them and offers the three ways to create one.
  `interviewers/edit/` is the editor, and `interviewers/calls/` builds a persona from call
  transcripts. `app/lib/interviewerForm.ts` is the form model and the draft hand-off between
  pages.
- **Results.** `app/report/[sessionId]` and `app/components/ReportView.tsx` (with
  `components/report/`) render reports. `app/dashboard`, `app/progress` and `app/usage` show
  history, trends and spend.
- **Shared.** `app/lib/` holds the API clients and pure logic (`interviewers.ts`,
  `report.ts`, `sessionDisplay.ts`, `ui.ts`). `app/components/InterviewerAvatar.tsx` is the
  animated avatar, and `/avatar` previews its states with no backend.

### Tests and tooling

- Backend tests are in `apps/backend/src/__tests__`. `conversation.test.ts` runs a whole
  conversation over the mock providers.
- Frontend unit tests are in `apps/frontend/tests/unit`. The e2e tests are in
  `apps/frontend/e2e`: Playwright against a production build and the mock backend, with a
  fake microphone. Golden traces of visible states are in `e2e/golden/`.
- The software factory (`docs/factory/`, `.claude/`, `.factory/`) is the process that
  triages, implements and verifies changes. It is not part of the product.

## Invariants

Several of these are absences: things the code never does. Absences are hard to see by
reading code.

- **Audio is never stored.** Per turn only delivery numbers are kept, never audio and never
  the word list. Typed turns have no delivery numbers.
- **No transcript text, model output, keys or tokens in logs, errors or usage rows.** Logging
  text needs `DEBUG_LOG_TEXT`.
- **The model never decides the phase.** Phases advance on per-phase user-turn counts from
  the interviewer's own settings (`advancePhase`).
- **The model never writes a number that a report shows as fact.** Delivery numbers come from
  code. A model reading that quotes a number outside the summary is dropped.
- **The browser decides end of turn, the server never does.** STT gets one whole utterance
  per request, not a stream.
- **Stored interviewer text cannot change control.** `VOICE_REMINDER` is always the last text
  of the system prompt. Persona, style and behaviors cannot change phase, tools or session
  control.
- **A session leaves `active` exactly once.** The only other transition is `failed` to
  `complete`, when a report is regenerated (`completeFailedSession`).
- **Designer and trial sessions write no session, turn or report rows.** A draft is saved
  only when the person saves it through the interviewer API.
- **Every query is scoped by `ownerId`.** Another owner's id gets 404, not 403.
- **A session keeps a snapshot of its interviewer and settings.** Editing an interviewer never
  changes a past or running session or its report.
- **An interrupt stops everything at once.** Playback is flushed, one abort signal stops the
  turn's LLM and TTS streams, and queued utterances are dropped. The browser shows the
  interrupt before the server answers.
- **The frontend hard-codes no interviewer ids** except the designer's (`DESIGNER_ID`).
- **The avatar reflects real state**: connection, pause, interrupt and playback, never
  timers. It respects reduced motion.

## Boundaries

- **The WebSocket protocol** between browser and backend is specified in
  `docs/websocket-protocol.md`. Binary frames are audio and everything else is typed JSON.
  The first frame is `session_start`, with an `interviewerId` or a `draft`, never both. Client,
  server and the doc change together.
- **The HTTP API** under `/api/` serves everything outside a live session. Auth runs in
  `auth.ts` before any route.
- **Provider interfaces** (`providers/types.ts`) separate the conversation logic from the
  vendors. The controller knows nothing about which vendor is behind them, which is what
  makes the mock profile and the keyless tests possible.
- **Storage** sits behind `persistence.ts` and the stores (`interviewerStore.ts`,
  `settingsStore.ts`, `usage.ts`). Routes and the controller do not write tables directly.
- **The session view's state lives only in one mount.** Start over replaces the view, so
  nothing from the dead session carries over.

## Cross-cutting concerns

- **Privacy.** A live session's turns go to the speech and model providers, because that is
  the conversation. Pasted call transcripts are different. Speaker detection and redaction
  (`redaction/`) run locally, and the redacted text goes to the model only when
  `CLOUD_SEND_TRANSCRIPTS` is set (or in the mock profile) and the person confirms. See
  `docs/calls-and-privacy.md`.
- **Settings.** The Claude models, the 300-token reply ceiling, the speech models and the
  spoken-reply format are configurable defaults on the Settings page (`docs/settings.md`). The 16 kHz PCM16 microphone format and the 40-word voice rule are
  fixed.
- **Old data keeps working.** A report without `reportJson` loads as format 1. A session from
  before interviewers shows as "Earlier interview".
- **Testing without keys.** The mock profile, the Playwright test seams and the fake
  microphone mean every gate runs without API keys or real speech. Real microphone speech is
  not automated.
- **Where it is going.** `docs/adr/` holds accepted decisions that are not all implemented yet.
  Postgres replaces SQLite, live sessions move to leases, and tenants are added. Each ADR
  names its implementing issue. Until those land, this file describes the code as it is.
