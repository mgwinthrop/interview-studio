import { describe, expect, it } from "vitest";
import { progressLineText } from "../../app/components/ProgressLine";
import type { TrendPoint } from "../../app/lib/deliveryTrend";

// FQ-52 S3 (#183): the Dashboard's one-line count of sessions with delivery numbers.

function points(n: number): TrendPoint[] {
  return Array.from({ length: n }, (_, i) => ({
    sessionId: `s${i}`,
    startedAt: `2026-11-0${i + 1}T09:00:00.000Z`,
    interviewerId: "tell-a-story",
    interviewerName: "Story listener",
    answersMeasured: 2,
    paceWpm: 140,
    gapMs: 900,
    longestPauseSec: 1.2,
    answerWords: 50,
  }));
}

describe("progressLineText", () => {
  it("is empty when no session has delivery numbers", () => {
    expect(progressLineText({ showFillers: false, sessions: [] })).toBe("");
  });

  it("says 1 session measured for one session", () => {
    expect(progressLineText({ showFillers: false, sessions: points(1) })).toBe("1 session measured");
  });

  it("says N sessions measured for several", () => {
    expect(progressLineText({ showFillers: false, sessions: points(6) })).toBe("6 sessions measured");
  });
});
