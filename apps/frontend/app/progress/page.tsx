"use client";

// Progress (FQ-52): your delivery numbers across sessions, with no scores or targets. Not linked
// until the Dashboard line ships (docs/factory/specs/FQ-52/04-slices.md).
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { ProgressCard } from "../components/progress/ProgressCard";
import { Shell } from "../interviewers/edit/EditorParts";
import {
  ALL_INTERVIEWERS,
  cardsFor,
  fetchTrend,
  filterOptions,
  MIN_POINTS,
  pointsFor,
  PROGRESS_EXPLANATION,
  type Card,
  type TrendPoint,
  type TrendResponse,
} from "../lib/deliveryTrend";

const LOADING = "Loading your delivery numbers…";
const LOAD_FAILED = "Your delivery numbers could not be loaded.";

const headingStyle: CSSProperties = { fontSize: 22, fontWeight: 800, color: "#000000", margin: "0 0 6px" };
const secondaryStyle: CSSProperties = { fontSize: 14, color: "#566475", lineHeight: 1.6, margin: "0 0 20px" };
const cardStyle: CSSProperties = {
  background: "#FFFFFF",
  border: "1px solid #E2E6EA",
  borderRadius: 10,
  padding: 18,
  fontSize: 14,
  color: "#566475",
  lineHeight: 1.6,
};
const linkStyle: CSSProperties = { color: "#066C77", textDecoration: "underline" };

type State = { kind: "loading" } | { kind: "failed" } | { kind: "loaded"; trend: TrendResponse };

function sessionsLabel(n: number): string {
  return `${n} ${n === 1 ? "session" : "sessions"}`;
}

function NotEnough({ count }: { count: number }) {
  return (
    <p style={{ margin: 0 }}>
      Not enough yet. Practise with spoken answers at least {MIN_POINTS} times and your delivery over time
      will show here. ({sessionsLabel(count)} so far.)
    </p>
  );
}

/** Every value on a card, formatted as the card formats its first and latest. */
function valueLabels(card: Card, points: readonly TrendPoint[], showFillers: boolean): string[] {
  return card.values.map((v) => {
    const p = points.find((q) => q.sessionId === v.sessionId);
    const one = p ? cardsFor([p], showFillers).find((c) => c.key === card.key) : undefined;
    return one?.first ?? String(v.value);
  });
}

function Cards({ trend }: { trend: TrendResponse }) {
  const [filter, setFilter] = useState(ALL_INTERVIEWERS);
  const points = pointsFor(trend.sessions, filter);
  return (
    <>
      <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#33424F", marginBottom: 16 }}>
        Interviewer{" "}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ marginLeft: 8, fontSize: 14, padding: "4px 8px", borderRadius: 6, border: "1px solid #C9CFD6" }}
        >
          {filterOptions(trend.sessions).map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      {points.length < MIN_POINTS ? (
        <div style={cardStyle}>
          <NotEnough count={points.length} />
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {cardsFor(points, trend.showFillers).map((card) => (
              <ProgressCard key={card.key} card={card} valueLabels={valueLabels(card, points, trend.showFillers)} />
            ))}
          </div>
          <p style={{ ...secondaryStyle, margin: "16px 0 0", fontSize: 13 }}>
            {sessionsLabel(points.length)} shown. {PROGRESS_EXPLANATION}
          </p>
        </>
      )}
    </>
  );
}

export default function ProgressPage() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchTrend(controller.signal).then((trend) => {
      if (controller.signal.aborted) return;
      setState(trend ? { kind: "loaded", trend } : { kind: "failed" });
    });
    return () => controller.abort();
  }, []);

  return (
    <Shell>
      <h1 style={headingStyle}>Your delivery over time</h1>
      <p style={secondaryStyle}>
        Your pace, pauses, how quickly you start answering and how long your answers run, across your
        sessions with spoken answers.
      </p>
      {state.kind === "loading" && <p style={secondaryStyle}>{LOADING}</p>}
      {state.kind === "failed" && (
        <div role="alert" style={cardStyle}>
          <p style={{ margin: "0 0 8px" }}>{LOAD_FAILED}</p>
          <Link href="/dashboard" style={linkStyle}>
            Back to the Dashboard
          </Link>
        </div>
      )}
      {state.kind === "loaded" &&
        (state.trend.sessions.length < MIN_POINTS ? (
          <div data-testid="progress-loaded" style={cardStyle}>
            <NotEnough count={state.trend.sessions.length} />
          </div>
        ) : (
          <div data-testid="progress-loaded">
            <Cards trend={state.trend} />
          </div>
        ))}
    </Shell>
  );
}
