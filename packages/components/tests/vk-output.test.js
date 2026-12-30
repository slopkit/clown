import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../feedback/vk-output.js';

let frames;
const paint = () => { const now = frames; frames = []; for (const f of now) f(); };

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f) => frames.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => { frames = []; });
});
afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals(); });

function mount(html = '<vk-output empty="Nothing yet."></vk-output>') {
  document.body.innerHTML = html;
  const el = document.querySelector('vk-output');
  const out = el.shadowRoot.querySelector('.out');
  // jsdom has no layout: 20 px a line in a box of 100.
  const box = { top: 0 };
  Object.defineProperties(out, {
    scrollHeight: { get: () => el.shadowRoot.querySelectorAll('.line').length * 20 },
    clientHeight: { get: () => 100 },
    scrollTop: { get: () => box.top, set: (v) => { box.top = v; } },
  });
  const read = (y) => { box.top = y; out.dispatchEvent(new Event('scroll')); };
  return { el, out, read, $: (s) => el.shadowRoot.querySelector(s), lines: () => [...el.shadowRoot.querySelectorAll('.line')].map((l) => l.textContent) };
}

describe('vk-output', () => {
  it('says that there is nothing, until there is', () => {
    const { el, $, lines } = mount();
    expect($('.empty').hidden).toBe(false);
    expect($('.empty').textContent).toBe('Nothing yet.');
    el.write('one\n');
    paint();
    expect($('.empty').hidden).toBe(true);
    expect(lines()).toEqual(['one']);
  });
  it('goes on in the last line and leaves the ones before alone', () => {
    const { el, $, lines } = mount();
    el.write('one\ntw');
    paint();
    const first = $('.line');
    el.write('o\n10%');
    paint();
    el.write('\r100%\n');
    paint();
    expect(lines()).toEqual(['one', 'two', '100%']);
    expect($('.line')).toBe(first);
  });
  it('writes text, never markup', () => {
    const { el, $, lines } = mount();
    el.write('\x1b[31m<img src=x onerror=alert(1)>');
    paint();
    expect($('.line img')).toBe(null);
    expect($('.line .red').textContent).toBe('<img src=x onerror=alert(1)>');
    expect(lines()).toHaveLength(1);
  });
  it('drops old lines from the screen too', () => {
    const { el, lines } = mount('<vk-output max-lines="10"></vk-output>');
    for (let i = 0; i < 25; i++) { el.write(`line ${i}\n`); if (i % 3 === 0) paint(); }
    paint();
    expect(lines().at(-1)).toBe('line 24');
    expect(lines()[0]).toBe(`line ${el.dropped}`);
    expect(new Set(lines()).size).toBe(lines().length);
  });
  it('stays at the end until the reader scrolls up, and goes back on request', () => {
    const { el, out, read, $ } = mount();
    const seen = [];
    el.addEventListener('vk-follow', (e) => seen.push(e.detail.following));
    el.write('x\n'.repeat(20));
    paint();
    expect(out.scrollTop).toBe(400);
    expect($('.end').hidden).toBe(true);
    read(100);
    el.write('y\n');
    paint();
    expect(out.scrollTop).toBe(100);
    $('.end').click();
    expect(out.scrollTop).toBe(420);
    expect(seen).toEqual([false, true]);
  });
  it('takes the text in it as the beginning, and not what is in a slot', () => {
    const { lines } = mount('<vk-output>\none\ntwo\n<span slot="note">Connected</span></vk-output>');
    expect(lines()).toEqual(['one', 'two']);
  });
  it('starts again after clear', () => {
    const { el, $, lines } = mount();
    el.write('one\n');
    paint();
    el.clear();
    expect($('.empty').hidden).toBe(false);
    el.write('two\n');
    paint();
    expect(lines()).toEqual(['two']);
  });
});
