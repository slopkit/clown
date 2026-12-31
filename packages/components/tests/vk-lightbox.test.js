import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';
import '../media/vk-lightbox.js';

const ITEMS = [
  { src: '/photos/one.jpg', alt: 'One', caption: 'First' },
  { src: '/photos/two.jpg', alt: 'Two', caption: 'Second' },
];
const TWO = JSON.stringify(ITEMS);
const ONE = JSON.stringify([{ src: '/photos/only.jpg', alt: 'Only', caption: 'Only one' }]);

let reducedMotion = false;
let frames = [];

function sized(el) {
  Object.defineProperty(el, 'offsetWidth', { value: 10, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { value: 10, configurable: true });
  return el;
}

function button(label) {
  const el = document.createElement('button');
  el.textContent = label;
  return sized(el);
}

function flushFrame() {
  const queued = frames;
  frames = [];
  for (const cb of queued) cb(0);
}

function mount({ open = false, items = TWO, size = true } = {}) {
  const outside = button('Outside');
  document.body.append(outside);
  outside.focus();

  const host = document.createElement('vk-lightbox');
  host.setAttribute('items', items);
  if (open) host.setAttribute('open', '');
  const lightOne = size ? button('Light one') : document.createElement('button');
  const lightTwo = size ? button('Light two') : document.createElement('button');
  host.append(lightOne, lightTwo);
  document.body.append(host);

  const shadow = host.shadowRoot;
  const close = shadow.querySelector('.close');
  const prev = shadow.querySelector('.nav-prev');
  const next = shadow.querySelector('.nav-next');
  const backdrop = shadow.querySelector('.backdrop');
  const stage = shadow.querySelector('.stage');
  const photo = shadow.querySelector('.photo');
  const caption = shadow.querySelector('.caption');
  if (size) {
    sized(close);
    sized(prev);
    sized(next);
  }
  return {
    host, lightOne, lightTwo, close, prev, next,
    backdrop, stage, photo, caption, outside,
  };
}

function recordEvents(host) {
  const log = [];
  for (const name of ['vk-open', 'vk-close', 'vk-change']) {
    host.addEventListener(name, (event) => {
      log.push({
        name,
        detail: event.detail,
        open: host.hasAttribute('open'),
        closing: host.hasAttribute(CLOSING_ATTR),
        overflow: document.body.style.overflow,
        active: document.activeElement,
      });
    });
  }
  return log;
}

function pressKey(key, { target = document, shiftKey = false } = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    shiftKey,
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  target.dispatchEvent(event);
  return event;
}

function click(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
}

function endClose(host) {
  const backdrop = host.shadowRoot.querySelector('.backdrop');
  const stage = host.shadowRoot.querySelector('.stage');
  backdrop.dispatchEvent(new Event('animationend'));
  stage.dispatchEvent(new Event('animationend'));
}

function inside(host) {
  return host.shadowRoot.activeElement;
}

beforeEach(() => {
  reducedMotion = false;
  frames = [];
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query) => ({
    matches: reducedMotion && /prefers-reduced-motion/.test(query),
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal('requestAnimationFrame', (cb) => {
    frames.push(cb);
    return frames.length;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  document.body.style.overflow = '';
  frames = [];
});

describe('vk-lightbox', () => {
  it('opens from a connected open attribute without vk-open', () => {
    const { host, close, outside } = mount({ open: true });
    const events = recordEvents(host);

    expect(host.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(events).toEqual([]);

    flushFrame();
    expect(inside(host)).toBe(close);
    expect(events).toEqual([]);

    host.close();
    endClose(host);
    expect(document.activeElement).toBe(outside);
  });

  it('opens when the open attribute is set and emits no vk-open', () => {
    const { host, close } = mount();
    const events = recordEvents(host);

    host.setAttribute('open', '');

    expect(host.hasAttribute('open')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(events).toEqual([]);
    expect(inside(host)).toBeNull();

    flushFrame();
    expect(inside(host)).toBe(close);
    expect(events).toEqual([]);
  });

  it('shows once without vk-open, locks scroll, and focuses .close after a frame', () => {
    const { host, close, outside } = mount();
    const events = recordEvents(host);

    host.show();

    expect(host.open).toBe(true);
    expect(events).toEqual([]);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(document.activeElement).toBe(outside);

    host.show();
    flushFrame();
    expect(inside(host)).toBe(close);
    expect(frames).toEqual([]);
    expect(events).toEqual([]);
  });

  it('refreshes the slide on show after an index change while disconnected', () => {
    const { host, photo, caption } = mount();
    host.remove();
    host.setAttribute('index', '1');
    document.body.append(host);

    expect(photo.getAttribute('src')).toBe('/photos/one.jpg');
    const events = recordEvents(host);
    host.show();

    expect(photo.getAttribute('src')).toBe('/photos/two.jpg');
    expect(photo.getAttribute('alt')).toBe('Two');
    expect(caption.textContent).toBe('Second');
    expect(events).toEqual([]);
  });

  it('refreshes the slide and hidden nav buttons on attribute open', () => {
    const { host, photo, caption, prev, next } = mount();
    host.remove();
    host.setAttribute('items', ONE);
    host.setAttribute('index', '0');
    document.body.append(host);

    const events = recordEvents(host);
    host.setAttribute('open', '');

    expect(photo.getAttribute('src')).toBe('/photos/only.jpg');
    expect(photo.getAttribute('alt')).toBe('Only');
    expect(caption.textContent).toBe('Only one');
    expect(prev.hidden).toBe(true);
    expect(next.hidden).toBe(true);
    expect(events).toEqual([]);
  });

  it('falls back to .stage when no focusable is sized', () => {
    const { host, stage } = mount({ size: false });

    host.show();
    flushFrame();

    expect(inside(host)).toBe(stage);
  });

  const closeTriggers = [
    ['Escape', (f) => pressKey('Escape')],
    ['a backdrop click', (f) => click(f.backdrop)],
    ['a close button click', (f) => click(f.close)],
    ['close()', (f) => f.host.close()],
  ];

  for (const [label, trigger] of closeTriggers) {
    it(`closes on ${label} with animation, vk-close after restore`, () => {
      const fixture = mount();
      const { host, outside } = fixture;
      const events = recordEvents(host);
      host.show();
      flushFrame();
      expect(inside(host)).toBe(fixture.close);

      trigger(fixture);

      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(host.hasAttribute('open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      expect(isScrollLocked(host)).toBe(true);
      expect(events).toEqual([]);

      host.shadowRoot.querySelector('.backdrop').dispatchEvent(new Event('animationend'));
      expect(host.hasAttribute('open')).toBe(true);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(events).toEqual([]);

      host.shadowRoot.querySelector('.stage').dispatchEvent(new Event('animationend'));

      expect(host.hasAttribute('open')).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      expect(document.activeElement).toBe(outside);
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        name: 'vk-close',
        detail: {},
        open: false,
        closing: false,
        overflow: '',
        active: outside,
      });

      vi.advanceTimersByTime(500);
      expect(events).toHaveLength(1);
    });
  }

  it('finishes the close on the 400 ms fallback timer', () => {
    const { host, outside } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();

    host.close();
    vi.advanceTimersByTime(399);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe('vk-close');
  });

  it('ignores close attempts, keys, clicks, and show while closing', () => {
    const { host, close, backdrop, lightTwo } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();
    lightTwo.focus();

    host.close();
    host.close();
    const escape = pressKey('Escape', { target: lightTwo });
    const left = pressKey('ArrowLeft', { target: lightTwo });
    const right = pressKey('ArrowRight', { target: lightTwo });
    const tab = pressKey('Tab', { target: lightTwo });
    click(backdrop);
    click(close);
    click(host.shadowRoot.querySelector('.nav-prev'));
    click(host.shadowRoot.querySelector('.nav-next'));
    host.show();

    expect(escape.defaultPrevented).toBe(false);
    expect(left.defaultPrevented).toBe(false);
    expect(right.defaultPrevented).toBe(false);
    expect(tab.defaultPrevented).toBe(false);
    expect(host.index).toBe(0);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events).toEqual([]);

    endClose(host);
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe('vk-close');
    vi.advanceTimersByTime(500);
    expect(events).toHaveLength(1);
  });

  it('clears open and data-closing in the same turn under reduced motion', () => {
    reducedMotion = true;
    const { host, outside } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();

    const changes = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changes.push([record.attributeName, host.hasAttribute(record.attributeName)]);
    });
    observer.observe(host, { attributes: true });
    host.close();
    changes.push(...observer.takeRecords().map((r) => [r.attributeName, host.hasAttribute(r.attributeName)]));
    observer.disconnect();

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      name: 'vk-close',
      detail: {},
      open: false,
      closing: false,
      overflow: '',
      active: outside,
    });
    expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);
  });

  it('traps Tab across shadow and light focusables and wraps at both ends', () => {
    const { host, close, lightOne, lightTwo } = mount();
    host.show();
    flushFrame();
    expect(inside(host)).toBe(close);

    lightTwo.focus();
    const forward = pressKey('Tab', { target: lightTwo });
    expect(forward.defaultPrevented).toBe(true);
    expect(inside(host)).toBe(close);

    const backward = pressKey('Tab', { target: close, shiftKey: true });
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(lightTwo);

    lightOne.focus();
    const middle = pressKey('Tab', { target: lightOne });
    expect(middle.defaultPrevented).toBe(false);
  });

  it('stops Escape at the document and lets arrows bubble with their default prevented', () => {
    const { host, lightOne } = mount();
    host.show();
    flushFrame();
    const atBody = [];
    const atWindow = [];
    const record = (list) => (event) => list.push({
      key: event.key,
      defaultPrevented: event.defaultPrevented,
    });
    const bodyListener = record(atBody);
    const windowListener = record(atWindow);
    document.body.addEventListener('keydown', bodyListener);
    window.addEventListener('keydown', windowListener);

    const escape = pressKey('Escape', { target: lightOne });
    expect(escape.defaultPrevented).toBe(false);
    expect(atBody).toEqual([{ key: 'Escape', defaultPrevented: false }]);
    expect(atWindow).toEqual([]);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);

    atBody.length = 0;
    atWindow.length = 0;
    host.show();
    flushFrame();
    const right = pressKey('ArrowRight', { target: lightOne });
    expect(right.defaultPrevented).toBe(true);
    expect(atBody).toEqual([{ key: 'ArrowRight', defaultPrevented: false }]);
    expect(atWindow).toEqual([{ key: 'ArrowRight', defaultPrevented: true }]);

    document.body.removeEventListener('keydown', bodyListener);
    window.removeEventListener('keydown', windowListener);
  });

  it('does nothing and does not stop or prevent keys while closed', () => {
    const { host, lightOne, backdrop } = mount();
    const events = recordEvents(host);
    let reachedWindow = 0;
    const onWindow = () => { reachedWindow += 1; };
    window.addEventListener('keydown', onWindow);

    const escape = pressKey('Escape', { target: lightOne });
    const left = pressKey('ArrowLeft', { target: lightOne });
    const right = pressKey('ArrowRight', { target: lightOne });
    const tab = pressKey('Tab', { target: lightOne });
    click(backdrop);

    window.removeEventListener('keydown', onWindow);
    expect(escape.defaultPrevented).toBe(false);
    expect(left.defaultPrevented).toBe(false);
    expect(right.defaultPrevented).toBe(false);
    expect(tab.defaultPrevented).toBe(false);
    expect(reachedWindow).toBe(4);
    expect(host.index).toBe(0);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toEqual([]);
  });

  it('navigates with ArrowLeft and ArrowRight while open and emits vk-change', () => {
    const { host, photo, caption, outside } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();

    const forward = pressKey('ArrowRight');
    expect(forward.defaultPrevented).toBe(true);
    expect(host.index).toBe(1);
    expect(photo.getAttribute('src')).toBe('/photos/two.jpg');
    expect(caption.textContent).toBe('Second');
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe('vk-change');
    expect(events[0].detail).toEqual({ index: 1, item: ITEMS[1] });

    const wraps = pressKey('ArrowRight');
    expect(wraps.defaultPrevented).toBe(true);
    expect(host.index).toBe(0);
    expect(events).toHaveLength(2);
    expect(events[1].detail).toEqual({ index: 0, item: ITEMS[0] });

    const back = pressKey('ArrowLeft');
    expect(back.defaultPrevented).toBe(true);
    expect(host.index).toBe(1);
    expect(photo.getAttribute('src')).toBe('/photos/two.jpg');
    expect(events).toHaveLength(3);
    expect(events[2].detail).toEqual({ index: 1, item: ITEMS[1] });

    host.close();
    endClose(host);
    expect(document.activeElement).toBe(outside);
    expect(events[3]).toMatchObject({ name: 'vk-close', open: false });
  });

  it('prevents the arrow default but does not navigate with a single item', () => {
    const { host } = mount({ items: ONE });
    const events = recordEvents(host);
    host.show();
    flushFrame();

    const right = pressKey('ArrowRight');
    expect(right.defaultPrevented).toBe(true);
    expect(host.index).toBe(0);
    expect(events).toEqual([]);
  });

  it('navigates on nav button clicks without closing', () => {
    const { host, prev, next, photo } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();
    host.setAttribute('index', '1');
    events.length = 0;

    click(prev);
    expect(host.index).toBe(0);
    expect(photo.getAttribute('src')).toBe('/photos/one.jpg');
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ name: 'vk-change', detail: { index: 0, item: ITEMS[0] } });

    click(next);
    expect(host.index).toBe(1);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toHaveLength(2);
  });

  it('does not close when the click is inside the stage', () => {
    const { host, stage, photo } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();

    click(stage);
    click(photo);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toEqual([]);
  });

  it('does nothing on close() and backdrop click while closed', () => {
    const { host, backdrop } = mount();
    const events = recordEvents(host);

    host.close();
    click(backdrop);

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toEqual([]);
  });

  it('keeps the saved focus across a repeated show', () => {
    const { host, outside } = mount();
    host.show();
    flushFrame();
    host.show();
    flushFrame();

    host.close();
    endClose(host);
    expect(document.activeElement).toBe(outside);
  });

  it('keeps the saved focus when open is toggled off and on while closing', () => {
    const { host, outside } = mount();
    host.show();
    flushFrame();

    host.close();
    host.removeAttribute('open');
    host.show();
    endClose(host);

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it('closes after items re-renders the shadow tree', () => {
    const { host, outside } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();

    host.setAttribute('items', JSON.stringify([
      { src: '/photos/new-a.jpg', alt: 'New A', caption: 'New first' },
      { src: '/photos/new-b.jpg', alt: 'New B', caption: 'New second' },
    ]));
    const newClose = host.shadowRoot.querySelector('.close');
    expect(newClose).not.toBeNull();

    click(sized(newClose));
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(events.find((event) => event.name === 'vk-close')).toBeTruthy();
  });

  it('closes on Escape after items re-renders the shadow tree', () => {
    const { host, outside } = mount();
    host.show();
    flushFrame();

    host.setAttribute('items', TWO);
    pressKey('Escape');
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it('unlocks scroll and removes listeners on disconnect', () => {
    const { host, close, outside } = mount();
    const events = recordEvents(host);
    host.show();
    flushFrame();
    expect(isScrollLocked(host)).toBe(true);

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    pressKey('Escape');
    click(close);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toEqual([]);
  });
});
