// Delivery number formatting shared by the report and the Progress page (FQ-52), so the same
// measurement always reads the same way in both places.

export function formatPace(wpm: number): string {
  return `${Math.round(wpm)} words per minute`;
}

export function formatSeconds(sec: number): string {
  const s = Math.round(sec * 10) / 10;
  return `${s.toFixed(1)} ${s === 1 ? "second" : "seconds"}`;
}
