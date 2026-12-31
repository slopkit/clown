import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';
import '../overlay/vk-modal.js';
import '../overlay/vk-drawer.js';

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

function mount(tag) {
  const host = document.createElement(tag);
  const lightOne = button('One');
  const lightTwo = button('Two');
  host.append(lightOne, lightTwo);
  document.body.append(host);
  const close = sized(host.shadowRoot.querySelector('.close'));
  const backdrop = host.shadowRoot.querySelector('.backdrop');
  const panel = host.shadowRoot.querySelector('.panel');
  const outside = document.createElement('button');
  outside.textContent = 'Outside';
  document.body.append(outside);
  outside.focus();
  return { host, lightOne, lightTwo, close, backdrop, panel, outside };
}

function recordEvents(host) {
  const log = [];
  for (const name of ['vk-open', 'vk-close']) {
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

function pressEscape() {
  document.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  }));
}

function pressTab(shiftKey = false) {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(event);
  return event;
}

function click(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
}

function endCloseAnimation(host) {
  for (const el of host.shadowRoot.querySelectorAll('.backdrop, .panel')) {
    el.dispatchEvent(new Event('animationend'));
  }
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

for (const tag of ['vk-modal', 'vk-drawer']) {
  describe(tag, () => {
    it('opens from a connected open attribute without events', () => {
      const host = document.createElement(tag);
      host.setAttribute('open', '');
      const events = recordEvents(host);
      document.body.append(host);
      const close = sized(host.shadowRoot.querySelector('.close'));
      const lightOne = button('One');
      host.append(lightOne);

      expect(document.body.style.overflow).toBe('hidden');
      expect(isScrollLocked(host)).toBe(true);
      expect(inside(host)).toBeNull();
      expect(events).toEqual([]);

      flushFrame();
      expect(inside(host)).toBe(close);
      expect(events).toEqual([]);
    });

    it('opens when the open attribute is set and emits no vk-open', () => {
      const { host, close, panel } = mount(tag);
      const events = recordEvents(host);

      host.setAttribute('open', '');

      expect(host.hasAttribute('open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      expect(isScrollLocked(host)).toBe(true);
      expect(events).toEqual([]);
      expect(inside(host)).toBeNull();

      flushFrame();
      expect(inside(host)).toBe(close);
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(events).toEqual([]);
    });

    it('shows once with vk-open after focus save and scroll lock but before focus moves', () => {
      const { host, close, outside } = mount(tag);
      const events = recordEvents(host);

      host.show();
      expect(host.open).toBe(true);
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        name: 'vk-open',
        detail: {},
        open: true,
        closing: false,
        overflow: 'hidden',
        active: outside,
      });
      expect(inside(host)).toBeNull();

      host.show();
      expect(events).toHaveLength(1);

      flushFrame();
      expect(inside(host)).toBe(close);
      expect(events).toHaveLength(1);
    });

    const closeTriggers = [
      ['Escape', (f) => pressEscape()],
      ['a backdrop click', (f) => click(f.backdrop)],
      ['a close button click', (f) => click(f.close)],
      ['close()', (f) => f.host.close()],
    ];

    for (const [label, trigger] of closeTriggers) {
      it(`closes on ${label} with animation, events after restore, and the same panel node`, () => {
        const fixture = mount(tag);
        const { host, panel, outside } = fixture;
        const events = recordEvents(host);
        host.show();
        flushFrame();
        expect(inside(host)).toBe(fixture.close);

        trigger(fixture);

        expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
        expect(host.hasAttribute('open')).toBe(true);
        expect(document.body.style.overflow).toBe('hidden');
        expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
        expect(events).toHaveLength(1);

        endCloseAnimation(host);

        expect(host.hasAttribute('open')).toBe(false);
        expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
        expect(document.body.style.overflow).toBe('');
        expect(isScrollLocked(host)).toBe(false);
        expect(document.activeElement).toBe(outside);
        expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
        expect(events).toHaveLength(2);
        expect(events[1]).toMatchObject({
          name: 'vk-close',
          detail: {},
          open: false,
          closing: false,
          overflow: '',
          active: outside,
        });

        vi.advanceTimersByTime(500);
        expect(events).toHaveLength(2);
      });
    }

    it('finishes the close on the 400 ms fallback timer', () => {
      const { host, outside } = mount(tag);
      const events = recordEvents(host);
      host.show();
      flushFrame();

      host.close();
      vi.advanceTimersByTime(399);
      expect(host.hasAttribute('open')).toBe(true);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(events).toHaveLength(1);

      vi.advanceTimersByTime(1);
      expect(host.hasAttribute('open')).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(document.body.style.overflow).toBe('');
      expect(document.activeElement).toBe(outside);
      expect(events).toHaveLength(2);
      expect(events[1].name).toBe('vk-close');
    });

    it('ignores further close attempts, Tab and show while closing', () => {
      const { host, close, backdrop, lightTwo } = mount(tag);
      const events = recordEvents(host);
      host.show();
      flushFrame();
      lightTwo.focus();

      host.close();
      host.close();
      pressEscape();
      click(backdrop);
      click(close);
      const tab = pressTab();
      expect(tab.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(lightTwo);
      host.show();

      expect(host.hasAttribute('open')).toBe(true);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(events).toHaveLength(1);

      endCloseAnimation(host);
      expect(events).toHaveLength(2);
      vi.advanceTimersByTime(500);
      expect(events).toHaveLength(2);
    });

    it('clears open and data-closing in the same turn under reduced motion', () => {
      reducedMotion = true;
      const { host, outside } = mount(tag);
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
      expect(events).toHaveLength(2);
      expect(events[1]).toMatchObject({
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
      const { host, close, lightOne, lightTwo } = mount(tag);
      host.show();
      flushFrame();
      expect(inside(host)).toBe(close);

      lightTwo.focus();
      const forward = pressTab();
      expect(forward.defaultPrevented).toBe(true);
      expect(inside(host)).toBe(close);

      const backward = pressTab(true);
      expect(backward.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(lightTwo);

      lightOne.focus();
      const middle = pressTab();
      expect(middle.defaultPrevented).toBe(false);
    });

    it('does not close when the click is inside the panel', () => {
      const { host, panel } = mount(tag);
      const events = recordEvents(host);
      host.show();
      flushFrame();

      click(panel);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(events).toHaveLength(1);
    });

    it('unlocks scroll and removes listeners on disconnect', () => {
      const { host } = mount(tag);
      const events = recordEvents(host);
      host.show();
      flushFrame();
      expect(isScrollLocked(host)).toBe(true);

      host.remove();

      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      pressEscape();
      expect(host.hasAttribute('open')).toBe(true);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(events).toHaveLength(1);
    });
  });
}
