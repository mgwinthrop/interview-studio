import type { DeliverySummary, TurnMetrics } from "./delivery/metrics";
import type { InterviewerInput } from "./interviewer/schema";

// Typed outbound messages — all send(ws, ...) calls must use this union (spec §5.3).
// tts_chunk is sent as a raw binary frame (the controller's sendAudio) — not through send().
export type ServerToClientMessage =
  | { type: "tts_chunk"; data: Buffer }
  | { type: "tts_start" }
  | { type: "tts_end" }
  | { type: "transcript"; text: string; role: "user" | "assistant"; partial?: boolean }
  | { type: "phase_change"; phase: string }
  | { type: "session_started"; sessionId: string }
  | { type: "session_complete"; reportId: string }
  | { type: "session_failed"; reason: string }
  | { type: "stt_error"; reason: string }
  | { type: "latency_metric"; ms: number }
  /** Designer sessions only: the validated interviewer draft, sent just before the session ends complete. */
  | { type: "draft"; draft: InterviewerInput };

export interface ConversationTurn {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  phase: string;
  timestamp: Date;
  /** Delivery measures for a user turn; absent or null when not measured. */
  metrics?: TurnMetrics | null;
}

export interface Report {
  sessionId: string;
  summary: string;
  strengths: { area: string; evidence: string }[];
  improvements: { area: string; suggestion: string }[];
  highlights: string[];
  overallAssessment: string;
  generatedAt: Date;
}

/** The original report shape, as stored in the legacy columns. */
export interface ReportV1 extends Report {
  format: 1;
}

export interface ReportV2 {
  format: 2;
  sessionId: string;
  generatedAt: Date;
  content?: {
    summary: string;
    strengths: { area: string; quote: string; note: string }[];
    developAreas: { area: string; suggestion: string }[];
  };
  /**
   * `reading` is absent when the model's reading quoted a number outside the summary
   * (see delivery/readingCheck.ts); reports stored before that check always have one.
   */
  delivery?: { summary: DeliverySummary; reading?: string };
  /** Set when delivery feedback was on but no spoken answers were measured. */
  deliveryUnavailable?: true;
  nextSteps: string[];
}

export type AnyReport = ReportV1 | ReportV2;

export type SessionStatus = "active" | "complete" | "abandoned" | "failed";

/**
 * One session's stored delivery summary, as the Progress trend reads it (FQ-52). Numbers are
 * as stored in the report; `null` means unknown, never zero. `fillerCount` is null when that
 * report hid fillers.
 */
export interface StoredDeliverySummary {
  sessionId: string;
  startedAt: Date;
  interviewerId: string;
  interviewerName: string | null;
  /** An integer >= 1. */
  turnsMeasured: number;
  totalWords: number | null;
  fillerCount: number | null;
  /** At least one entry. */
  perTurn: {
    wordCount: number | null;
    wordsPerMinute: number | null;
    longestPauseSec: number | null;
    responseGapMs: number | null;
  }[];
}
