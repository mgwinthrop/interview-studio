import { describe, expect, it } from "vitest";
import { formatPace, formatSeconds } from "../../app/lib/deliveryFormat";

// FQ-52 S2a (#190): pins the report's formatters as they were before the move out of
// DeliverySection.tsx, so the move changes nothing the report shows.

describe("formatPace", () => {
  it("rounds to whole words per minute", () => {
    expect(formatPace(141.5)).toBe("142 words per minute");
    expect(formatPace(141.4)).toBe("141 words per minute");
    expect(formatPace(0)).toBe("0 words per minute");
  });
});

describe("formatSeconds", () => {
  it("shows one decimal, singular only for exactly 1.0", () => {
    expect(formatSeconds(1)).toBe("1.0 second");
    expect(formatSeconds(0.96)).toBe("1.0 second");
    expect(formatSeconds(1.04)).toBe("1.0 second");
    expect(formatSeconds(1.25)).toBe("1.3 seconds");
    expect(formatSeconds(0)).toBe("0.0 seconds");
    expect(formatSeconds(12)).toBe("12.0 seconds");
  });
});
