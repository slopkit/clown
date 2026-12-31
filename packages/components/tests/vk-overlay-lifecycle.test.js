import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createOverlayLifecycle } from '../core/vk-overlay-lifecycle.js';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';

let reducedMotion = false;
let frames = [];
let fixtures = [];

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

class PlainOverlayHost extends HTMLElement {
  static observedAttributes = ['open'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <div class="backdrop"></div>
      <div class="panel" tabindex="-1">
        <button class="close">Close</button>
        <button class="other">Other</button>
      </div>
    `;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    this.lifecycle?.attributeChanged(this, name, oldVal, newVal);
  }
}

if (!customElements.get('test-overlay-lifecycle')) {
  customElements.define('test-overlay-lifecycle', PlainOverlayHost);
}

function setup(overrides = {}) {
  const lifecycle = createOverlayLifecycle({
    focusTarget: 'first',
    focusScope: { light: true },
    trapTab: true,
    restoreFocus: true,
    lockScroll: true,
    animated: true,
    animationSelectors: ['.backdrop', '.panel'],
    dismissOnEscape: true,
    dismissOnBackdrop: true,
    closeSelectors: ['.close'],
    events: { connect: [], attribute: [], show: ['vk-open'], close: ['vk-close'] },
    ...overrides,
  });
  const host = document.createElement('test-overlay-lifecycle');
  host.lifecycle = lifecycle;
  const light = button('Light');
  host.append(light);
  fixtures.push({ lifecycle, host });
  const outside = document.createElement('button');
  outside.textContent = 'Outside';
  document.body.append(host, outside);
  const close = sized(host.shadowRoot.querySelector('.close'));
  const other = sized(host.shadowRoot.querySelector('.other'));
  const backdrop = host.shadowRoot.querySelector('.backdrop');
  const panel = host.shadowRoot.querySelector('.panel');
  return { lifecycle, host, close, other, light, backdrop, panel, outside };
}

function record(host, names) {
  const log = [];
  for (const name of names) {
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

function endClose(host) {
  for (const el of host.shadowRoot.querySelectorAll('.backdrop, .panel')) {
    el.dispatchEvent(new Event('animationend'));
  }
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
  for (const fixture of fixtures) fixture.lifecycle.disconnect(fixture.host);
  fixtures = [];
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  document.body.style.overflow = '';
  frames = [];
});

describe('listener wiring', () => {
  it('opens from a connected open attribute, focuses after a frame and fires the connect events', () => {
    const { lifecycle, host, close, outside } = setup({ events: { connect: ['vk-connected'] } });
    const log = record(host, ['vk-connected', 'vk-open', 'vk-close']);
    host.remove();
    host.setAttribute('open', '');
    outside.focus();
    document.body.append(host);
    lifecycle.connect(host);

    expect(isScrollLocked(host)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(log).toHaveLength(1);
    expect(log[0].name).toBe('vk-connected');
    expect(log[0].overflow).toBe('');
    expect(log[0].active).toBe(outside);
    expect(host.shadowRoot.activeElement).toBeNull();

    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);
    expect(log).toHaveLength(1);
  });

  it('removes the shadow click and document keydown listeners on disconnect', () => {
    const { lifecycle, host, backdrop } = setup();
    const log = record(host, ['vk-open', 'vk-close']);
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();

    lifecycle.disconnect(host);

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    pressEscape();
    click(backdrop);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(host.hasAttribute('open')).toBe(true);
    expect(log.map((e) => e.name)).toEqual(['vk-open']);
  });

  it('resolves a listener target from a function and removes it on disconnect', () => {
    const target = new EventTarget();
    const seen = [];
    const { lifecycle, host } = setup({
      listeners: [
        { target: () => target, type: 'ping', handler: () => seen.push('ping') },
      ],
    });
    lifecycle.connect(host);
    target.dispatchEvent(new Event('ping'));
    expect(seen).toEqual(['ping']);

    lifecycle.disconnect(host);
    target.dispatchEvent(new Event('ping'));
    expect(seen).toEqual(['ping']);
  });

  it('removes configured extra listeners on disconnect', () => {
    const seen = [];
    const { lifecycle, host } = setup({
      listeners: [
        { target: 'document', type: 'click', handler: (h, e) => seen.push(e.type) },
        { target: 'shadow', type: 'custom-ping', handler: (h, e) => seen.push(e.type) },
      ],
    });
    lifecycle.connect(host);
    const inner = host.shadowRoot.querySelector('.panel');
    inner.dispatchEvent(new Event('custom-ping', { bubbles: true }));
    document.dispatchEvent(new MouseEvent('click'));
    expect(seen).toEqual(['custom-ping', 'click']);

    lifecycle.disconnect(host);
    inner.dispatchEvent(new Event('custom-ping', { bubbles: true }));
    document.dispatchEvent(new MouseEvent('click'));
    expect(seen).toEqual(['custom-ping', 'click']);
  });
});

describe('open attribute paths', () => {
  it('opens on an open attribute change without events, and animates close on removal', () => {
    const { lifecycle, host, close, panel, outside } = setup();
    const log = record(host, ['vk-open', 'vk-close']);
    lifecycle.connect(host);
    outside.focus();

    host.setAttribute('open', '');
    expect(isScrollLocked(host)).toBe(true);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);
    expect(log).toEqual([]);

    host.removeAttribute('open');
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(host.hasAttribute('open')).toBe(true);
    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
    expect(document.activeElement).toBe(outside);
    expect(document.body.style.overflow).toBe('');
    expect(log.map((e) => e.name)).toEqual(['vk-close']);
  });

  it('emits the configured attribute event on an attribute open', () => {
    const { lifecycle, host } = setup({ events: { attribute: ['vk-attribute'] } });
    const log = record(host, ['vk-attribute', 'vk-open']);
    lifecycle.connect(host);

    host.setAttribute('open', '');
    expect(log.map((e) => e.name)).toEqual(['vk-attribute']);
    expect(log[0].overflow).toBe('');
    expect(isScrollLocked(host)).toBe(true);
  });

  it('closes through the configured dismiss action when the open attribute is removed', () => {
    const { lifecycle, host } = setup({
      dismiss: (h, api) => api.close(h, { events: ['vk-cancel', 'vk-close'] }),
      events: { close: ['vk-close'] },
    });
    const log = record(host, ['vk-cancel', 'vk-close']);
    lifecycle.connect(host);
    host.setAttribute('open', '');
    flushFrame();

    host.removeAttribute('open');
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);
    expect(log.map((e) => e.name)).toEqual(['vk-cancel', 'vk-close']);
  });

  it('emits the configured show events in order after scroll lock and before the focus frame', () => {
    const { lifecycle, host, outside } = setup({
      events: { show: ['vk-first', 'vk-open'] },
    });
    const log = record(host, ['vk-first', 'vk-open', 'vk-close']);
    lifecycle.connect(host);
    outside.focus();

    lifecycle.show(host);
    expect(log.map((e) => e.name)).toEqual(['vk-first', 'vk-open']);
    expect(log.every((e) => e.overflow === 'hidden')).toBe(true);
    expect(log.every((e) => e.active === outside)).toBe(true);
    expect(log.every((e) => e.open)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    lifecycle.show(host);
    expect(log).toHaveLength(2);
  });

  it('mirrors the attribute directly in direct mode', () => {
    const { lifecycle, host, close, outside } = setup({
      openAttribute: 'direct',
      animated: false,
      events: { show: ['vk-open'], close: ['vk-close'] },
    });
    const log = record(host, ['vk-open', 'vk-close']);
    lifecycle.connect(host);
    outside.focus();

    host.setAttribute('open', '');
    expect(isScrollLocked(host)).toBe(true);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);
    expect(log).toEqual([]);

    host.removeAttribute('open');
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(log).toEqual([]);
  });
});

describe('dismiss guards', () => {
  it('leaves the element open when Escape and backdrop dismissal are blocked', () => {
    const { lifecycle, host, backdrop } = setup({
      dismissOnEscape: (h) => !h.hasAttribute('pinned'),
      dismissOnBackdrop: (h) => !h.hasAttribute('pinned'),
    });
    const log = record(host, ['vk-close']);
    lifecycle.connect(host);
    lifecycle.show(host);
    host.setAttribute('pinned', '');

    pressEscape();
    click(backdrop);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(host.hasAttribute('open')).toBe(true);
    expect(log).toEqual([]);

    host.removeAttribute('pinned');
    pressEscape();
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);
    expect(log).toHaveLength(1);
  });

  it('guards focus, scroll lock and Tab trap in overlay mode only', () => {
    const { lifecycle, host, close, light } = setup({
      guard: (h) => h.getAttribute('mode') === 'overlay',
      dismissOnEscape: (h) => h.getAttribute('mode') === 'overlay',
    });
    lifecycle.connect(host);
    host.setAttribute('mode', 'push');

    lifecycle.show(host);
    expect(isScrollLocked(host)).toBe(false);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBeNull();
    light.focus();
    const blockedTab = pressTab();
    expect(blockedTab.defaultPrevented).toBe(false);
    pressEscape();
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    lifecycle.close(host);
    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);

    host.setAttribute('mode', 'overlay');
    lifecycle.show(host);
    expect(isScrollLocked(host)).toBe(true);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);
    light.focus();
    const trappedTab = pressTab();
    expect(trappedTab.defaultPrevented).toBe(true);
    expect(host.shadowRoot.activeElement).toBe(close);
  });
});

describe('Tab trap', () => {
  it('traps across shadow and light focusables and wraps at both ends', () => {
    const { lifecycle, host, close, other, light } = setup();
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);

    other.focus();
    expect(pressTab().defaultPrevented).toBe(false);

    light.focus();
    const wrap = pressTab();
    expect(wrap.defaultPrevented).toBe(true);
    expect(host.shadowRoot.activeElement).toBe(close);

    const back = pressTab(true);
    expect(back.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(light);
  });

  it('traps within the shadow scope when light is excluded', () => {
    const { lifecycle, host, close, other, light } = setup({
      focusScope: { light: false },
      trapTab: { light: false },
    });
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(close);

    other.focus();
    expect(pressTab().defaultPrevented).toBe(true);
    expect(host.shadowRoot.activeElement).toBe(close);

    light.focus();
    expect(pressTab().defaultPrevented).toBe(true);
    expect(host.shadowRoot.activeElement).toBe(close);
  });

  it('opts out of the Tab trap', () => {
    const { lifecycle, host, light } = setup({ trapTab: false });
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();

    light.focus();
    const event = pressTab();
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(light);
  });
});

describe('focus and close', () => {
  it('lands on the configured focus target', () => {
    const { lifecycle, host } = setup({
      focusTarget: (h, focusables) => focusables[focusables.length - 1],
    });
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();
    expect(document.activeElement).toBe(host.querySelector('button'));
  });

  it('chooses the last focusable with the last rule', () => {
    const { lifecycle, host, other } = setup({
      focusTarget: 'last',
      focusScope: { light: false },
    });
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();
    expect(host.shadowRoot.activeElement).toBe(other);
  });

  it('restores focus and unlocks scroll before emitting the close events', () => {
    const { lifecycle, host, outside } = setup({
      events: { close: ['vk-first', 'vk-close'] },
    });
    const log = record(host, ['vk-first', 'vk-close']);
    lifecycle.connect(host);
    outside.focus();
    lifecycle.show(host);
    flushFrame();

    lifecycle.close(host);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endClose(host);

    expect(log.map((e) => e.name)).toEqual(['vk-first', 'vk-close']);
    expect(log.every((e) => !e.open && !e.closing)).toBe(true);
    expect(log.every((e) => e.overflow === '')).toBe(true);
    expect(log.every((e) => e.active === outside)).toBe(true);
    expect(document.activeElement).toBe(outside);
  });

  it('leaves focus where it is when focus restore is opted out', () => {
    const second = document.createElement('button');
    const { lifecycle, host, outside } = setup({ restoreFocus: false });
    document.body.append(second);
    lifecycle.connect(host);
    outside.focus();
    lifecycle.show(host);
    flushFrame();

    second.focus();
    lifecycle.close(host);
    endClose(host);

    expect(document.activeElement).toBe(second);
    expect(document.body.style.overflow).toBe('');
  });

  it('clears open immediately without data-closing when close is not animated', () => {
    const { lifecycle, host, outside } = setup({
      animated: false,
      events: { close: ['vk-first', 'vk-close'] },
    });
    const log = record(host, ['vk-first', 'vk-close']);
    lifecycle.connect(host);
    outside.focus();
    lifecycle.show(host);
    flushFrame();

    const changes = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changes.push(record.attributeName);
    });
    observer.observe(host, { attributes: true });
    lifecycle.close(host);
    changes.push(...observer.takeRecords().map((r) => r.attributeName));
    observer.disconnect();

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(log.map((e) => e.name)).toEqual(['vk-first', 'vk-close']);
    expect(log.every((e) => !e.open && !e.closing)).toBe(true);
    expect(changes).not.toContain(CLOSING_ATTR);

    lifecycle.close(host);
    expect(log).toHaveLength(2);
  });

  it('emits no close event in direct mode when close events are empty', () => {
    const { lifecycle, host } = setup({
      openAttribute: 'direct',
      animated: false,
      events: { show: ['vk-open'], close: [] },
    });
    const log = record(host, ['vk-open', 'vk-close']);
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();

    lifecycle.close(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(log.map((e) => e.name)).toEqual(['vk-open']);
  });

  it('uses the configured dismiss action for Escape, a backdrop click and a close target', () => {
    const { lifecycle, host, backdrop, close } = setup({
      dismiss: (h, api) => api.close(h, { events: ['vk-dismiss'] }),
      events: { close: ['vk-default-close'] },
    });
    const log = record(host, ['vk-default-close', 'vk-dismiss']);
    lifecycle.connect(host);
    lifecycle.show(host);
    flushFrame();

    pressEscape();
    endClose(host);
    expect(log.map((e) => e.name)).toEqual(['vk-dismiss']);

    lifecycle.show(host);
    flushFrame();
    click(backdrop);
    endClose(host);
    expect(log.map((e) => e.name)).toEqual(['vk-dismiss', 'vk-dismiss']);

    lifecycle.show(host);
    flushFrame();
    click(close);
    endClose(host);
    expect(log.map((e) => e.name)).toEqual(['vk-dismiss', 'vk-dismiss', 'vk-dismiss']);
  });
});
