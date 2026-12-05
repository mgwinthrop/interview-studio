import { describe, expect, it } from "vitest";
import { sparklinePoints } from "../../app/components/progress/sparklineLayout";

// FQ-52 S2a (#190): the sparkline's geometry. x is session order, y is this card's own range.

const parse = (points: string) =>
  points
    .split(" ")
    .filter(Boolean)
    .map((p) => p.split(",").map(Number) as [number, number]);

describe("sparklinePoints", () => {
  it("gives n points spread evenly across the width, highest value at the top", () => {
    const pts = parse(sparklinePoints([10, 30, 20], 100, 40));
    expect(pts).toEqual([
      [0, 40],
      [50, 0],
      [100, 20],
    ]);
  });

  it("gives a flat middle line for a constant series", () => {
    const pts = parse(sparklinePoints([5, 5, 5, 5], 90, 30));
    expect(pts).toHaveLength(4);
    expect(pts.map(([x]) => x)).toEqual([0, 30, 60, 90]);
    expect(pts.every(([, y]) => y === 15)).toBe(true);
  });

  it("gives no line for one value or none", () => {
    expect(sparklinePoints([7], 100, 40)).toBe("");
    expect(sparklinePoints([], 100, 40)).toBe("");
  });
});
