import { describe, expect, it } from 'vitest';
import { clampRange, packRows, panRange, ticks, zoomRange } from '../core/vk-time-range.js';

const full = { from: 0, to: 100 };
const MINUTE = 60_000;

describe('time ranges', () => {
  it('keeps the time under the pointer in place while zooming', () => {
    expect(zoomRange(full, 0.5, 25, full, 2)).toEqual({ from: 12.5, to: 62.5 });
  });
  it('stops zooming at the shortest range and at all of it', () => {
    const near = zoomRange({ from: 10, to: 14 }, 0.01, 12, full, 2);
    expect(near.to - near.from).toBe(2);
    expect(zoomRange({ from: 10, to: 60 }, 100, 20, full, 2)).toEqual(full);
  });
  it('stops moving at the edges', () => {
    expect(panRange({ from: 80, to: 95 }, 50, full)).toEqual({ from: 85, to: 100 });
    expect(clampRange({ from: -5, to: 5 }, full, 2)).toEqual({ from: 0, to: 10 });
  });
  it('puts ticks at round times, in the zone of the reader', () => {
    const minutes = (r) => r.map((t) => t / MINUTE);
    expect(minutes(ticks({ from: 550 * MINUTE, to: 790 * MINUTE }, 480, 100))).toEqual([600, 660, 720, 780]);
    expect(minutes(ticks({ from: 550 * MINUTE, to: 790 * MINUTE }, 480, 100, 30 * MINUTE))).toEqual([570, 630, 690, 750]);
    expect(ticks({ from: 0, to: 30_000 }, 600, 90)).toEqual([0, 5000, 10_000, 15_000, 20_000, 25_000, 30_000]);
  });
  it('gives no ticks without room', () => {
    expect(ticks(full, 0, 10)).toEqual([]);
    expect(ticks({ from: 5, to: 5 }, 100, 10)).toEqual([]);
  });
  it('gives spans that overlap a row each, and one alone the full height', () => {
    expect(packRows([{ from: 0, to: 5 }, { from: 5, to: 9 }, { from: 6, to: 8 }, { from: 9, to: 12 }])).toEqual({ row: [0, 0, 1, 0], of: [1, 2, 2, 1] });
  });
});
