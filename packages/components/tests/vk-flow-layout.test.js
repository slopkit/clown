import { describe, expect, it } from 'vitest';
import { layers, layout } from '../core/vk-flow-layout.js';

const nodes = ['plan', 'build', 'review', 'test', 'land'].map((id) => ({ id }));
const edges = [{ from: 'plan', to: 'build' }, { from: 'build', to: 'review' }, { from: 'build', to: 'test' }, { from: 'review', to: 'build', back: true }, { from: 'review', to: 'land' }, { from: 'test', to: 'land' }];
const size = { w: 100, h: 40, gapMain: 30, gapCross: 10 };

describe('flow layout', () => {
  it('puts steps that run at once in one layer, and a loop does not push them back', () => {
    expect([...layers(nodes, edges).values()]).toEqual([0, 1, 2, 2, 3]);
  });
  it('ends when the links make a circle', () => {
    const d = layers(nodes.slice(0, 2), [{ from: 'plan', to: 'build' }, { from: 'build', to: 'plan' }]);
    expect([...d.values()].every((v) => v < 2)).toBe(true);
  });
  it.each([true, false])('keeps steps apart and inside the reported size, across: %s', (across) => {
    const plan = layout(nodes, edges, across, size);
    for (const a of plan.nodes) {
      expect(a.x >= 0 && a.y >= 0 && a.x + size.w <= plan.width && a.y + size.h <= plan.height).toBe(true);
      for (const b of plan.nodes) if (a !== b) expect(Math.abs(a.x - b.x) >= size.w || Math.abs(a.y - b.y) >= size.h).toBe(true);
    }
  });
  it('leaves out links to steps that are not there', () => {
    expect(layout(nodes, [{ from: 'plan', to: 'gone' }], true, size).lines).toEqual([]);
  });
});
