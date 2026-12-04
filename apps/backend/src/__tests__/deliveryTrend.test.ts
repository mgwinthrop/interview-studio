import { describe, expect, it } from "vitest";
import { summarizeDelivery, type TurnMetrics } from "../delivery/metrics";
import { fillersPer100Words, median, sessionPoint } from "../deliveryTrend";
import type { StoredDeliverySummary } from "../types";

describe("median", () => {
  it("gives the middle value for an odd count, whatever the input order", () => {
    expect(median([3, 1, 2], 0)).toBe(2);
    expect(median([141.25], 1)).toBe(141.3);
  });

  it("gives the mean of the two middle values for an even count, rounded to the given decimals", () => {
    expect(median([4, 1, 3, 2], 0)).toBe(3); // 2.5 rounds as Math.round does
    expect(median([140, 141], 0)).toBe(141);
    expect(median([140, 141.5], 1)).toBe(140.8); // 140.75
    expect(median([0.25, 0.5], 2)).toBe(0.38); // 0.375
  });

  it("skips nulls", () => {
    expect(median([null, 5, null, 1, 3], 0)).toBe(3);
    expect(median([null, 10, 20], 0)).toBe(15);
  });

  it("gives null, never 0, when there are no values", () => {
    expect(median([], 0)).toBeNull();
    expect(median([null, null], 2)).toBeNull();
  });

  it("equals the report's median response gap over 20 generated sets", () => {
    let seed = 52;
    const next = (): number => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return seed / 2 ** 31;
    };
    for (let set = 0; set < 20; set++) {
      const turns: { role: "user"; metrics: TurnMetrics }[] = [];
      const count = 1 + Math.floor(next() * 9);
      for (let i = 0; i < count; i++) {
        const gap = next() < 0.2 ? null : Math.floor(next() * 600_001);
        turns.push({
          role: "user",
          metrics: {
            wordCount: 10,
            timedWordCount: 10,
            durationSec: 5,
            wordsPerMinute: 120,
            pauseCount: 0,
            longestPauseSec: 0,
            responseGapMs: gap,
            fillerCount: 0,
          },
        });
      }
      const summary = summarizeDelivery(turns);
      const gaps = turns.map((t) => t.metrics.responseGapMs);
      expect(median(gaps, 0), `set ${set}: ${JSON.stringify(gaps)}`).toBe(summary?.medianResponseGapMs);
    }
  });
});

describe("fillersPer100Words", () => {
  it("gives the rate per 100 words, rounded to 1 decimal", () => {
    expect(fillersPer100Words(3, 120)).toBe(2.5);
    expect(fillersPer100Words(1, 3)).toBe(33.3);
  });

  it("gives 0 for no fillers in known words", () => {
    expect(fillersPer100Words(0, 100)).toBe(0);
  });

  it("gives null when the count or the words are unknown, or there are no words", () => {
    expect(fillersPer100Words(null, 120)).toBeNull();
    expect(fillersPer100Words(3, null)).toBeNull();
    expect(fillersPer100Words(0, 0)).toBeNull();
  });
});

describe("sessionPoint", () => {
  const stored: StoredDeliverySummary = {
    sessionId: "s-1",
    startedAt: new Date("2026-11-20T10:00:00.000Z"),
    interviewerId: "tell-a-story",
    interviewerName: "Tell a story",
    turnsMeasured: 4,
    totalWords: 240,
    fillerCount: 6,
    perTurn: [
      { wordCount: 50, wordsPerMinute: 140.2, longestPauseSec: 0.8, responseGapMs: 900 },
      { wordCount: 70, wordsPerMinute: 141.5, longestPauseSec: 1.25, responseGapMs: 1201 },
      { wordCount: 40, wordsPerMinute: null, longestPauseSec: null, responseGapMs: null },
      { wordCount: 80, wordsPerMinute: 150, longestPauseSec: 2.5, responseGapMs: 700 },
    ],
  };

  it("maps the stored summary to the four per-answer medians, with no fillers key when fillers are off", () => {
    const point = sessionPoint(stored, false);
    expect(point).toEqual({
      sessionId: "s-1",
      startedAt: "2026-11-20T10:00:00.000Z",
      interviewerId: "tell-a-story",
      interviewerName: "Tell a story",
      answersMeasured: 4,
      paceWpm: 141.5,
      gapMs: 900,
      longestPauseSec: 1.25,
      answerWords: 60,
    });
    expect("fillersPer100Words" in point).toBe(false);
  });

  it("adds the filler rate from that report's own fillerCount and totalWords when fillers are on", () => {
    expect(sessionPoint(stored, true).fillersPer100Words).toBe(2.5);
  });

  it("keeps the fillers key as null when that report hid fillers", () => {
    const point = sessionPoint({ ...stored, fillerCount: null }, true);
    expect("fillersPer100Words" in point).toBe(true);
    expect(point.fillersPer100Words).toBeNull();
  });

  it("gives null figures, never 0, when no answer measured them", () => {
    const point = sessionPoint(
      {
        ...stored,
        interviewerName: null,
        turnsMeasured: 1,
        perTurn: [{ wordCount: null, wordsPerMinute: null, longestPauseSec: null, responseGapMs: null }],
      },
      false,
    );
    expect(point.interviewerName).toBeNull();
    expect(point.answersMeasured).toBe(1);
    expect(point.paceWpm).toBeNull();
    expect(point.gapMs).toBeNull();
    expect(point.longestPauseSec).toBeNull();
    expect(point.answerWords).toBeNull();
  });
});
