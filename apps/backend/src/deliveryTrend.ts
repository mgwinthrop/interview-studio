import express from "express";
import type { Config } from "./config";
import { ownerOf, route } from "./httpUtil";
import type * as persistence from "./persistence";
import type { StoredDeliverySummary } from "./types";

/** One point per session on the Progress page. Each figure is the median of that session's
 *  per-answer figures; null when no answer measured it. */
export interface TrendPoint {
  sessionId: string;
  /** ISO 8601. */
  startedAt: string;
  interviewerId: string;
  interviewerName: string | null;
  answersMeasured: number;
  paceWpm: number | null;
  gapMs: number | null;
  longestPauseSec: number | null;
  answerWords: number | null;
  /** Present only when filler counts are shown (REPORT_FILLER_COUNTS). */
  fillersPer100Words?: number | null;
}

const round = (value: number, decimals: number): number => {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
};

/**
 * The median of the non-null values: the middle value, or the mean of the two middle values,
 * rounded to `decimals`. Null for no values. With decimals 0 it rounds exactly as
 * summarizeDelivery's median response gap (Math.round).
 */
export function median(values: readonly (number | null)[], decimals: number): number | null {
  const sorted = values.filter((v): v is number => v !== null).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  return round(sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2, decimals);
}

/** fillerCount / totalWords * 100, rounded to 1 decimal. Null when either is null or
 *  totalWords is 0. Unknown is never 0. */
export function fillersPer100Words(fillerCount: number | null, totalWords: number | null): number | null {
  if (fillerCount === null || totalWords === null || totalWords === 0) return null;
  return round((fillerCount / totalWords) * 100, 1);
}

/** Pure. Pace 1 decimal, pause 2 decimals, gap and words 0. Fillers only when showFillers. */
export function sessionPoint(s: StoredDeliverySummary, showFillers: boolean): TrendPoint {
  const point: TrendPoint = {
    sessionId: s.sessionId,
    startedAt: s.startedAt.toISOString(),
    interviewerId: s.interviewerId,
    interviewerName: s.interviewerName,
    answersMeasured: s.turnsMeasured,
    paceWpm: median(s.perTurn.map((t) => t.wordsPerMinute), 1),
    gapMs: median(s.perTurn.map((t) => t.responseGapMs), 0),
    longestPauseSec: median(s.perTurn.map((t) => t.longestPauseSec), 2),
    answerWords: median(s.perTurn.map((t) => t.wordCount), 0),
  };
  if (showFillers) point.fillersPer100Words = fillersPer100Words(s.fillerCount, s.totalWords);
  return point;
}

/**
 * GET /api/delivery/trend (FQ-52): delivery numbers across sessions for the Progress page.
 * Mounted after the authenticator, so it is owner-scoped like every other route. One point per
 * session from its stored report summary, oldest first (docs/reports.md).
 */
export function createDeliveryTrendRouter(deps: {
  config: Pick<Config, "reportFillerCounts">;
  persist: Pick<typeof persistence, "listDeliverySummariesFromDb">;
}): express.Router {
  const router = express.Router();
  router.get(
    "/api/delivery/trend",
    route("delivery-trend", async (_req, res) => {
      const showFillers = deps.config.reportFillerCounts;
      const summaries = await deps.persist.listDeliverySummariesFromDb(ownerOf(res));
      res.json({ showFillers, sessions: summaries.map((s) => sessionPoint(s, showFillers)) });
    }),
  );
  return router;
}
