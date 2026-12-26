import { expect, test, type Page } from "@playwright/test";
import { installProbes, proxySession, speech, type Probes, type ProxyControl } from "./support/session";

// FQ-108 S13 (#134): Start over remounts the session view, so nothing from the dead session
// carries over (D3, D4, the reset half of D7). After Connection lost while paused, while
// thinking, or with the end dialog open, Start over gives a clean session: not paused, not
// thinking, and End Session works. The microphone starts again as a first start: "Getting
// ready…", then ready, with exactly one live track. The design failure's "Try again" takes the
// same path.
//
// An init script can hold the next microphone opens (window.__holdMic = true, then
// window.__releaseMic()), so "Getting ready…" is seen on every run, not only when the open is slow.
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

type MicWindow = Window & { __holdMic: boolean; __releaseMic: () => void; __heldMic: (() => void)[] };

const panel = (page: Page) => page.locator(".interviewer-panel");
const status = (page: Page) => panel(page).locator(".interviewer-status");
const lost = (page: Page) => page.getByRole("heading", { name: "Connection lost" });
const endButton = (page: Page) => page.getByRole("button", { name: "End Session", exact: true });
const endDialog = (page: Page) => page.getByRole("dialog", { name: "End this interview?" });
const pausedDialog = (page: Page) => page.getByRole("dialog", { name: "Session paused" });
const sessionStarts = (proxy: ProxyControl) => proxy.clientFrames().filter((f) => f === "session_start").length;

async function setup(page: Page): Promise<{ proxy: ProxyControl; probes: Probes }> {
  const proxy = await proxySession(page);
  const probes = await installProbes(page);
  await page.addInitScript(() => {
    const w = window as unknown as MicWindow;
    w.__holdMic = false;
    w.__heldMic = [];
    w.__releaseMic = () => {
      w.__holdMic = false;
      w.__heldMic.splice(0).forEach((go) => go());
    };
    const md = navigator.mediaDevices;
    const original = md.getUserMedia.bind(md);
    md.getUserMedia = async (c?: MediaStreamConstraints) => {
      if (w.__holdMic) await new Promise<void>((go) => w.__heldMic.push(go));
      return original(c);
    };
  });
  return { proxy, probes };
}

async function openSession(page: Page, url = "/session?interviewerId=tell-a-story&demo=true"): Promise<void> {
  await page.goto("/mic-check");
  await page.evaluate(() => sessionStorage.setItem("mic_gesture_granted", "1"));
  await page.goto(url);
  await expect(panel(page)).toHaveAttribute("data-hearing", "ready", { timeout: 20_000 });
}

const holdMic = (page: Page) => page.evaluate(() => { (window as unknown as MicWindow).__holdMic = true; });
const releaseMic = (page: Page) => page.evaluate(() => (window as unknown as MicWindow).__releaseMic());

/** Loses the connection, presses the given restart button, and checks the clean restart. */
async function loseAndStartOver(page: Page, proxy: ProxyControl, probes: Probes, button = "Start over"): Promise<void> {
  proxy.inject({ close: 1001 });
  await expect(lost(page)).toBeVisible({ timeout: 10_000 });
  await restartWith(page, proxy, probes, button);
}

async function restartWith(page: Page, proxy: ProxyControl, probes: Probes, button: string): Promise<void> {
  const before = sessionStarts(proxy);
  await holdMic(page);
  await page.getByRole("button", { name: button }).click();
  await expect.poll(() => sessionStarts(proxy), { timeout: 10_000 }).toBe(before + 1);

  // A first start, not a reopen after a pause: "Getting ready…", then ready.
  await expect(panel(page)).toHaveAttribute("data-hearing", "starting", { timeout: 10_000 });
  await expect(status(page)).toHaveText("Getting ready…");
  await releaseMic(page);
  await expect(panel(page)).toHaveAttribute("data-hearing", "ready", { timeout: 10_000 });
  await expect.poll(() => probes.liveTracks(), { timeout: 5_000 }).toBe(1);
}

/** Not paused, not thinking, and End Session opens the end dialog. */
async function expectCleanAndEndWorks(page: Page): Promise<void> {
  await expect(pausedDialog(page)).toHaveCount(0);
  await expect(status(page)).not.toHaveText("Paused");
  await expect(status(page)).not.toHaveText("Thinking");
  await expect(status(page)).toHaveText(/Listening|Speaking/, { timeout: 20_000 });
  await endButton(page).click();
  await expect(endDialog(page)).toBeVisible();
  await page.getByRole("button", { name: "End and see report" }).click();
  await expect(page).toHaveURL(/\/report\/[0-9a-f-]{8,}$/, { timeout: 10_000 });
}

test("after Connection lost while paused, Start over gives a clean session", async ({ page }) => {
  const { proxy, probes } = await setup(page);
  await openSession(page);
  await page.getByRole("button", { name: "Pause session" }).click();
  await expect(pausedDialog(page)).toBeVisible();

  await loseAndStartOver(page, proxy, probes);
  await expectCleanAndEndWorks(page);
});

test("after Connection lost while thinking, Start over gives a clean session", async ({ page }) => {
  const { proxy, probes } = await setup(page);
  await openSession(page);
  await expect(status(page)).toHaveText("Listening", { timeout: 20_000 });
  // The reply to this answer is held at tts_start, so the panel stays Thinking at the loss.
  proxy.hold("tts_start");
  await speech.start(page);
  await speech.end(page);
  await expect(status(page)).toHaveText("Thinking", { timeout: 10_000 });

  // Lost while still Thinking: the held frames belong to the dead socket and are never released.
  await loseAndStartOver(page, proxy, probes);
  await expectCleanAndEndWorks(page);
});

test("after Connection lost with the end dialog open, Start over gives a clean session and End works", async ({ page }) => {
  const { proxy, probes } = await setup(page);
  await openSession(page);
  await expect(status(page)).toHaveText("Listening", { timeout: 20_000 });
  await endButton(page).click();
  await expect(endDialog(page)).toBeVisible();

  await loseAndStartOver(page, proxy, probes);
  await expect(endDialog(page)).toBeHidden();
  await expectCleanAndEndWorks(page);
});

test("design mode: Try again after a failed draft takes the same path", async ({ page }) => {
  const { proxy, probes } = await setup(page);
  await openSession(page, "/session?mode=design&demo=true");
  await expect(page.getByRole("button", { name: "Finish and create draft" })).toBeEnabled({ timeout: 20_000 });

  // Unsent typed text: page state the old in-place retry kept, and a fresh mount drops.
  await page.getByRole("button", { name: "Type message instead of speaking" }).click();
  await page.getByLabel("Type your message").fill("unsent words");

  proxy.inject({ type: "session_failed" });
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible({ timeout: 10_000 });
  await restartWith(page, proxy, probes, "Try again");
  await expect(page.getByRole("button", { name: "Finish and create draft" })).toBeEnabled({ timeout: 20_000 });
  await expect(page.getByLabel("Type your message")).toHaveCount(0);
});

test("design mode: Start over after Connection lost takes the same path", async ({ page }) => {
  const { proxy, probes } = await setup(page);
  await openSession(page, "/session?mode=design&demo=true");
  await expect(page.getByRole("button", { name: "Finish and create draft" })).toBeEnabled({ timeout: 20_000 });

  await loseAndStartOver(page, proxy, probes);
  await expect(page.getByRole("button", { name: "Finish and create draft" })).toBeEnabled({ timeout: 20_000 });
});
