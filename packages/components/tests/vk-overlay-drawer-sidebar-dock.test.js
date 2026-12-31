import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';
import '../overlay/vk-drawer-sidebar.js';
import '../overlay/vk-dock.js';

let frames = [];
let mediaListeners = new Set();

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

function recordEvents(host, names) {
  const log = [];
  for (const name of names) {
    host.addEventListener(name, (event) => {
      log.push({
        name,
        detail: event.detail,
        open: host.hasAttribute('open'),
        closing: host.hasAttribute(CLOSING_ATTR),
        overflow: document.body.style.overflow,
        locked: isScrollLocked(host),
        active: document.activeElement,
        pushed: document.body.classList.contains('vk-dock-push'),
      });
    });
  }
  return log;
}

function pressKey(key, { target = document.body, shiftKey = false } = {}) {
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

function inside(host) {
  return host.shadowRoot.activeElement;
}

function recordClosing(host) {
  const changes = [];
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      changes.push([record.attributeName, host.hasAttribute(record.attributeName)]);
    }
  });
  observer.observe(host, { attributes: true });
  return () => {
    changes.push(...observer.takeRecords().map((r) => [r.attributeName, host.hasAttribute(r.attributeName)]));
    observer.disconnect();
    return changes;
  };
}

function mountDrawerSidebar({ mode = 'overlay' } = {}) {
  const outside = button('Outside');
  document.body.append(outside);
  outside.focus();
  const host = document.createElement('vk-drawer-sidebar');
  host.setAttribute('mode', mode);
  const lightOne = button('Light one');
  const lightTwo = button('Light two');
  host.append(lightOne, lightTwo);
  document.body.append(host);
  outside.focus();
  return { host, lightOne, lightTwo, outside };
}

function mountDock(options = {}) {
  const outside = button('Outside');
  document.body.append(outside);
  outside.focus();

  let target = null;
  if (options.pushTarget) {
    target = document.createElement('div');
    target.id = options.pushTarget.replace(/^#/, '');
    target.getBoundingClientRect = () => ({
      top: 10, left: 20, width: 300, height: 400, right: 320, bottom: 410,
    });
    document.body.append(target);
  }

  const host = document.createElement('vk-dock');
  if (options.mode) host.setAttribute('mode', options.mode);
  if (options.pushTarget) host.setAttribute('push-target', options.pushTarget);
  if (options.pinned) host.setAttribute('pinned', '');
  if (options.unpinned) host.setAttribute('unpinned', '');
  if (options.dismissible === false) host.setAttribute('dismissible', 'false');
  if (options.storageKey) host.setAttribute('storage-key', options.storageKey);
  if (options.width != null) host.setAttribute('width', String(options.width));

  const lightOne = options.noFocusables ? document.createElement('button') : button('Light one');
  const lightTwo = options.noFocusables ? document.createElement('button') : button('Light two');
  host.append(lightOne, lightTwo);
  document.body.append(host);
  outside.focus();

  const shadow = host.shadowRoot;
  return {
    host,
    lightOne,
    lightTwo,
    outside,
    target,
    backdrop: shadow.querySelector('.backdrop'),
    panel: shadow.querySelector('.panel'),
    close: shadow.querySelector('[data-action="close"]'),
    pin: shadow.querySelector('[data-action="toggle-pin"]'),
  };
}

function spyListenerPairs(...targets) {
  const added = [];
  const removed = [];
  const restores = [];
  for (const [label, target] of targets) {
    const originalAdd = target.addEventListener;
    const originalRemove = target.removeEventListener;
    const add = vi.spyOn(target, 'addEventListener').mockImplementation(function (...args) {
      added.push([label, ...args]);
      return originalAdd.apply(this, args);
    });
    const remove = vi.spyOn(target, 'removeEventListener').mockImplementation(function (...args) {
      removed.push([label, ...args]);
      return originalRemove.apply(this, args);
    });
    restores.push(add, remove);
  }
  return {
    added,
    removed,
    restore() {
      for (const spy of restores) spy.mockRestore();
    },
  };
}

beforeEach(() => {
  frames = [];
  mediaListeners = new Set();
  sessionStorage.clear();
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query) => ({
    matches: false,
    media: query,
    addEventListener: (type, fn) => mediaListeners.add(fn),
    removeEventListener: (type, fn) => mediaListeners.delete(fn),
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
  document.body.className = '';
  delete document.body.dataset.vkDockPlacement;
  document.body.style.removeProperty('--vk-dock-width');
  sessionStorage.clear();
  frames = [];
  mediaListeners.clear();
});

describe('vk-drawer-sidebar', () => {
  it('opens from a connected open attribute in overlay without events', () => {
    const outside = button('Outside');
    document.body.append(outside);
    outside.focus();
    const host = document.createElement('vk-drawer-sidebar');
    host.setAttribute('mode', 'overlay');
    host.setAttribute('open', '');
    const lightOne = button('Light one');
    host.append(lightOne);
    const events = recordEvents(host, ['vk-open', 'vk-close']);
    document.body.append(host);
    const close = sized(host.$('.close-btn'));

    expect(host.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(events).toEqual([]);

    flushFrame();
    expect(inside(host)).toBe(close);
    expect(events).toEqual([]);
  });

  it('opens and closes through the open attribute with cleanup and no events', () => {
    const { host, outside } = mountDrawerSidebar({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.setAttribute('open', '');
    expect(host.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(events).toEqual([]);
    expect(inside(host)).toBeNull();
    const close = sized(host.$('.close-btn'));
    flushFrame();
    expect(inside(host)).toBe(close);

    host.removeAttribute('open');
    expect(host.open).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(events).toEqual([]);
  });

  it('shows with vk-open once and closes with vk-close once after cleanup, without data-closing', () => {
    const { host, outside } = mountDrawerSidebar({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.show();
    expect(host.open).toBe(true);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      name: 'vk-open',
      detail: {},
      open: true,
      closing: false,
      overflow: 'hidden',
      locked: true,
      active: outside,
    });
    expect(inside(host)).toBeNull();

    host.show();
    expect(events).toHaveLength(1);

    const close = sized(host.$('.close-btn'));
    flushFrame();
    expect(inside(host)).toBe(close);

    const observed = recordClosing(host);
    host.close();
    const changes = observed();
    expect(host.open).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({
      name: 'vk-close',
      detail: {},
      open: false,
      closing: false,
      overflow: '',
      locked: false,
      active: outside,
    });
    expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);

    host.close();
    expect(events).toHaveLength(2);
  });

  it('does nothing when close is called while closed', () => {
    const { host } = mountDrawerSidebar({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.close();
    expect(events).toEqual([]);
    expect(host.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('falls back to the sidebar element when no focusable is sized', () => {
    const outside = button('Outside');
    document.body.append(outside);
    outside.focus();
    const host = document.createElement('vk-drawer-sidebar');
    host.setAttribute('mode', 'overlay');
    document.body.append(host);

    host.show();
    flushFrame();
    expect(inside(host)).toBe(host.$('.sidebar'));
  });

  it('does not lock scroll, move focus or restore focus in push mode', () => {
    const { host, lightTwo, outside } = mountDrawerSidebar({ mode: 'push' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.show();
    expect(host.open).toBe(true);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(events[0]).toMatchObject({ name: 'vk-open', overflow: '', active: outside });
    flushFrame();
    expect(inside(host)).toBeNull();

    lightTwo.focus();
    expect(document.activeElement).toBe(lightTwo);
    host.close();
    expect(document.activeElement).toBe(lightTwo);
    expect(events).toHaveLength(2);
    expect(events[1].name).toBe('vk-close');
  });

  it('unlocks scroll and restores focus when closing after switching overlay to push', () => {
    const { host, outside } = mountDrawerSidebar({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.show();
    sized(host.$('.close-btn'));
    flushFrame();
    host.setAttribute('mode', 'push');
    expect(isScrollLocked(host)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    host.close();
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({ name: 'vk-close', overflow: '', active: outside });
  });

  for (const mode of ['overlay', 'push']) {
    it(`closes on Escape in ${mode} mode and stops the keydown at the document`, () => {
      const { host } = mountDrawerSidebar({ mode });
      const events = recordEvents(host, ['vk-open', 'vk-close']);
      host.show();
      if (mode === 'overlay') {
        sized(host.$('.close-btn'));
        flushFrame();
      }

      let reachedWindow = 0;
      const onWindow = () => { reachedWindow += 1; };
      window.addEventListener('keydown', onWindow);
      pressKey('Escape');
      window.removeEventListener('keydown', onWindow);

      expect(host.open).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(reachedWindow).toBe(0);
      expect(events).toHaveLength(2);
      expect(events[1].name).toBe('vk-close');
    });

    for (const control of ['backdrop', 'close button']) {
      it(`closes on a ${control} click in ${mode} mode`, () => {
        const { host, outside } = mountDrawerSidebar({ mode });
        const events = recordEvents(host, ['vk-open', 'vk-close']);
        host.show();
        sized(host.$('.close-btn'));
        flushFrame();

        const el = control === 'backdrop' ? host.$('.backdrop') : host.$('.close-btn');
        click(el);

        expect(host.open).toBe(false);
        expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
        expect(document.body.style.overflow).toBe('');
        expect(document.activeElement).toBe(outside);
        expect(events).toHaveLength(2);
        expect(events[1]).toMatchObject({
          name: 'vk-close',
          open: false,
          closing: false,
          overflow: '',
          active: outside,
        });
      });
    }
  }

  it('traps Tab in overlay mode and leaves it to the page in push mode', () => {
    const overlay = mountDrawerSidebar({ mode: 'overlay' });
    overlay.host.show();
    const close = sized(overlay.host.$('.close-btn'));
    flushFrame();
    expect(inside(overlay.host)).toBe(close);

    overlay.lightTwo.focus();
    const wrap = pressKey('Tab');
    expect(wrap.defaultPrevented).toBe(true);
    expect(inside(overlay.host)).toBe(close);

    const back = pressKey('Tab', { shiftKey: true });
    expect(back.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(overlay.lightTwo);
    overlay.host.close();

    const push = mountDrawerSidebar({ mode: 'push' });
    push.host.show();
    flushFrame();
    push.lightOne.focus();
    const pageTab = pressKey('Tab');
    expect(pageTab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(push.lightOne);
  });

  it('unlocks scroll, removes its listeners, leaves open and emits no vk-close on disconnect', () => {
    const pairs = spyListenerPairs(['document', document]);
    const { host } = mountDrawerSidebar({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);
    host.show();
    sized(host.$('.close-btn'));
    flushFrame();
    const backdrop = host.$('.backdrop');
    events.length = 0;

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(host.hasAttribute('open')).toBe(true);
    expect(events).toEqual([]);
    expect(pairs.added.length).toBeGreaterThan(0);
    expect(pairs.removed).toHaveLength(pairs.added.length);
    for (const entry of pairs.added) expect(pairs.removed).toContainEqual(entry);

    pressKey('Escape');
    click(backdrop);
    expect(host.hasAttribute('open')).toBe(true);
    expect(events).toEqual([]);
    pairs.restore();
  });
});

describe('vk-dock', () => {
  it('opens from a connected open attribute in overlay without events', () => {
    const outside = button('Outside');
    document.body.append(outside);
    outside.focus();
    const host = document.createElement('vk-dock');
    host.setAttribute('mode', 'overlay');
    host.setAttribute('open', '');
    const lightOne = button('Light one');
    host.append(lightOne);
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);
    document.body.append(host);

    expect(host.open).toBe(true);
    expect(host.hasAttribute('data-intro')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(events).toEqual([]);

    flushFrame();
    expect(document.activeElement).toBe(lightOne);
    expect(events).toEqual([]);

    vi.advanceTimersByTime(400);
    expect(host.hasAttribute('data-intro')).toBe(false);
  });

  it('opens and closes through the open attribute with cleanup and no events', () => {
    const { host, lightOne, outside } = mountDock({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);

    host.setAttribute('open', '');
    expect(host.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(events).toEqual([]);
    expect(inside(host)).toBeNull();
    flushFrame();
    expect(document.activeElement).toBe(lightOne);

    host.removeAttribute('open');
    expect(host.open).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(events).toEqual([]);
  });

  it('syncs push activation once when opening in push mode', () => {
    const { host } = mountDock({ mode: 'push' });
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);
    const pushes = () => events
      .filter((entry) => entry.name === 'vk-push-change')
      .map((entry) => entry.detail);

    host.show();
    expect(pushes()).toEqual([{ active: true, width: 400 }]);
    host.close();
    expect(pushes()).toEqual([
      { active: true, width: 400 },
      { active: false, width: 400 },
    ]);

    events.length = 0;
    host.setAttribute('open', '');
    expect(pushes()).toEqual([{ active: true, width: 400 }]);
    host.removeAttribute('open');
    expect(pushes()).toEqual([
      { active: true, width: 400 },
      { active: false, width: 400 },
    ]);
  });

  it('shows with vk-open once, sets and clears data-intro, and locks scroll before focus moves', () => {
    const { host, lightOne, outside } = mountDock({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);

    host.show();
    expect(host.open).toBe(true);
    expect(host.hasAttribute('data-intro')).toBe(true);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      name: 'vk-open',
      detail: {},
      open: true,
      closing: false,
      overflow: 'hidden',
      locked: true,
      active: outside,
    });
    expect(inside(host)).toBeNull();

    host.show();
    expect(events).toHaveLength(1);
    vi.advanceTimersByTime(399);
    expect(host.hasAttribute('data-intro')).toBe(true);
    vi.advanceTimersByTime(1);
    expect(host.hasAttribute('data-intro')).toBe(false);

    flushFrame();
    expect(document.activeElement).toBe(lightOne);
  });

  it('does nothing when close is called while closed', () => {
    const { host } = mountDock({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);

    host.close();
    expect(events).toEqual([]);
    expect(host.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('opens in push mode with push classes and push events before vk-open', () => {
    const { host, outside } = mountDock({ mode: 'push' });
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);

    host.show();

    const openIndex = events.findIndex((entry) => entry.name === 'vk-open');
    expect(openIndex).toBeGreaterThan(0);
    const before = events.slice(0, openIndex).filter((entry) => entry.name === 'vk-push-change');
    expect(before.length).toBeGreaterThan(0);
    expect(before.some((entry) => entry.detail?.active === true && entry.detail?.width === 400)).toBe(true);
    expect(events.slice(openIndex + 1).filter((entry) => entry.name === 'vk-push-change')).toEqual([]);
    expect(events[openIndex].pushed).toBe(true);
    expect(events[openIndex].overflow).toBe('');

    expect(document.body.classList.contains('vk-dock-push')).toBe(true);
    expect(document.body.dataset.vkDockPlacement).toBe('right');
    expect(document.body.style.getPropertyValue('--vk-dock-width')).toBe('400px');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(host.hasAttribute('data-intro')).toBe(true);
    flushFrame();
    expect(inside(host)).toBeNull();
    expect(document.activeElement).toBe(outside);
  });

  for (const [label, options] of [
    ['push mode', { mode: 'push' }],
    ['pinned mode', { pinned: true }],
  ]) {
    it(`leaves Escape unhandled and Tab untrapped in ${label}`, () => {
      const { host, lightOne } = mountDock(options);
      const events = recordEvents(host, ['vk-close']);
      host.show();
      flushFrame();

      let reachedWindow = 0;
      const onWindow = () => { reachedWindow += 1; };
      window.addEventListener('keydown', onWindow);
      pressKey('Escape');
      window.removeEventListener('keydown', onWindow);

      expect(reachedWindow).toBe(1);
      expect(host.open).toBe(true);
      expect(events).toEqual([]);

      lightOne.focus();
      const tab = pressKey('Tab');
      expect(tab.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(lightOne);
    });
  }

  const dockCloseTriggers = [
    ['Escape', (f) => pressKey('Escape')],
    ['a backdrop click', (f) => click(f.backdrop)],
    ['a close button click', (f) => click(f.close)],
    ['close()', (f) => f.host.close()],
  ];

  for (const [label, trigger] of dockCloseTriggers) {
    it(`closes on ${label} in overlay mode without data-closing, restoring scroll and focus before vk-close`, () => {
      const fixture = mountDock({ mode: 'overlay' });
      const { host, lightOne, outside } = fixture;
      const events = recordEvents(host, ['vk-open', 'vk-close']);
      host.show();
      flushFrame();
      expect(document.activeElement).toBe(lightOne);

      let reachedWindow = 0;
      const onWindow = () => { reachedWindow += 1; };
      window.addEventListener('keydown', onWindow);
      const observed = recordClosing(host);
      trigger(fixture);
      const changes = observed();
      window.removeEventListener('keydown', onWindow);

      if (label === 'Escape') expect(reachedWindow).toBe(0);
      expect(host.open).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      expect(document.activeElement).toBe(outside);
      expect(events).toHaveLength(2);
      expect(events[1]).toMatchObject({
        name: 'vk-close',
        detail: {},
        open: false,
        closing: false,
        overflow: '',
        locked: false,
        active: outside,
      });
      expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);

      host.close();
      expect(events).toHaveLength(2);
    });
  }

  it('ignores Escape and backdrop clicks when dismissible is false, but still closes from the close button', () => {
    const fixture = mountDock({ mode: 'overlay', dismissible: false });
    const { host, lightOne, outside } = fixture;
    const events = recordEvents(host, ['vk-open', 'vk-close']);
    host.show();
    flushFrame();
    expect(document.activeElement).toBe(lightOne);

    let reachedWindow = 0;
    const onWindow = () => { reachedWindow += 1; };
    window.addEventListener('keydown', onWindow);
    pressKey('Escape');
    window.removeEventListener('keydown', onWindow);
    expect(reachedWindow).toBe(1);
    expect(host.open).toBe(true);
    expect(events).toHaveLength(1);

    click(fixture.backdrop);
    expect(host.open).toBe(true);
    expect(events).toHaveLength(1);

    click(fixture.close);
    expect(host.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({ name: 'vk-close', overflow: '', active: outside });
  });

  it('keeps scroll lock and storage in step across pin changes while open', () => {
    const key = 'vk-dock-pin-state';
    const { host, pin } = mountDock({ unpinned: true, storageKey: key });
    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change', 'vk-pin', 'vk-unpin']);
    host.show();
    flushFrame();
    expect(isScrollLocked(host)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    pin.dispatchEvent(new CustomEvent('vk-change', {
      detail: { pressed: true },
      bubbles: true,
      composed: true,
    }));
    expect(host.open).toBe(true);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.pinned).toBe(true);
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.body.classList.contains('vk-dock-push')).toBe(true);
    expect(JSON.parse(sessionStorage.getItem(key))).toEqual({ width: 400, pinned: true });
    expect(events.some((entry) => entry.name === 'vk-pin')).toBe(true);

    pin.dispatchEvent(new CustomEvent('vk-change', {
      detail: { pressed: false },
      bubbles: true,
      composed: true,
    }));
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.pinned).toBe(false);
    expect(isScrollLocked(host)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.classList.contains('vk-dock-push')).toBe(false);
    expect(JSON.parse(sessionStorage.getItem(key))).toEqual({ width: 400, pinned: false });
    expect(events.some((entry) => entry.name === 'vk-unpin')).toBe(true);

    host.close();
  });

  it('leaves scroll unlocked and applies contained bounds with a push-target, following mode changes while open', () => {
    const fixture = mountDock({ mode: 'overlay', pushTarget: '#contained' });
    const { host, target, outside, lightOne } = fixture;
    host.show();
    flushFrame();
    expect(document.activeElement).toBe(lightOne);

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(host.hasAttribute('data-contained')).toBe(true);
    expect(host.hasAttribute('data-push-contained')).toBe(false);
    expect(host.style.top).toBe('10px');
    expect(host.style.left).toBe('20px');
    expect(host.style.width).toBe('300px');
    expect(host.style.height).toBe('400px');

    host.setAttribute('mode', 'push');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(host.hasAttribute('data-push-contained')).toBe(true);
    expect(host.hasAttribute('data-contained')).toBe(false);
    expect(target.classList.contains('vk-dock-push')).toBe(true);

    host.setAttribute('mode', 'overlay');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(host.hasAttribute('data-contained')).toBe(true);
    expect(host.hasAttribute('data-push-contained')).toBe(false);
    expect(target.classList.contains('vk-dock-push')).toBe(false);

    host.close();
    expect(host.hasAttribute('data-contained')).toBe(false);
    expect(host.style.top).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(document.body.style.overflow).toBe('');
  });

  it('unlocks scroll on a mode change and still restores overlay focus when closed after the change', () => {
    const { host, lightOne, outside } = mountDock({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);
    host.show();
    flushFrame();
    expect(document.activeElement).toBe(lightOne);
    expect(isScrollLocked(host)).toBe(true);

    host.setAttribute('mode', 'push');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.style.overflow).toBe('');

    host.close();
    expect(host.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(document.body.style.overflow).toBe('');
    expect(events).toHaveLength(2);
    expect(events[1]).toMatchObject({ name: 'vk-close', overflow: '', active: outside });
  });

  it('falls back to the panel element when no focusable is sized', () => {
    const { host, panel } = mountDock({ mode: 'overlay', noFocusables: true });
    host.show();
    flushFrame();
    expect(inside(host)).toBe(panel);
  });

  it('clears push, unlocks scroll, pairs its listeners and leaves open with no vk-close on disconnect', () => {
    const key = 'vk-dock-disconnect';
    const pairs = spyListenerPairs(['window', window], ['document', document]);
    const fixture = mountDock({ mode: 'push', storageKey: key });
    const { host, pin, backdrop } = fixture;

    pin.dispatchEvent(new CustomEvent('vk-change', {
      detail: { pressed: false },
      bubbles: true,
      composed: true,
    }));
    expect(JSON.parse(sessionStorage.getItem(key))).toEqual({ width: 400, pinned: false });

    const events = recordEvents(host, ['vk-open', 'vk-close', 'vk-push-change']);
    host.show();
    expect(document.body.classList.contains('vk-dock-push')).toBe(true);
    events.length = 0;

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.body.classList.contains('vk-dock-push')).toBe(false);
    expect(document.body.dataset.vkDockPlacement).toBeUndefined();
    expect(document.body.style.getPropertyValue('--vk-dock-width')).toBe('');
    expect(host.hasAttribute('open')).toBe(true);
    expect(JSON.parse(sessionStorage.getItem(key))).toEqual({ width: 400, pinned: false });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      name: 'vk-push-change',
      detail: { active: false, width: 400 },
    });
    expect(events.filter((entry) => entry.name === 'vk-close')).toEqual([]);
    expect(mediaListeners.size).toBe(0);
    expect(pairs.removed).toHaveLength(pairs.added.length);
    for (const entry of pairs.added) expect(pairs.removed).toContainEqual(entry);
    expect(pairs.added.some(([target, type]) => target === 'document' && type === 'keydown')).toBe(true);
    expect(pairs.added.filter(([target, type]) => target === 'window').map(([, type]) => type))
      .toEqual(['resize', 'scroll', 'resize']);
    expect(pairs.added.some(([target, type, , options]) => target === 'window' && type === 'scroll' && options === true))
      .toBe(true);

    let reachedWindow = 0;
    const onWindow = () => { reachedWindow += 1; };
    window.addEventListener('keydown', onWindow);
    pressKey('Escape');
    window.removeEventListener('keydown', onWindow);
    click(backdrop);
    expect(host.hasAttribute('open')).toBe(true);
    expect(events).toHaveLength(1);
    expect(reachedWindow).toBe(1);
    pairs.restore();
  });

  it('unlocks scroll and leaves open with no vk-close when disconnected while open in overlay', () => {
    const { host } = mountDock({ mode: 'overlay' });
    const events = recordEvents(host, ['vk-open', 'vk-close']);
    host.show();
    flushFrame();
    events.length = 0;

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(host.hasAttribute('open')).toBe(true);
    expect(events).toEqual([]);
  });
});
