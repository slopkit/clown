import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../charts/vk-flow.js';

let box;
let el;
const settle = () => Promise.resolve();
const $ = (s) => el.shadowRoot.querySelector(s);
const $$ = (s) => [...el.shadowRoot.querySelectorAll(s)];

async function mount(more = {}) {
  el = document.createElement('vk-flow');
  el.nodes = [{ id: 'build', name: 'Build', state: 'done' }, { id: 'test', name: 'Test', state: 'active', detail: 'Tester works', short: 'Tester', who: { name: 'Tester', face: 'tester' } }, { id: 'land', name: '<b>Land</b>', state: 'todo' }];
  el.edges = [{ from: 'build', to: 'test' }, { from: 'test', to: 'build', back: true, label: 'again' }, { from: 'test', to: 'land' }];
  Object.assign(el, more);
  document.body.append(el);
  await settle();
}

beforeEach(() => {
  box = { width: 900, height: 300 };
  vi.stubGlobal('ResizeObserver', class {
    constructor(f) { this.f = f; }
    observe() { this.f([{ contentRect: box }]); }
    disconnect() {}
  });
});
afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals(); });

describe('vk-flow', () => {
  it('draws the steps with their state in words, and links', async () => {
    await mount();
    expect($$('.node').map((n) => n.querySelector('small').textContent)).toEqual(['Done', 'Tester works', 'Not started']);
    expect($$('.line')).toHaveLength(3);
    expect($('.label').textContent).toBe('again');
    expect($('.node b b')).toBe(null);
  });
  it('goes from top to bottom with short words where there is little room', async () => {
    box = { width: 170, height: 500 };
    await mount();
    const [a, b] = $$('.node').map((n) => ({ x: n.style.left, y: parseFloat(n.style.top) }));
    expect(a.x).toBe(b.x);
    expect(b.y).toBeGreaterThan(a.y);
    expect($$('.node')[1].querySelector('small').textContent).toBe('Tester');
  });
  it('takes the height it needs with grow, and gives it back', async () => {
    await mount({ grow: true });
    expect(parseFloat(el.style.height)).toBeGreaterThan(90);
    el.grow = false;
    await settle();
    expect(el.style.height).toBe('');
  });
  it('selects a step, and keeps the focus on it when its state changes', async () => {
    await mount({ selectable: true });
    const seen = [];
    el.addEventListener('vk-select', (e) => seen.push(e.detail.id));
    $('[data-id="test"]').focus();
    $('[data-id="test"]').click();
    await settle();
    el.nodes = el.nodes.map((n) => ({ ...n, state: 'done' }));
    await settle();
    expect(seen).toEqual(['test']);
    expect($('[data-id="test"]').getAttribute('aria-pressed')).toBe('true');
    expect(el.shadowRoot.activeElement).toBe($('[data-id="test"]'));
  });
  it('stays where the reader moved it, until the steps are others', async () => {
    await mount({ controls: true });
    $('.in').click();
    const moved = $('.world').style.transform;
    el.nodes = el.nodes.map((n) => ({ ...n, state: 'done' }));
    await settle();
    expect($('.world').style.transform).toBe(moved);
    expect($('.fit').disabled).toBe(false);
    el.nodes = el.nodes.slice(0, 2);
    await settle();
    expect($('.fit').disabled).toBe(true);
  });
});
