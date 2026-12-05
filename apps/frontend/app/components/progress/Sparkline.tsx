import { sparklinePoints } from "./sparklineLayout";

const WIDTH = 240;
const HEIGHT = 40;
const PAD = 3;

/**
 * One card's values as a small line (FQ-52): session order across, this card's own range up and
 * down, with no axis or reference line. Screen readers get `label`, which lists every value.
 * Fewer than two values draws nothing.
 */
export function Sparkline({ values, label }: { values: readonly number[]; label: string }) {
  const points = sparklinePoints(values, WIDTH - 2 * PAD, HEIGHT - 2 * PAD);
  if (!points) return null;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height: HEIGHT, marginTop: 10 }}
    >
      <polyline
        points={points}
        transform={`translate(${PAD} ${PAD})`}
        fill="none"
        stroke="#566475"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
