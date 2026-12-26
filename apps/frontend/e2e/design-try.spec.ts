import { expect, test, type Page } from "@playwright/test";
import { installProbes } from "./support/session";

// FQ-108 S6 (#127), design T7: the two modes that never store a session.
// - mode=design: "Finish and create draft" shows "Making your draft…" until the draft arrives,
//   then the editor opens with the mock profile's draft.
// - mode=try: a draft the server refuses (close 1008 "invalid draft") shows the rejected
//   overlay, and "Finish trial" goes back to the editor with the draft still there.
// The mock backend makes the draft (MOCK_DRAFT in apps/backend/src/providers/index.ts) and does
// the 1008 refusal itself; nothing is injected. A small proxy in this file only holds the
// designer's `draft` frame, so the making-draft overlay can be seen before it is replaced.
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

const MOCK_DRAFT_NAME = "Mock interviewer"; // MOCK_DRAFT.name on the mock profile
const EDITOR_FROM_DESIGN = /\/interviewers\/edit\?from=design$/;
const EDITOR_FROM_DRAFT = /\/interviewers\/edit\?from=draft$/;

/** A draft that passes the client's shape check. `contentFeedback: false` as well makes the
 *  server refuse it (both feedback switches off). */
function trialDraft(overrides: Record<string, unknown> = {}) {
  return {
    name: "Okapi trial",
    purpose: "A trial draft for the e2e test.",
    persona: "You are a calm practice interviewer.",
    style: "Ask one short question at a time.",
    opening: "Greet the person and ask the first question.",
    closing: "Thank the person.",
    phases: [
      { name: "Start", instruction: "Ask an easy question.", minTurns: 1, maxTurns: 3 },
      { name: "Middle", instruction: "Ask a follow-up.", minTurns: 1, maxTurns: 3 },
      { name: "End", instruction: "Ask what they take away." },
    ],
    focus: ["Clarity"],
    contentFeedback: true,
    deliveryFeedback: false,
    ...overrides,
  };
}

/** Holds the server's `draft` frame, everything after it on that socket and the server's close
 *  (session_complete is followed by a close) until release(). */
async function holdDraft(page: Page): Promise<{ held: () => boolean; release: () => void }> {
  const queue: (() => void)[] = [];
  let holding = false;
  await page.routeWebSocket(/localhost:3001/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => server.send(m));
    ws.onClose((code, reason) => { void server.close({ code, reason }); });
    server.onMessage((m) => {
      // The server's text frames are always JSON (docs/websocket-protocol.md); a parse error
      // should fail the test, not be swallowed.
      if (!holding && typeof m === "string") holding = (JSON.parse(m) as { type?: string }).type === "draft";
      if (holding) queue.push(() => ws.send(m));
      else ws.send(m);
    });
    server.onClose((code, reason) => {
      const close = () => { void ws.close({ code, reason }); };
      if (holding) queue.push(close);
      else close();
    });
  });
  return {
    held: () => queue.length > 0,
    release: () => {
      holding = false;
      for (const step of queue.splice(0)) step();
    },
  };
}

async function grantMic(page: Page): Promise<void> {
  await page.goto("/mic-check");
  await page.evaluate(() => sessionStorage.setItem("mic_gesture_granted", "1"));
}

async function storeTrialDraft(page: Page, input: Record<string, unknown>): Promise<void> {
  await page.evaluate(
    (value) => sessionStorage.setItem("interviewer_draft", JSON.stringify({ input: value, returnTo: "/interviewers/edit?from=draft" })),
    input,
  );
}

test("design mode: finishing shows Making your draft, then the editor opens with the draft", async ({ page }) => {
  const probes = await installProbes(page);
  const draft = await holdDraft(page);
  await grantMic(page);
  await page.goto("/session?mode=design&demo=true");

  const finish = page.getByRole("button", { name: "Finish and create draft" });
  await expect(finish).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator(".interviewer-panel")).toHaveAttribute("data-hearing", "ready", { timeout: 20_000 });
  // The designer needs at least one user turn of 20 characters or more to make a draft.
  await page.getByRole("button", { name: "Type message instead of speaking" }).click();
  const typed = "I want to practise explaining my research to a funder.";
  await page.getByLabel("Type your message").fill(typed);
  await page.getByLabel("Type your message").press("Enter");
  // The mock greeting is the same text as every mock reply, so wait for the typed turn and the
  // second reply: the server has then finished the user turn the designer needs.
  await expect(page.getByText(typed)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("This is a mock reply.")).toHaveCount(2, { timeout: 10_000 });
  await finish.click();

  await expect(page.getByRole("heading", { name: "Making your draft…" })).toBeVisible();
  await expect.poll(() => draft.held(), { timeout: 10_000 }).toBe(true);
  await expect(page).toHaveURL(/\/session\?/); // still waiting: the draft is held
  await expect.poll(() => probes.liveTracks(), { timeout: 5_000 }).toBe(0);

  draft.release();
  await expect(page).toHaveURL(EDITOR_FROM_DESIGN, { timeout: 10_000 });
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(MOCK_DRAFT_NAME, { timeout: 10_000 });
});

test("try mode: a draft the server refuses with 1008 shows the rejected overlay", async ({ page }) => {
  const probes = await installProbes(page);
  await grantMic(page);
  await storeTrialDraft(page, trialDraft({ contentFeedback: false, deliveryFeedback: false }));
  await page.goto("/session?mode=try&demo=true");

  await expect(page.getByRole("heading", { name: "This draft isn't ready to try yet" })).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => probes.liveTracks(), { timeout: 5_000 }).toBe(0);

  await page.getByRole("button", { name: "Back to the draft" }).click();
  await expect(page).toHaveURL(EDITOR_FROM_DRAFT, { timeout: 10_000 });
});

test("try mode: Finish trial returns to the editor with the draft still there", async ({ page }) => {
  const probes = await installProbes(page);
  await grantMic(page);
  await storeTrialDraft(page, trialDraft());
  await page.goto("/session?mode=try&demo=true");

  await expect(page.locator(".interviewer-panel")).toHaveAttribute("data-hearing", "ready", { timeout: 20_000 });
  await expect(page.getByText("Trying a draft — nothing from this conversation is saved")).toBeVisible();
  await page.getByRole("button", { name: "Finish trial" }).click();

  await expect(page).toHaveURL(EDITOR_FROM_DRAFT, { timeout: 10_000 });
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Okapi trial", { timeout: 10_000 });
  await expect.poll(() => probes.liveTracks(), { timeout: 5_000 }).toBe(0);
});
