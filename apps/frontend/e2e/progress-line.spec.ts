import { expect, test, type Page } from "@playwright/test";
import { installProbes, proxySession, speech, type Probes } from "./support/session";

// FQ-52 S3 (#183): the Dashboard line that links to /progress. Tests 1 to 3 stub the backend.
// Test 4 completes one real mock session, so it asserts no exact count: the e2e backend is shared.

// As in debug-history.spec.ts, the autoplay flag lets audio and voice detection start without a
// click (test 4). use() with launchOptions must be top-level; the stubbed tests ignore it.
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

const LINK = "See your delivery over time →";

function point(id: string, day: number) {
  return {
    sessionId: id,
    startedAt: `2026-11-0${day}T09:00:00.000Z`,
    interviewerId: "tell-a-story",
    interviewerName: "Story listener",
    answersMeasured: 3,
    paceWpm: 130 + day,
    gapMs: 900,
    longestPauseSec: 1.5,
    answerWords: 50,
  };
}

const three = { showFillers: false, sessions: [point("s1", 1), point("s2", 2), point("s3", 3)] };
const two = { showFillers: false, sessions: [point("s1", 1), point("s2", 2)] };

const json = (body: unknown, status = 200) => ({ status, contentType: "application/json", body: JSON.stringify(body) });

const header = (page: Page) => page.locator("header");
const link = (page: Page) => header(page).getByRole("link", { name: LINK });

async function stubSessions(page: Page, sessions: unknown[] = []) {
  await page.route("**/api/sessions", (route) => route.fulfill(json({ sessions })));
}

test("the line shows the measured count and its link opens /progress with the cards", async ({ page }) => {
  await stubSessions(page);
  await page.route("**/api/delivery/trend", (route) => route.fulfill(json(three)));
  await page.goto("/dashboard");
  await expect(header(page).getByText("Delivery: 3 sessions measured ·")).toBeVisible({ timeout: 20_000 });
  await link(page).click();
  await expect(page).toHaveURL(/\/progress$/);
  await expect(page.getByTestId("progress-loaded")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("main").getByRole("heading", { level: 2 })).toHaveCount(4);
});

test("when the numbers cannot be loaded, only the link shows", async ({ page }) => {
  await stubSessions(page);
  let answered = false;
  await page.route("**/api/delivery/trend", (route) => {
    answered = true;
    return route.fulfill(json({ error: "internal" }, 500));
  });
  await page.goto("/dashboard");
  await expect(link(page)).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => answered).toBe(true);
  await expect(header(page).getByText("Delivery:")).toHaveCount(0);
  await expect(header(page).getByText(/sessions? measured/)).toHaveCount(0);
});

test("after a delete the line asks again and shows one session fewer", async ({ page }) => {
  const id = "e2e-progress-line-1";
  await stubSessions(page, [
    {
      id,
      interviewerId: "tell-a-story",
      interviewerName: "Story listener",
      startedAt: "2026-11-03T09:00:00Z",
      endedAt: "2026-11-03T09:10:00Z",
      turnCount: 3,
      hasReport: false,
    },
  ]);
  await page.route(`**/api/session/${id}/report`, (route) => route.fulfill(json({ status: "pending" }, 404)));
  let deleted = false;
  await page.route(`**/api/session/${id}`, (route) => {
    if (route.request().method() !== "DELETE") return route.fallback();
    deleted = true;
    return route.fulfill({ status: 204 });
  });
  let trendCalls = 0;
  await page.route("**/api/delivery/trend", (route) => {
    trendCalls += 1;
    return route.fulfill(json(deleted ? two : three));
  });
  page.on("dialog", (dialog) => void dialog.accept());

  await page.goto("/dashboard");
  await expect(header(page).getByText("Delivery: 3 sessions measured ·")).toBeVisible({ timeout: 20_000 });
  const callsBefore = trendCalls;
  await page.getByRole("button", { name: "Delete session" }).click();
  await expect(header(page).getByText("Delivery: 2 sessions measured ·")).toBeVisible({ timeout: 10_000 });
  expect(deleted).toBe(true);
  expect(trendCalls).toBe(callsBefore + 1);
});

test.describe("with the real mock backend", () => {
  async function playbackSettled(probes: Probes, n: number): Promise<void> {
    await expect.poll(() => probes.playbackStarts(), { timeout: 20_000 }).toBeGreaterThanOrEqual(n);
    await expect
      .poll(async () => (await probes.playbackEnds()) === (await probes.playbackStarts()), { timeout: 10_000 })
      .toBe(true);
  }

  test("after one spoken session the line counts it and its link opens /progress", async ({ page }) => {
    test.setTimeout(90_000);
    await proxySession(page);
    const probes = await installProbes(page);
    await page.goto("/mic-check");
    await page.evaluate(() => sessionStorage.setItem("mic_gesture_granted", "1"));
    await page.goto("/session?interviewerId=tell-a-story&demo=true");
    await expect(page.locator(".interviewer-panel")).toHaveAttribute("data-hearing", "ready", { timeout: 20_000 });
    await playbackSettled(probes, 1);

    // The mock transcribes any audio as "hello there", with word timings, so the turn is measured.
    await speech.start(page);
    await speech.end(page);
    await expect(page.getByText("hello there")).toBeVisible({ timeout: 10_000 });
    await playbackSettled(probes, 2);

    await page.getByRole("button", { name: "End Session", exact: true }).click();
    await page.getByRole("dialog", { name: "End this interview?" }).getByRole("button", { name: "End and see report" }).click();
    await expect(page).toHaveURL(/\/report\//, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Report", exact: true })).toBeVisible({ timeout: 30_000 });

    await page.goto("/dashboard");
    const text = header(page).getByText(/^Delivery: \d+ sessions? measured ·/);
    await expect(text).toBeVisible({ timeout: 20_000 });
    const count = Number((await text.textContent())!.match(/(\d+)/)![1]);
    expect(count).toBeGreaterThanOrEqual(1);
    await link(page).click();
    await expect(page).toHaveURL(/\/progress$/);
    await expect(page.getByTestId("progress-loaded")).toBeVisible({ timeout: 20_000 });
  });
});
