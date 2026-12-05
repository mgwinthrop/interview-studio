import { beforeAll, describe, expect, it } from "vitest";
import { PRESET, makeConfig, start, setupServerTestEnv } from "./helpers/server";

// FQ-52 S1b (#181): GET /api/delivery/trend over seeded stored reports (gate 3 tests 5-10).
// Each point is the median of its report's perTurn values (option B); fillers are the report's
// fillerCount per 100 totalWords. Expected values are worked out by hand below.
const env = setupServerTestEnv();

const MARK = "pangolin-marker";
const turn = (wordCount: unknown, wordsPerMinute: unknown, longestPauseSec: unknown, responseGapMs: unknown) => ({
  turn: 1, wordCount, wordsPerMinute, longestPauseSec, responseGapMs,
});
const summary = (perTurn: unknown, extra: Record<string, unknown> = {}) => ({
  turnsMeasured: Array.isArray(perTurn) ? perTurn.length : 1, totalWords: 60, speakingTimeSec: 20,
  averageWordsPerMinute: 130, pauseCount: 2, longestPauseSec: 1.25, medianResponseGapMs: 1000,
  fillerCount: 3, perTurn, ...extra,
});
const report = (id: string, delivery?: unknown) => JSON.stringify({
  format: 2, sessionId: id, generatedAt: "2026-01-05T00:00:00.000Z", nextSteps: [`${MARK}-next`],
  content: { summary: `${MARK}-summary`, strengths: [{ area: "a", quote: `${MARK}-quote`, note: "n" }], developAreas: [] },
  ...(delivery === undefined ? {} : { delivery }),
});
const withReading = (s: unknown) => ({ summary: s, reading: `${MARK}-reading` });

/** A stored session with a raw reportJson (null: a format 1 row; undefined: no report). */
async function seed(
  id: string,
  opts: { owner?: string; status?: string; day: number; reportJson?: string | null; snapshot?: boolean },
): Promise<void> {
  await env.persistence.persistSessionCreate(id, opts.owner ?? "local", { ...PRESET, persona: `${MARK}-persona` });
  await env.prisma.session.update({
    where: { id },
    data: {
      status: opts.status ?? "complete",
      startedAt: new Date(Date.UTC(2026, 0, opts.day)),
      ...(opts.snapshot === false ? { interviewerJson: null } : {}),
    },
  });
  if (opts.reportJson === undefined) return;
  await env.prisma.report.create({
    data: { sessionId: id, reportJson: opts.reportJson, summary: `${MARK}-legacy`, strengthsJson: "[]",
      improvementsJson: "[]", highlightsJson: "[]", overallAssessment: `${MARK}-overall` },
  });
}

beforeAll(async () => {
  // Seeded newest first, so the oldest-first order comes from the route.
  await seed("b-newer", { day: 3, snapshot: false, reportJson: report("b-newer", withReading(summary(
    [turn(11, 141.25, 0.25, 700), turn(14, 100, 0.5, 901)], { totalWords: 25, fillerCount: null }))) });
  await seed("a-older", { day: 2, reportJson: report("a-older", withReading(summary(
    [turn(10, 120, 0.5, 800), turn(30, 150, 1.25, 1200), turn(20, 130.4, 0.8, null)]))) });
  // Corrupted numbers: bad fields become null, and a non-object entry is skipped.
  await seed("c-corrupt", { day: 4, reportJson: report("c-corrupt", { summary: summary(
    [turn(-5, "fast", -1, "900"), null, turn(12, 110, 0.4, 600)], { totalWords: -1, fillerCount: "x" }) }) });
  // Left out.
  const good = (id: string) => report(id, { summary: summary([turn(10, 120, 0.5, 800)]) });
  await seed("x-failed", { day: 5, status: "failed", reportJson: good("x-failed") });
  await seed("x-abandoned", { day: 5, status: "abandoned", reportJson: good("x-abandoned") });
  await seed("x-active", { day: 5, status: "active", reportJson: good("x-active") });
  await seed("x-other-owner", { day: 5, owner: "someone-else", reportJson: good("x-other-owner") });
  await seed("x-format1", { day: 5, reportJson: null });
  await seed("x-no-report", { day: 5 });
  await seed("x-no-delivery", { day: 5, reportJson: report("x-no-delivery") });
  await seed("x-bad-json", { day: 5, reportJson: "{oops" });
  await seed("x-no-perturn", { day: 5, reportJson: report("x-no-perturn", { summary: { turnsMeasured: 1 } }) });
  await seed("x-empty-perturn", { day: 5, reportJson: report("x-empty-perturn", { summary: summary([]) }) });
  await seed("x-half-turn", { day: 5, reportJson: report("x-half-turn",
    { summary: summary([turn(10, 120, 0.5, 800)], { turnsMeasured: 2.5 }) }) });
  await seed("x-string-turns", { day: 5, reportJson: report("x-string-turns",
    { summary: summary([turn(10, 120, 0.5, 800)], { turnsMeasured: "1" }) }) });
});

type Body = { showFillers: boolean; sessions: Record<string, unknown>[] };
const ids = (b: Body) => b.sessions.map((p) => p.sessionId);

async function trend(env: Record<string, string> = {}): Promise<{ status: number; text: string; body: Body }> {
  const r = await start({ config: makeConfig(env) });
  const res = await fetch(`${r.base}/api/delivery/trend`);
  const text = await res.text();
  return { status: res.status, text, body: JSON.parse(text) };
}

const base = { interviewerId: PRESET.id };
const A = { ...base, sessionId: "a-older", startedAt: "2026-01-02T00:00:00.000Z", interviewerName: PRESET.name,
  answersMeasured: 3, paceWpm: 130.4, gapMs: 1000, longestPauseSec: 0.8, answerWords: 20 };
const B = { ...base, sessionId: "b-newer", startedAt: "2026-01-03T00:00:00.000Z", interviewerName: null,
  answersMeasured: 2, paceWpm: 120.6, gapMs: 801, longestPauseSec: 0.38, answerWords: 13 };
const C = { ...base, sessionId: "c-corrupt", startedAt: "2026-01-04T00:00:00.000Z", interviewerName: PRESET.name,
  answersMeasured: 3, paceWpm: 110, gapMs: 600, longestPauseSec: 0.4, answerWords: 12 };

describe("GET /api/delivery/trend over stored reports", () => {
  it("returns one point per qualifying session, oldest first, each the median of its perTurn values", async () => {
    const { status, body } = await trend();
    expect(status).toBe(200);
    expect(body).toEqual({ showFillers: false, sessions: [A, B, C] });
  });

  it("leaves out other statuses, other owners, format 1, missing delivery and corrupt summaries", async () => {
    const { body } = await trend({ REPORT_FILLER_COUNTS: "1" });
    expect(ids(body)).toEqual(["a-older", "b-newer", "c-corrupt"]);
  });

  it("returns only the TrendPoint keys and no stored text", async () => {
    const { text, body } = await trend({ REPORT_FILLER_COUNTS: "1" });
    expect(body.sessions).toHaveLength(3);
    for (const p of body.sessions) {
      expect(Object.keys(p).sort()).toEqual(
        ["answersMeasured", "answerWords", "fillersPer100Words", "gapMs", "interviewerId", "interviewerName",
          "longestPauseSec", "paceWpm", "sessionId", "startedAt"].sort(),
      );
    }
    expect(text).not.toContain(MARK);
  });

  it("with the filler switch on, gives fillerCount per 100 words, and null (never 0) when the report hid fillers", async () => {
    const { body } = await trend({ REPORT_FILLER_COUNTS: "1" });
    expect(body.showFillers).toBe(true);
    // a: 3 in 60 words. b: stored fillerCount null. c: corrupt count and total.
    expect(body.sessions.map((p) => p.fillersPer100Words)).toEqual([5, null, null]);
  });

  it("is owner-scoped: the token owner sees none of the local owner's sessions", async () => {
    await seed("t-token", { day: 6, owner: "token", reportJson: report("t-token", { summary: summary([turn(9, 99, 0.3, 300)]) }) });
    const r = await start({ config: makeConfig({ AUTH_TOKEN: "trend-data-token" }) });
    const res = await fetch(`${r.base}/api/delivery/trend`, { headers: { Authorization: "Bearer trend-data-token" } });
    expect(ids((await res.json()) as Body)).toEqual(["t-token"]);
  });
});
