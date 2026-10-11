import { describe, expect, it } from "vitest";
import {
  clamp,
  computeMarks,
  computeWindow,
  percent,
  scrubFraction,
} from "../src/v2/minimap.js";

describe("minimap math", () => {
  it("returns zero for a non-positive total", () => {
    expect(percent(10, 0)).toBe(0);
    expect(percent(10, -5)).toBe(0);
  });

  it("computes mark positions as a percentage of scroll height", () => {
    const marks = computeMarks(
      ["a", "b", "c"],
      new Map([
        ["a", 0],
        ["b", 200],
        ["c", 800],
      ]),
      1000,
    );
    expect(marks).toEqual([
      { id: "a", y: 0 },
      { id: "b", y: 20 },
      { id: "c", y: 80 },
    ]);
  });

  it("computes the viewport window", () => {
    expect(computeWindow(250, 500, 1000)).toEqual({ top: 25, h: 50 });
  });

  it("clamps values into range", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
  });

  it("maps a pointer y to a scrub fraction", () => {
    const rect = { top: 100, height: 200 };
    expect(scrubFraction(100, rect)).toBe(0);
    expect(scrubFraction(200, rect)).toBe(0.5);
    expect(scrubFraction(300, rect)).toBe(1);
  });

  it("clamps the scrub fraction at both ends", () => {
    const rect = { top: 100, height: 200 };
    expect(scrubFraction(50, rect)).toBe(0);
    expect(scrubFraction(400, rect)).toBe(1);
  });

  it("returns zero for a zero-height rect", () => {
    expect(scrubFraction(150, { top: 100, height: 0 })).toBe(0);
    expect(scrubFraction(150, { top: 100, height: -10 })).toBe(0);
  });
});
