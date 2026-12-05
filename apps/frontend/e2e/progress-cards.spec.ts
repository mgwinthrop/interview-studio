import { expect, test, type Page } from "@playwright/test";

// FQ-52 S2b (#182): the cards, lines and interviewer filter on /progress, against stubbed trend
// data. /progress is not linked yet, so tests open it directly.

const EXPLANATION =
  "Each point is one session: the typical value across its spoken answers. Typed answers have no delivery numbers.";
const BANNED = ["better", "worse", "improved", "good", "bad", "target", "ideal", "goal", "score"];

function point(id: string, day: number, interviewerId: string, interviewerName: string | null, values: number[]) {
  const [paceWpm, gapMs, longestPauseSec, answerWords, fillers] = values;
  return {
    sessionId: id,
    startedAt: `2026-11-0${day}T09:00:00.000Z`,
    interviewerId,
    interviewerName,
    answersMeasured: 3,
    paceWpm,
    gapMs,
    longestPauseSec,
    answerWords,
    ...(fillers === undefined ? {} : { fillersPer100Words: fillers }),
  };
}

// Oldest first, as the route returns them.
const sessions = [
  point("s1", 1, "tell-a-story", "Story listener", [131.6, 1500, 2, 48]),
  point("s2", 2, "custom-1", "Panel coach", [150, 800, 1.25, 75]),
  point("s3", 3, "tell-a-story", "Story listener", [140.4, 960, 0.5, 62]),
];

async function stubTrend(page: Page, body: unknown) {
  await page.route("**/api/delivery/trend", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }),
  );
}

async function open(page: Page, body: unknown) {
  await stubTrend(page, body);
  await page.goto("/progress");
  await expect(page.getByTestId("progress-loaded")).toBeVisible({ timeout: 20_000 });
}

const line = (page: Page, label: string) => page.locator("main").getByRole("img", { name: new RegExp(`^${label}`) });

test("shows four cards, each with a line whose label lists the values in session order", async ({ page }) => {
  await open(page, { showFillers: false, sessions });
  await expect(page.locator("main").getByRole("heading", { level: 2 })).toHaveText([
    "Pace, typical per answer",
    "Gap before answering, typical per answer",
    "Longest pause, typical per answer",
    "Answer length, typical per answer",
  ]);
  await expect(line(page, "Pace")).toHaveAccessibleName(
    "Pace, typical per answer, oldest to newest: 132 words per minute, 150 words per minute, 140 words per minute",
  );
  await expect(line(page, "Gap before answering")).toHaveAccessibleName(
    "Gap before answering, typical per answer, oldest to newest: 1.5 seconds, 0.8 seconds, 1.0 second",
  );
  await expect(line(page, "Longest pause")).toHaveAccessibleName(
    "Longest pause, typical per answer, oldest to newest: 2.0 seconds, 1.3 seconds, 0.5 seconds",
  );
  await expect(line(page, "Answer length")).toHaveAccessibleName(
    "Answer length, typical per answer, oldest to newest: 48 words, 75 words, 62 words",
  );
  await expect(page.locator("svg polyline")).toHaveCount(4);
  await expect(page.getByText("per 100 words")).toHaveCount(0);
});

test("choosing an interviewer narrows the cards to that interviewer's sessions", async ({ page }) => {
  await open(page, { showFillers: false, sessions });
  const filter = page.getByLabel("Interviewer");
  await expect(filter).toHaveValue("all");
  await filter.selectOption({ label: "Story listener" });
  await expect(line(page, "Pace")).toHaveAccessibleName(
    "Pace, typical per answer, oldest to newest: 132 words per minute, 140 words per minute",
  );
});

test("an interviewer with one session shows Not enough yet instead of cards", async ({ page }) => {
  await open(page, { showFillers: false, sessions });
  await page.getByLabel("Interviewer").selectOption({ label: "Panel coach" });
  await expect(page.getByText(/Not enough yet/)).toBeVisible();
  await expect(page.locator("main").getByRole("img")).toHaveCount(0);
});

test("with filler counts on, a fifth card shows fillers per 100 words", async ({ page }) => {
  await open(page, {
    showFillers: true,
    sessions: [
      point("f1", 1, "tell-a-story", "Story listener", [131.6, 1500, 2, 48, 3.3]),
      point("f2", 2, "tell-a-story", "Story listener", [140.4, 960, 0.5, 62, 1]),
    ],
  });
  await expect(page.locator("main").getByRole("heading", { level: 2 })).toHaveCount(5);
  await expect(line(page, "Filler words per 100 words")).toHaveAccessibleName(
    "Filler words per 100 words, oldest to newest: 3.3 per 100 words, 1.0 per 100 words",
  );
});

test("the page explains each point and judges none of them", async ({ page }) => {
  await open(page, { showFillers: true, sessions: sessions.map((s, i) => ({ ...s, fillersPer100Words: i })) });
  await expect(page.getByText(EXPLANATION)).toBeVisible();
  const text = (await page.locator("main").innerText()).toLowerCase();
  for (const word of BANNED) expect(text, word).not.toMatch(new RegExp(`\\b${word}\\b`));
});
