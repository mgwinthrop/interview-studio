import { expect, test, type Page } from "@playwright/test";

// FQ-86 (#86): Pause → Resume with the microphone reopen still pending → Pause again. The
// deliberate pause must not show "We can't hear your microphone" after 10 s, and the next Resume
// must get a fresh 10 s before that message appears.
//
// The init script is the one in resume.spec.ts: window.__mic = "ok" | "hang" decides what the
// next microphone opens do. The autoplay flag lets voice detection start without a click.
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

const RESUME_MESSAGE = "We can't hear your microphone.";
const LOCAL = new Set(["localhost:3000", "localhost:3001", "127.0.0.1:3000", "127.0.0.1:3001"]);

test.beforeEach(async ({ page }) => {
  await page.context().route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.protocol.startsWith("http") && !LOCAL.has(url.host) ? route.abort("blockedbyclient") : route.fallback();
  });
  await page.addInitScript(() => {
    const w = window as unknown as { __mic: string };
    w.__mic = "ok";
    const md = navigator.mediaDevices;
    const original = md.getUserMedia.bind(md);
    md.getUserMedia = async (c?: MediaStreamConstraints) => {
      if (w.__mic === "hang") await new Promise<void>(() => {});
      return original(c);
    };
  });
});

const panel = (page: Page) => page.locator(".interviewer-panel");
const status = (page: Page) => panel(page).locator(".interviewer-status");
const setMic = (page: Page, mode: "ok" | "hang") => page.evaluate((m) => { (window as unknown as { __mic: string }).__mic = m; }, mode);
const pause = (page: Page) => page.getByRole("button", { name: "Pause session" }).click();
const resume = (page: Page) => page.getByRole("button", { name: "Resume session" }).first().click();

test("a Pause during a pending reopen shows no warning, and the next Resume gets a fresh deadline", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/mic-check");
  await page.evaluate(() => sessionStorage.setItem("mic_gesture_granted", "1"));
  await page.goto("/session?interviewerId=tell-a-story&demo=true");
  await expect(panel(page)).toHaveAttribute("data-hearing", "ready", { timeout: 20_000 });

  await pause(page);
  await setMic(page, "hang");
  await resume(page);
  await expect(status(page)).toHaveText("Getting ready…");
  await pause(page);

  // Paused on purpose: hearing is put back, and no warning appears once 10 s have passed.
  await expect(panel(page)).toHaveAttribute("data-hearing", "ready");
  await page.waitForTimeout(11_000);
  await expect(page.getByText(RESUME_MESSAGE)).toHaveCount(0);

  // Resume while the reopen still hangs: the 10 s start again from this Resume.
  await resume(page);
  await expect(status(page)).toHaveText("Getting ready…");
  await page.waitForTimeout(5_000);
  await expect(page.getByText(RESUME_MESSAGE)).toHaveCount(0);
  await expect(page.getByText(RESUME_MESSAGE)).toBeVisible({ timeout: 8_000 });
});
