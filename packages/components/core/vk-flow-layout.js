/**
 * Lays steps out in layers, left to right or top to bottom. Used by `vk-flow`.
 *
 * @typedef {{ x: number, y: number }} FlowPoint
 * @typedef {{ from: string, to: string, back?: boolean }} FlowLink `back` goes to an earlier step
 * @typedef {{ w: number, h: number, gapMain: number, gapCross: number, loop?: number }} FlowSize
 */

/**
 * The longest path to each step from a start, leaving out links that go back.
 * @param {readonly { id: string }[]} nodes @param {readonly FlowLink[]} edges
 * @returns {Map<string, number>}
 */
export function layers(nodes, edges) {
  const depth = new Map(nodes.map((n) => [n.id, 0]));
  const forward = edges.filter((e) => !e.back && depth.has(e.from) && depth.has(e.to));
  // As many rounds as there are steps is enough, and it ends when the links make a circle.
  for (let i = 0; i < nodes.length; i++) {
    let moved = false;
    for (const e of forward) {
      const next = depth.get(e.from) + 1;
      if (next > depth.get(e.to) && next < nodes.length) {
        depth.set(e.to, next);
        moved = true;
      }
    }
    if (!moved) break;
  }
  return depth;
}

/**
 * @template {FlowLink} E
 * @param {readonly { id: string }[]} nodes @param {readonly E[]} edges
 * @param {boolean} across left to right, or else top to bottom
 * @param {FlowSize} s
 * @returns {{ nodes: { id: string, x: number, y: number }[], lines: { edge: E, path: string, label: FlowPoint }[], width: number, height: number }}
 */
export function layout(nodes, edges, across, s) {
  const rows = new Map();
  for (const [id, d] of layers(nodes, edges)) rows.set(d, [...(rows.get(d) ?? []), id]);
  const most = Math.max(1, ...[...rows.values()].map((r) => r.length));
  const main = across ? s.w : s.h;
  const cross = across ? s.h : s.w;
  const loops = edges.some((e) => e.back) ? (across ? 40 : s.loop ?? 84) : 0;
  const full = most * cross + (most - 1) * s.gapCross;
  const at = new Map();
  for (const [d, ids] of rows) {
    const used = ids.length * cross + (ids.length - 1) * s.gapCross;
    ids.forEach((id, i) => {
      const m = d * (main + s.gapMain);
      const c = loops + (full - used) / 2 + i * (cross + s.gapCross);
      at.set(id, across ? { x: m, y: c } : { x: c, y: m });
    });
  }
  const last = Math.max(0, ...rows.keys());
  const length = (last + 1) * main + last * s.gapMain;

  const lines = [];
  for (const edge of edges) {
    const a = at.get(edge.from);
    const b = at.get(edge.to);
    if (!a || !b) continue;
    if (edge.back) {
      // Leaves and enters on the outer side, so it never crosses a step.
      if (across) {
        const x1 = a.x + s.w / 2;
        const x2 = b.x + s.w / 2;
        const out = Math.min(a.y, b.y) - 30;
        lines.push({ edge, path: `M${x1} ${a.y}V${out}H${x2}V${b.y}`, label: { x: (x1 + x2) / 2, y: out } });
      } else {
        const y1 = a.y + s.h / 2;
        const y2 = b.y + s.h / 2;
        const out = Math.min(a.x, b.x) - 30;
        lines.push({ edge, path: `M${a.x} ${y1}H${out}V${y2}H${b.x}`, label: { x: out, y: (y1 + y2) / 2 } });
      }
    } else if (across) {
      const x1 = a.x + s.w;
      const y1 = a.y + s.h / 2;
      const y2 = b.y + s.h / 2;
      const mid = b.x - s.gapMain / 2;
      lines.push({ edge, path: `M${x1} ${y1}H${mid}V${y2}H${b.x}`, label: { x: mid, y: (y1 + y2) / 2 } });
    } else {
      const x1 = a.x + s.w / 2;
      const x2 = b.x + s.w / 2;
      const y1 = a.y + s.h;
      const mid = b.y - s.gapMain / 2;
      lines.push({ edge, path: `M${x1} ${y1}V${mid}H${x2}V${b.y}`, label: { x: (x1 + x2) / 2, y: mid } });
    }
  }
  return {
    nodes: [...at].map(([id, p]) => ({ id, ...p })),
    lines,
    width: across ? length : full + loops,
    height: across ? full + loops : length,
  };
}
