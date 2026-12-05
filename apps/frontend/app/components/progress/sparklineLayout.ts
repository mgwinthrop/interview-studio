// Pure geometry for the Progress page's sparklines (FQ-52).

/**
 * SVG polyline points for a series: x evenly spaced by session order (not by date), y scaled
 * to this series' own min and max with the highest value at the top. A constant series gives a
 * flat middle line. Fewer than two values gives "" (no line). No axis, no reference line.
 */
export function sparklinePoints(values: readonly number[], width: number, height: number): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const step = width / (values.length - 1);
  const r = (n: number) => Math.round(n * 100) / 100;
  return values
    .map((v, i) => `${r(i * step)},${r(range === 0 ? height / 2 : height - ((v - min) / range) * height)}`)
    .join(" ");
}
