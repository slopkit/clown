export type MinimapMark = { id: string; y: number };
export type MinimapWindow = { top: number; h: number };

export function percent(offset: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return (offset / total) * 100;
}

export function computeMarks(
  ids: string[],
  offsets: Map<string, number>,
  total: number,
): MinimapMark[] {
  return ids.map((id) => ({ id, y: percent(offsets.get(id) ?? 0, total) }));
}

export function computeWindow(
  scrollTop: number,
  clientHeight: number,
  total: number,
): MinimapWindow {
  return {
    top: percent(scrollTop, total),
    h: percent(clientHeight, total),
  };
}

export function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

/** Scroll fraction (0–1) for a pointer y inside a track rect. */
export function scrubFraction(
  clientY: number,
  rect: { top: number; height: number },
): number {
  if (!Number.isFinite(rect.height) || rect.height <= 0) return 0;
  return clamp((clientY - rect.top) / rect.height, 0, 1);
}
