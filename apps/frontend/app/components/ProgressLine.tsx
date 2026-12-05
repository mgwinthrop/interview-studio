"use client";

// One line under the Dashboard heading (FQ-52): how many sessions have delivery numbers, and a
// link to /progress. While loading, or if the numbers cannot be had, only the link shows, as in
// UsageLine. A change of refreshKey (after a delete) asks again.
import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchTrend, type TrendResponse } from "../lib/deliveryTrend";

export function progressLineText(resp: TrendResponse): string {
  const n = resp.sessions.length;
  if (n === 0) return "";
  return `${n} ${n === 1 ? "session" : "sessions"} measured`;
}

export function ProgressLine({ refreshKey }: { refreshKey: number }) {
  const [trend, setTrend] = useState<TrendResponse | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchTrend(controller.signal).then((r) => {
      if (!controller.signal.aborted) setTrend(r);
    });
    return () => controller.abort();
  }, [refreshKey]);
  const text = trend ? progressLineText(trend) : "";
  return (
    <p style={{ margin: "4px 0 0", fontSize: 13, color: "#566475", fontWeight: 400 }}>
      {text && `Delivery: ${text} · `}
      <Link href="/progress" style={{ color: "#066C77", textDecoration: "underline" }}>
        See your delivery over time →
      </Link>
    </p>
  );
}
