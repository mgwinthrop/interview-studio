import type { CSSProperties } from "react";
import type { Card } from "../../lib/deliveryTrend";
import { Sparkline } from "./Sparkline";

const cardStyle: CSSProperties = {
  background: "#FFFFFF",
  border: "1px solid #E2E6EA",
  borderRadius: 10,
  padding: 18,
};
const labelStyle: CSSProperties = { fontSize: 14, fontWeight: 700, color: "#33424F", margin: "0 0 6px" };
const latestStyle: CSSProperties = { fontSize: 20, fontWeight: 800, color: "#000000", margin: 0 };
const noteStyle: CSSProperties = { fontSize: 13, color: "#566475", lineHeight: 1.5, margin: "4px 0 0" };

/**
 * One delivery number across sessions (FQ-52): the latest value, the first and latest, and a
 * line. `valueLabels` is every value formatted, in session order, for the line's spoken label.
 * Nothing here judges a value.
 */
export function ProgressCard({ card, valueLabels }: { card: Card; valueLabels: readonly string[] }) {
  return (
    <section style={cardStyle}>
      <h2 style={labelStyle}>{card.label}</h2>
      {card.latest === null ? (
        <p style={noteStyle}>Not measured in these sessions.</p>
      ) : (
        <>
          <p style={latestStyle}>{card.latest}</p>
          <p style={noteStyle}>
            {card.values.length === 1
              ? "Only one session has this number so far."
              : `First: ${card.first} · Latest: ${card.latest}`}
          </p>
          <Sparkline
            values={card.values.map((v) => v.value)}
            label={`${card.label}, oldest to newest: ${valueLabels.join(", ")}`}
          />
        </>
      )}
    </section>
  );
}
