import { describe, expect, it } from "vitest";
import {
  clamp,
  computeMarks,
  computeWindow,
  percent,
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
});
