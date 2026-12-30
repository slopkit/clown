import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../data-display/vk-time-bar.js';

const WIDTH = 1000;
const MIN = 60_000;
const START = Date.UTC(2026, 0, 5, 9);
const at = (minutes) => START + minutes * MIN;
const settle = () => Promise.resolve();
let el;
let events;

beforeEach(async () => {
  vi.stubGlobal('ResizeObserver', class {
    constructor(f) { this.f = f; }
    observe() { this.f([{ contentRect: { width: WIDTH, height: 36 } }]); }
    disconnect() {}
  });
  Element.prototype.setPointerCapture ??= () => {};
  el = document.createElement('vk-time-bar');
  el.lanes = [{ id: 'build', name: 'Build' }, { id: 'test', name: 'Test' }, { id: 'land', name: 'Land' }];
  el.spans = [
    { lane: 'build', from: at(0), to: at(50), state: 'active', label: 'Build', info: 'Build ran 50 min', who: { name: 'Builder', face: 'builder' } },
    { lane: 'test', from: at(50), to: at(70), state: 'waiting', label: ['Test, waited for a person for 20 minutes', 'Test'], laneLabel: '20 min', info: 'Test waited' },
    { lane: 'build', from: at(70), to: null, state: 'queued', label: 'Build 2', info: 'In a queue' },
  ];
  el.start = at(0);
  el.end = at(100);
  document.body.append(el);
  events = [];
  for (const type of ['vk-seek', 'vk-resize']) el.addEventListener(type, (e) => events.push([type, e.detail]));
  await settle();
});
afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals(); });

const $ = (s) => el.shadowRoot.querySelector(s);
const $$ = (s) => [...el.shadowRoot.querySelectorAll(s)];
const key = async (k, more = {}) => { $('.head').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...more })); await settle(); };
const width = (bar) => parseFloat(bar.style.width);

describe('vk-time-bar', () => {
  it('is one strip, and says in words what happened', () => {
    expect($$('.strip .bar').map((b) => b.dataset.info)).toEqual(['Build ran 50 min', 'Test waited', 'In a queue']);
    expect($$('.list li')).toHaveLength(3);
    expect($$('.lane')).toHaveLength(0);
  });
  it('draws the longest label that fits', async () => {
    expect($$('.strip .bar')[1].textContent).toBe('Test');
    el.end = at(2000);
    await settle();
    expect($$('.strip .bar')[1].textContent).toBe('');
  });
  it('has a lane for each that did something once it is tall', async () => {
    el.height = 200;
    await settle();
    expect($$('.lane .name').map((n) => n.textContent)).toEqual(['Build', 'Test']);
    expect($$('.lane')[1].querySelector('.bar').textContent).toBe('20 min');
    expect(el.height).toBeLessThan(200); // no taller than its lanes
    expect($$('.tick').length).toBeGreaterThan(2);
  });
  it('moves the playhead with the keys, and calls the end null', async () => {
    await key('ArrowLeft', { shiftKey: true });
    expect(el.at).toBe(at(90));
    expect($('.now').classList.contains('past')).toBe(true);
    await key('ArrowRight', { shiftKey: true });
    await key('Home');
    await key('End');
    expect(events.map(([, d]) => d.at)).toEqual([at(90), null, at(0), null]);
    expect($('.head').getAttribute('aria-valuetext')).toBe('Now');
  });
  it('pales what comes after the playhead', async () => {
    el.at = at(55);
    await settle();
    expect($$('.strip .bar').map((b) => b.classList.contains('later'))).toEqual([false, false, true]);
  });
  it('zooms around the playhead and back, no closer than ten steps', async () => {
    const before = width($$('.strip .bar')[0]);
    el.at = at(25);
    await key('+');
    expect(width($$('.strip .bar')[0])).toBeGreaterThan(before);
    expect($('.all').hidden).toBe(false);
    for (let i = 0; i < 30; i++) await key('+');
    expect(el._view.to - el._view.from).toBeCloseTo(10 * MIN);
    await key('0');
    expect(width($$('.strip .bar')[0])).toBeCloseTo(before);
  });
  it('goes to a mark, and keeps the focus on it while time goes on', async () => {
    el.height = 200;
    el.marks = [{ at: at(40), label: 'Plan', icon: 'file' }];
    await settle();
    $('.mark').focus();
    $('.mark').click();
    expect(events.at(-1)).toEqual(['vk-seek', { at: at(40) }]);
    el.end = at(120);
    await settle();
    expect(el.shadowRoot.activeElement).toBe($('.mark'));
  });
  it('gets taller and thin again from the keyboard', async () => {
    const size = $('.size');
    size.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(events.at(-1)).toEqual(['vk-resize', { height: 110 }]);
    size.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(events.at(-1)).toEqual(['vk-resize', { height: 36 }]);
  });
  it('takes everything as attributes too, and never as markup', async () => {
    document.body.innerHTML = `<vk-time-bar height="180" lanes='[{"id":"a","name":"<b>A</b>"}]' spans='[{"lane":"a","from":"2026-01-05T09:00Z","to":"2026-01-05T10:00Z","label":"<i>x</i>"}]'></vk-time-bar>`;
    await settle();
    el = document.querySelector('vk-time-bar');
    expect(el.start).toBe(at(0));
    expect(el.end).toBe(at(60));
    expect($('.lane b')).toBe(null);
    expect($('.name').textContent).toBe('<b>A</b>');
    expect($('.bar span').textContent).toBe('<i>x</i>');
  });
});
