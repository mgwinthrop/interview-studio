// Delivery numbers across sessions for the Progress page (FQ-52). The response is checked
// whole: anything unexpected is treated as unavailable, never partly shown.
import { apiUrl } from "./config";
import { formatPace, formatSeconds } from "./deliveryFormat";

/** Fewer sessions than this leaves nothing to compare, so the page says "Not enough yet". */
export const MIN_POINTS = 2;

/** Shown under the cards. The page never judges a number (no better, worse, target or score). */
export const PROGRESS_EXPLANATION =
  "Each point is one session: the typical value across its spoken answers. Typed answers have no delivery numbers.";

/** Filter values. An interviewer's own value is "id:" plus its id, so none can collide with these. */
export const ALL_INTERVIEWERS = "all";
export const EARLIER_INTERVIEWS = "earlier";

export interface TrendPoint {
  sessionId: string;
  startedAt: string;
  interviewerId: string;
  interviewerName: string | null;
  answersMeasured: number;
  /** Each is the median of that session's per-answer figures; null when not measured. */
  paceWpm: number | null;
  gapMs: number | null;
  longestPauseSec: number | null;
  answerWords: number | null;
  /** Present only when showFillers is true. */
  fillersPer100Words?: number | null;
}

export interface TrendResponse {
  showFillers: boolean;
  sessions: TrendPoint[];
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isMeasure = (v: unknown): v is number | null =>
  v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0);
const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

function parsePoint(p: unknown, showFillers: boolean): TrendPoint | null {
  if (!isRecord(p)) return null;
  const { sessionId, startedAt, interviewerId, interviewerName, answersMeasured } = p;
  const { paceWpm, gapMs, longestPauseSec, answerWords } = p;
  if (typeof sessionId !== "string" || !isDate(startedAt) || typeof interviewerId !== "string") return null;
  if (interviewerName !== null && typeof interviewerName !== "string") return null;
  if (typeof answersMeasured !== "number" || !Number.isInteger(answersMeasured) || answersMeasured < 1) {
    return null;
  }
  if (!isMeasure(paceWpm) || !isMeasure(gapMs) || !isMeasure(longestPauseSec) || !isMeasure(answerWords)) {
    return null;
  }
  const point: TrendPoint = {
    sessionId,
    startedAt,
    interviewerId,
    interviewerName,
    answersMeasured,
    paceWpm,
    gapMs,
    longestPauseSec,
    answerWords,
  };
  const hasRate = "fillersPer100Words" in p;
  if (hasRate !== showFillers) return null;
  if (showFillers) {
    if (!isMeasure(p.fillersPer100Words)) return null;
    point.fillersPer100Words = p.fillersPer100Words;
  }
  return point;
}

/** The route's body, or null if any part of it is malformed. */
export function parseTrend(body: unknown): TrendResponse | null {
  if (!isRecord(body) || typeof body.showFillers !== "boolean" || !Array.isArray(body.sessions)) {
    return null;
  }
  const sessions: TrendPoint[] = [];
  for (const p of body.sessions) {
    const point = parsePoint(p, body.showFillers);
    if (!point) return null;
    sessions.push(point);
  }
  return { showFillers: body.showFillers, sessions };
}

/** GET /api/delivery/trend. Null on a network error, abort, non-200 or bad shape; never throws. */
export async function fetchTrend(signal?: AbortSignal): Promise<TrendResponse | null> {
  try {
    const res = await fetch(`${apiUrl}/api/delivery/trend`, { signal });
    if (res.status !== 200) return null;
    return parseTrend(await res.json());
  } catch {
    return null;
  }
}

const newestFirst = (a: TrendPoint, b: TrendPoint) => Date.parse(b.startedAt) - Date.parse(a.startedAt);

/** Interviewer ids with no name on any of their sessions (sessions from before interviewers). */
function unnamedIds(points: readonly TrendPoint[]): Set<string> {
  const named = new Set(points.filter((p) => p.interviewerName !== null).map((p) => p.interviewerId));
  return new Set(points.map((p) => p.interviewerId).filter((id) => !named.has(id)));
}

/**
 * "All interviewers" first, then one option per interviewer (most recently used first),
 * labelled with its newest session's name. Every interviewer without a name folds into a single
 * "Earlier interview" option, last.
 */
export function filterOptions(points: readonly TrendPoint[]): { value: string; label: string }[] {
  const options = [{ value: ALL_INTERVIEWERS, label: "All interviewers" }];
  const seen = new Set<string>();
  for (const p of [...points].sort(newestFirst)) {
    if (p.interviewerName === null || seen.has(p.interviewerId)) continue;
    seen.add(p.interviewerId);
    options.push({ value: `id:${p.interviewerId}`, label: p.interviewerName });
  }
  if (unnamedIds(points).size > 0) options.push({ value: EARLIER_INTERVIEWS, label: "Earlier interview" });
  return options;
}

/** The points a filter value selects, in their original order. */
export function pointsFor(points: readonly TrendPoint[], filter: string): TrendPoint[] {
  if (filter === ALL_INTERVIEWERS) return [...points];
  if (filter === EARLIER_INTERVIEWS) {
    const unnamed = unnamedIds(points);
    return points.filter((p) => unnamed.has(p.interviewerId));
  }
  return points.filter((p) => `id:${p.interviewerId}` === filter);
}

export type NumberKey = "paceWpm" | "gapMs" | "longestPauseSec" | "answerWords" | "fillersPer100Words";

export interface Card {
  key: NumberKey;
  label: string;
  /** Nulls skipped, in session order. */
  values: { sessionId: string; startedAt: string; value: number }[];
  /** Formatted; null when the card has no values. */
  first: string | null;
  latest: string | null;
}

const CARDS: { key: NumberKey; label: string; format: (n: number) => string }[] = [
  { key: "paceWpm", label: "Pace, typical per answer", format: formatPace },
  { key: "gapMs", label: "Gap before answering, typical per answer", format: (ms) => formatSeconds(ms / 1000) },
  { key: "longestPauseSec", label: "Longest pause, typical per answer", format: formatSeconds },
  {
    key: "answerWords",
    label: "Answer length, typical per answer",
    format: (n) => `${Math.round(n)} ${Math.round(n) === 1 ? "word" : "words"}`,
  },
];

const FILLER_CARD = {
  key: "fillersPer100Words" as const,
  label: "Filler words per 100 words",
  format: (n: number) => `${(Math.round(n * 10) / 10).toFixed(1)} per 100 words`,
};

/** Four cards in a fixed order, plus the filler card last only when showFillers. */
export function cardsFor(points: readonly TrendPoint[], showFillers: boolean): Card[] {
  return (showFillers ? [...CARDS, FILLER_CARD] : CARDS).map(({ key, label, format }) => {
    const values = points.flatMap((p) => {
      const value = p[key];
      return value === null || value === undefined ? [] : [{ sessionId: p.sessionId, startedAt: p.startedAt, value }];
    });
    return {
      key,
      label,
      values,
      first: values.length > 0 ? format(values[0].value) : null,
      latest: values.length > 0 ? format(values[values.length - 1].value) : null,
    };
  });
}
