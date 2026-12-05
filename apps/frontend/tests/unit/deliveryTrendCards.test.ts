import { describe, expect, it } from "vitest";
import {
  ALL_INTERVIEWERS,
  EARLIER_INTERVIEWS,
  PROGRESS_EXPLANATION,
  cardsFor,
  filterOptions,
  pointsFor,
  type TrendPoint,
} from "../../app/lib/deliveryTrend";

// FQ-52 S2a (#190): the Progress page's filter and card helpers (gate 3 tests 12 and 13).

function point(over: Partial<TrendPoint>): TrendPoint {
  return {
    sessionId: "s",
    startedAt: "2026-11-01T09:00:00.000Z",
    interviewerId: "tell-a-story",
    interviewerName: "Story listener",
    answersMeasured: 3,
    paceWpm: 140,
    gapMs: 1200,
    longestPauseSec: 1.5,
    answerWords: 60,
    ...over,
  };
}

// Oldest first, as the route returns them.
const points: TrendPoint[] = [
  point({ sessionId: "a", startedAt: "2026-11-01T09:00:00.000Z", interviewerId: "old-topic-1", interviewerName: null }),
  point({ sessionId: "b", startedAt: "2026-11-02T09:00:00.000Z", interviewerId: "tell-a-story", interviewerName: "Story listener" }),
  point({ sessionId: "c", startedAt: "2026-11-03T09:00:00.000Z", interviewerId: "old-topic-2", interviewerName: null }),
  point({ sessionId: "d", startedAt: "2026-11-04T09:00:00.000Z", interviewerId: "custom-1", interviewerName: "Panel coach" }),
  point({ sessionId: "e", startedAt: "2026-11-05T09:00:00.000Z", interviewerId: "tell-a-story", interviewerName: "Storyteller" }),
];

describe("filterOptions", () => {
  it("puts All interviewers first, then one option per interviewer, newest first, named by its newest session", () => {
    expect(filterOptions(points)).toEqual([
      { value: ALL_INTERVIEWERS, label: "All interviewers" },
      { value: "id:tell-a-story", label: "Storyteller" },
      { value: "id:custom-1", label: "Panel coach" },
      { value: EARLIER_INTERVIEWS, label: "Earlier interview" },
    ]);
  });

  it("folds every interviewer without a name into one Earlier interview option", () => {
    const options = filterOptions(points).filter((o) => o.label === "Earlier interview");
    expect(options).toHaveLength(1);
  });

  it("gives only All interviewers when there are no points", () => {
    expect(filterOptions([])).toEqual([{ value: ALL_INTERVIEWERS, label: "All interviewers" }]);
  });
});

describe("pointsFor", () => {
  const ids = (ps: TrendPoint[]) => ps.map((p) => p.sessionId);

  it("keeps every point, in order, for All interviewers", () => {
    expect(ids(pointsFor(points, ALL_INTERVIEWERS))).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("narrows to one interviewer, keeping the order", () => {
    expect(ids(pointsFor(points, "id:tell-a-story"))).toEqual(["b", "e"]);
    expect(ids(pointsFor(points, "id:custom-1"))).toEqual(["d"]);
  });

  it("narrows to every unnamed interviewer for the folded option", () => {
    expect(ids(pointsFor(points, EARLIER_INTERVIEWS))).toEqual(["a", "c"]);
  });

  it("gives nothing for an unknown filter", () => {
    expect(pointsFor(points, "id:nobody")).toEqual([]);
  });
});

describe("cardsFor", () => {
  const series: TrendPoint[] = [
    point({ sessionId: "s1", startedAt: "2026-11-01T09:00:00.000Z", paceWpm: 131.6, gapMs: 1500, longestPauseSec: 2, answerWords: 1, fillersPer100Words: 3.25 }),
    point({ sessionId: "s2", startedAt: "2026-11-02T09:00:00.000Z", paceWpm: null, gapMs: null, longestPauseSec: 1.25, answerWords: 48, fillersPer100Words: null }),
    point({ sessionId: "s3", startedAt: "2026-11-03T09:00:00.000Z", paceWpm: 140.4, gapMs: 960, longestPauseSec: null, answerWords: 62, fillersPer100Words: 1 }),
  ];

  it("gives the four cards in a fixed order, with no filler card when fillers are off", () => {
    expect(cardsFor(series, false).map((c) => [c.key, c.label])).toEqual([
      ["paceWpm", "Pace, typical per answer"],
      ["gapMs", "Gap before answering, typical per answer"],
      ["longestPauseSec", "Longest pause, typical per answer"],
      ["answerWords", "Answer length, typical per answer"],
    ]);
  });

  it("adds the filler card last, per 100 words, only when fillers are on", () => {
    const cards = cardsFor(series, true);
    expect(cards).toHaveLength(5);
    expect(cards[4].key).toBe("fillersPer100Words");
    expect(cards[4].label).toBe("Filler words per 100 words");
    expect(cards[4].first).toBe("3.3 per 100 words");
    expect(cards[4].latest).toBe("1.0 per 100 words");
  });

  it("skips null values per card, keeping session order", () => {
    const byKey = Object.fromEntries(cardsFor(series, true).map((c) => [c.key, c.values]));
    expect(byKey.paceWpm).toEqual([
      { sessionId: "s1", startedAt: "2026-11-01T09:00:00.000Z", value: 131.6 },
      { sessionId: "s3", startedAt: "2026-11-03T09:00:00.000Z", value: 140.4 },
    ]);
    expect(byKey.longestPauseSec.map((v) => v.sessionId)).toEqual(["s1", "s2"]);
    expect(byKey.fillersPer100Words.map((v) => v.sessionId)).toEqual(["s1", "s3"]);
    expect(byKey.answerWords.map((v) => v.sessionId)).toEqual(["s1", "s2", "s3"]);
  });

  it("formats first and latest with the report's formatters", () => {
    const byKey = Object.fromEntries(cardsFor(series, false).map((c) => [c.key, c]));
    expect([byKey.paceWpm.first, byKey.paceWpm.latest]).toEqual(["132 words per minute", "140 words per minute"]);
    expect([byKey.gapMs.first, byKey.gapMs.latest]).toEqual(["1.5 seconds", "1.0 second"]);
    expect([byKey.longestPauseSec.first, byKey.longestPauseSec.latest]).toEqual(["2.0 seconds", "1.3 seconds"]);
    expect([byKey.answerWords.first, byKey.answerWords.latest]).toEqual(["1 word", "62 words"]);
  });

  it("gives null first and latest for a card with no values", () => {
    const cards = cardsFor([point({ paceWpm: null })], false);
    expect(cards[0]).toMatchObject({ key: "paceWpm", values: [], first: null, latest: null });
  });
});

describe("wording", () => {
  it("explains what each point is, without judging it", () => {
    expect(PROGRESS_EXPLANATION).toBe(
      "Each point is one session: the typical value across its spoken answers. Typed answers have no delivery numbers.",
    );
    const words = [PROGRESS_EXPLANATION, ...cardsFor([point({ fillersPer100Words: 1 })], true).map((c) => c.label)]
      .join(" ")
      .toLowerCase();
    for (const banned of ["better", "worse", "improved", "good", "bad", "target", "ideal", "goal", "score"]) {
      expect(words).not.toMatch(new RegExp(`\\b${banned}\\b`));
    }
  });
});
