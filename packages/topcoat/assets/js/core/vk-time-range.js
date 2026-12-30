/**
 * Zoom and scroll over one axis, the way a video editor does it, and the ticks
 * and rows that go with it. Times are milliseconds. Used by `vk-time-bar`.
 *
 * @typedef {{ from: number, to: number }} TimeRange
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const STEPS = [
  ...[1, 2, 5, 10, 15, 30].map((n) => n * SECOND),
  ...[1, 2, 5, 10, 15, 30].map((n) => n * MINUTE),
  ...[1, 2, 4, 8].map((n) => n * HOUR),
  ...[1, 2, 7, 28].map((n) => n * DAY),
];

/** @param {TimeRange} r */
export const span = (r) => r.to - r.from;

/**
 * Keep `r` inside `full`, no shorter than `min`.
 * @param {TimeRange} r @param {TimeRange} full @param {number} min
 * @returns {TimeRange}
 */
export function clampRange(r, full, min) {
  const width = Math.min(Math.max(span(r), Math.min(min, span(full))), span(full));
  const from = Math.min(Math.max(r.from, full.from), full.to - width);
  return { from, to: from + width };
}

/**
 * Zoom by `factor` (below 1 zooms in), so that the time at `anchor` stays where it is.
 * @param {TimeRange} r @param {number} factor @param {number} anchor @param {TimeRange} full @param {number} min
 */
export function zoomRange(r, factor, anchor, full, min) {
  const width = Math.min(Math.max(span(r) * factor, min), span(full));
  const share = span(r) === 0 ? 0.5 : (anchor - r.from) / span(r);
  const from = anchor - width * share;
  return clampRange({ from, to: from + width }, full, min);
}

/** @param {TimeRange} r @param {number} by @param {TimeRange} full */
export function panRange(r, by, full) {
  return clampRange({ from: r.from + by, to: r.to + by }, full, 0);
}

/**
 * Round times, at least `gap` pixels apart.
 * @param {TimeRange} r @param {number} width in pixels @param {number} gap in pixels
 * @param {number} [zone] how far local time is ahead of UTC, in milliseconds
 */
export function ticks(r, width, gap, zone = 0) {
  if (!(width > 0) || !(span(r) > 0)) return [];
  const step = STEPS.find((s) => (s / span(r)) * width >= gap) ?? STEPS[STEPS.length - 1];
  const out = [];
  for (let t = Math.ceil((r.from + zone) / step) * step - zone; t <= r.to; t += step) out.push(t);
  return out;
}

/**
 * Give overlapping spans separate rows, as few as possible.
 * @param {readonly TimeRange[]} spans
 * @returns {{ row: number[], of: number[] }} `of` is how many rows a span shares its time with
 */
export function packRows(spans) {
  const row = new Array(spans.length);
  const of = new Array(spans.length);
  let ends = [];
  let group = [];
  const close = () => {
    for (const i of group) of[i] = ends.length;
    ends = [];
    group = [];
  };
  for (const i of spans.map((_, n) => n).sort((a, b) => spans[a].from - spans[b].from)) {
    const s = spans[i];
    if (ends.every((end) => end <= s.from)) close();
    group.push(i);
    let r = ends.findIndex((end) => end <= s.from);
    if (r < 0) r = ends.length;
    ends[r] = s.to;
    row[i] = r;
  }
  close();
  return { row, of };
}
