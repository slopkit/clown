import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';
import '../navigation/vk-command-palette.js';

const OPTIONS = JSON.stringify([
  {
    group: 'Nav',
    items: [
      { value: 'home', label: 'Go home', hint: 'start page', icon: 'home' },
      { value: 'settings', label: 'Open settings', hint: 'preferences' },
    ],
  },
  { items: [{ value: 'help', label: 'Help' }] },
]);

const RECENTS = JSON.stringify([{ value: 'recent', label: 'Recent command' }]);

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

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
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true }));
}

function mousedown(el) {
  el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, composed: true, cancelable: true }));
}

function type(host, value) {
  const input = host.shadowRoot.querySelector('input');
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

function inside(host) {
  return host.shadowRoot.activeElement;
}

function resultsText(host) {
  return host.shadowRoot.querySelector('.results').textContent.replace(/\s+/g, ' ').trim();
}

function activeValue(host) {
  return host.shadowRoot.querySelector('.item.active')?.dataset.value ?? null;
}

function endClose(host) {
  for (const el of host.shadowRoot.querySelectorAll('.backdrop, .panel')) {
    el.dispatchEvent(new Event('animationend'));
  }
}

function mount({ attrs = {}, open = false } = {}) {
  const outside = button('Outside');
  document.body.append(outside);
  outside.focus();

  const host = document.createElement('vk-command-palette');
  host.setAttribute('options', OPTIONS);
  for (const [name, value] of Object.entries(attrs)) host.setAttribute(name, value);
  if (open) host.setAttribute('open', '');
  document.body.append(host);

  const shadow = host.shadowRoot;
  return {
    host,
    outside,
    input: shadow.querySelector('input'),
    results: shadow.querySelector('.results'),
    backdrop: shadow.querySelector('.backdrop'),
    panel: shadow.querySelector('.panel'),
  };
}

function recordEvents(host, names = ['vk-open', 'vk-close', 'vk-search', 'vk-select']) {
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
        input: inside(host) === host.shadowRoot.querySelector('input'),
        results: resultsText(host),
        activeItem: activeValue(host),
      });
    });
  }
  return log;
}

function closes(log) {
  return log.filter((entry) => entry.name === 'vk-close');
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

describe('open paths', () => {
  it('opens from a connected open attribute: vk-open before scroll lock, then focuses the input on a frame', () => {
    const outside = button('Outside');
    document.body.append(outside);
    outside.focus();

    const host = document.createElement('vk-command-palette');
    host.setAttribute('options', OPTIONS);
    host.setAttribute('open', '');
    const log = recordEvents(host);

    document.body.append(host);

    expect(host.open).toBe(true);
    expect(host.show).toBeUndefined();
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({
      name: 'vk-open',
      detail: {},
      open: true,
      closing: false,
      overflow: '',
      locked: false,
      active: outside,
    });
    expect(resultsText(host)).toContain('Go home');
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();

    flushFrame();
    expect(inside(host)).toBe(host.shadowRoot.querySelector('input'));
    expect(host.shadowRoot.querySelector('input').value).toBe('');
    expect(document.body.style.overflow).toBe('hidden');
    expect(log).toHaveLength(1);
  });

  for (const [label, open] of [
    ['the open attribute', (host) => host.setAttribute('open', '')],
    ['the open property', (host) => { host.open = true; }],
  ]) {
    it(`opens when setting ${label}: vk-open before scroll lock and results refresh`, () => {
      const { host, input } = mount();
      const log = recordEvents(host, ['vk-open', 'vk-close']);

      type(host, 'zzz');
      vi.advanceTimersByTime(250);
      expect(resultsText(host)).toBe('No results found');

      open(host);

      expect(log).toHaveLength(1);
      expect(log[0]).toMatchObject({
        name: 'vk-open',
        detail: {},
        open: true,
        closing: false,
        overflow: '',
        locked: false,
        results: 'No results found',
      });
      expect(document.body.style.overflow).toBe('hidden');
      expect(isScrollLocked(host)).toBe(true);
      expect(resultsText(host)).toContain('Go home');
      expect(inside(host)).toBeNull();

      flushFrame();
      expect(inside(host)).toBe(input);
      expect(input.value).toBe('');
      expect(log).toHaveLength(1);
    });
  }
});

describe('search and results', () => {
  it('filters results immediately and debounces vk-search with the typed value', () => {
    const { host } = mount();
    const log = recordEvents(host, ['vk-search']);
    host.setAttribute('open', '');
    flushFrame();

    type(host, 'hom');
    expect(resultsText(host)).toContain('Go home');
    expect(resultsText(host)).not.toContain('Help');
    expect(log).toHaveLength(0);

    vi.advanceTimersByTime(199);
    expect(log).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ name: 'vk-search', detail: { value: 'hom' } });

    type(host, 'hel');
    vi.advanceTimersByTime(199);
    expect(log).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(log).toHaveLength(2);
    expect(log[1]).toMatchObject({ name: 'vk-search', detail: { value: 'hel' } });
  });

  it('honours the debounce attribute on change and while typing', () => {
    const { host } = mount({ attrs: { debounce: '50' } });
    const log = recordEvents(host, ['vk-search']);
    host.setAttribute('open', '');
    flushFrame();

    type(host, 'home');
    vi.advanceTimersByTime(49);
    expect(log).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(log).toHaveLength(1);
    expect(log[0].detail).toEqual({ value: 'home' });

    host.setAttribute('debounce', '120');
    type(host, 'help');
    vi.advanceTimersByTime(119);
    expect(log).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(log).toHaveLength(2);
    expect(log[1].detail).toEqual({ value: 'help' });
  });

  it('shows recents for an empty query and refreshes on recents and options changes', () => {
    const { host } = mount();
    host.setAttribute('recents', RECENTS);
    host.setAttribute('open', '');
    flushFrame();

    expect(resultsText(host)).toContain('Recent');
    expect(resultsText(host)).toContain('Recent command');

    host.setAttribute('recents', 'not json');
    expect(resultsText(host)).toContain('Go home');

    host.setAttribute('options', '{"bad":true}');
    expect(resultsText(host)).toBe('Start typing to search');

    type(host, 'zzz');
    expect(resultsText(host)).toBe('No results found');

    host.setAttribute('options', OPTIONS);
    expect(resultsText(host)).toBe('No results found');

    type(host, 'help');
    expect(resultsText(host)).toContain('Help');
    expect(resultsText(host)).not.toContain('Go home');
  });

  it('handles malformed options without throwing', () => {
    const { host } = mount({ attrs: { options: '{not json' } });
    const log = recordEvents(host, ['vk-open']);
    host.setAttribute('open', '');
    flushFrame();

    expect(resultsText(host)).toBe('Start typing to search');
    type(host, 'anything');
    expect(resultsText(host)).toBe('No results found');
    expect(log).toHaveLength(1);
  });
});

describe('keyboard and selection', () => {
  it('moves the highlight with ArrowDown and ArrowUp and wraps at both ends', () => {
    const { host, input } = mount();
    host.setAttribute('open', '');
    flushFrame();
    expect(inside(host)).toBe(input);
    expect(activeValue(host)).toBeNull();

    expect(pressKey('ArrowDown', { target: input }).defaultPrevented).toBe(true);
    expect(activeValue(host)).toBe('home');
    pressKey('ArrowDown', { target: input });
    expect(activeValue(host)).toBe('settings');
    pressKey('ArrowDown', { target: input });
    expect(activeValue(host)).toBe('help');
    pressKey('ArrowDown', { target: input });
    expect(activeValue(host)).toBe('home');

    pressKey('ArrowUp', { target: input });
    expect(activeValue(host)).toBe('help');
    pressKey('ArrowUp', { target: input });
    expect(activeValue(host)).toBe('settings');
  });

  it('selects the highlighted item on Enter, emitting vk-select before the close starts', () => {
    const { host, input } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    pressKey('ArrowDown', { target: input });
    pressKey('ArrowDown', { target: input });
    const enter = pressKey('Enter', { target: input });

    expect(enter.defaultPrevented).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(host.hasAttribute('open')).toBe(true);
    const select = log.find((entry) => entry.name === 'vk-select');
    expect(select).toMatchObject({
      name: 'vk-select',
      open: true,
      closing: false,
      overflow: 'hidden',
      detail: {
        value: 'settings',
        item: { value: 'settings', label: 'Open settings', hint: 'preferences' },
      },
    });

    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open', 'vk-select', 'vk-close']);
    expect(closes(log)).toHaveLength(1);
  });

  it('selects the only item on Enter when none is highlighted', () => {
    const single = JSON.stringify([{ items: [{ value: 'only', label: 'Only' }] }]);
    const { host, input } = mount({ attrs: { options: single } });
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();
    expect(activeValue(host)).toBeNull();

    pressKey('Enter', { target: input });
    endClose(host);

    expect(log.map((entry) => entry.name)).toEqual(['vk-open', 'vk-select', 'vk-close']);
    expect(log[1].detail).toEqual({ value: 'only', item: { value: 'only', label: 'Only' } });
  });

  it('selects an item on click, with vk-select before the close starts', () => {
    const { host } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    const label = host.shadowRoot.querySelector('.item[data-value="home"] .item-label');
    click(label);

    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(host.hasAttribute('open')).toBe(true);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open', 'vk-select']);
    expect(log[1]).toMatchObject({
      name: 'vk-select',
      open: true,
      closing: false,
      detail: {
        value: 'home',
        item: { value: 'home', label: 'Go home', hint: 'start page', icon: 'home' },
      },
    });

    endClose(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open', 'vk-select', 'vk-close']);
  });

  it('does not close on clicks inside the panel that are not items', () => {
    const { host } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    click(host.shadowRoot.querySelector('.search-row'));
    click(host.shadowRoot.querySelector('.footer'));

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open']);
  });

  it('ignores arrow and Enter keys outside the search input and while closing', () => {
    const { host, input, backdrop } = mount();
    host.setAttribute('open', '');
    flushFrame();

    const outsideKey = pressKey('ArrowDown', { target: backdrop });
    expect(outsideKey.defaultPrevented).toBe(false);
    expect(activeValue(host)).toBeNull();

    pressKey('ArrowDown', { target: input });
    expect(activeValue(host)).toBe('home');

    host.close();
    const closingKey = pressKey('ArrowDown', { target: input });
    expect(closingKey.defaultPrevented).toBe(false);
    const enter = pressKey('Enter', { target: input });
    expect(enter.defaultPrevented).toBe(false);
    expect(activeValue(host)).toBe('home');
    expect(host.shadowRoot.querySelector('.item.active')?.dataset.value).toBe('home');

    const log = recordEvents(host, ['vk-select']);
    endClose(host);
    expect(log).toEqual([]);
  });
});

describe('close paths', () => {
  const triggers = [
    ['Escape', (fixture) => pressKey('Escape'), []],
    ['a backdrop click', (fixture) => click(fixture.backdrop), []],
    ['an outside mousedown', (fixture) => mousedown(fixture.outside), []],
    ['close()', (fixture) => fixture.host.close(), []],
    ['removing the open attribute', (fixture) => fixture.host.removeAttribute('open'), []],
  ];

  for (const [label, trigger] of triggers) {
    it(`closes on ${label} with data-closing, refresh and vk-close after animation`, () => {
      const fixture = mount();
      const { host, input, backdrop, panel } = fixture;
      const log = recordEvents(host, ['vk-open', 'vk-close']);

      host.setAttribute('open', '');
      flushFrame();
      type(host, 'settings');
      vi.advanceTimersByTime(250);
      expect(resultsText(host)).toContain('Open settings');
      expect(activeValue(host)).toBe('settings');
      log.length = 0;

      trigger(fixture);

      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(host.hasAttribute('open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      expect(isScrollLocked(host)).toBe(true);
      expect(resultsText(host)).toContain('Open settings');
      expect(closes(log)).toHaveLength(0);

      backdrop.dispatchEvent(new Event('animationend'));
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(host.hasAttribute('open')).toBe(true);
      expect(closes(log)).toHaveLength(0);

      panel.dispatchEvent(new Event('animationend'));

      expect(host.hasAttribute('open')).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      const closed = closes(log);
      expect(closed).toHaveLength(1);
      expect(closed[0]).toMatchObject({
        name: 'vk-close',
        detail: {},
        open: false,
        closing: false,
        overflow: '',
        locked: false,
        results: expect.stringContaining('Go home'),
        activeItem: null,
      });
      expect(inside(host)).toBe(input);

      vi.advanceTimersByTime(500);
      expect(closes(log)).toHaveLength(1);
    });
  }

  it('stops Escape propagation before window listeners', () => {
    const { host } = mount();
    recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);
    try {
      pressKey('Escape');
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(onWindow).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('keydown', onWindow);
    }
  });

  it('finishes the close on the 400 ms fallback and unlocks scroll only then', () => {
    const { host } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    host.close();
    vi.advanceTimersByTime(399);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(closes(log)).toHaveLength(0);

    vi.advanceTimersByTime(1);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(closes(log)).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does nothing on further close attempts and interactions while closing', () => {
    const fixture = mount();
    const { host, outside, backdrop, input } = fixture;
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    host.close();
    host.close();
    pressKey('Escape');
    click(backdrop);
    mousedown(outside);
    click(host.shadowRoot.querySelector('.item'));

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open']);
    expect(input).toBe(host.shadowRoot.querySelector('input'));

    endClose(host);
    expect(closes(log)).toHaveLength(1);
    vi.advanceTimersByTime(500);
    expect(closes(log)).toHaveLength(1);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open', 'vk-close']);
  });

  it('does not close on a mousedown inside the element', () => {
    const { host, panel, input } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    mousedown(panel);
    mousedown(input);
    mousedown(host.shadowRoot.querySelector('.item'));

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(log.map((entry) => entry.name)).toEqual(['vk-open']);
  });

  it('does nothing when close() is called on a closed palette', () => {
    const { host, outside } = mount();
    const log = recordEvents(host);

    host.close();

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.activeElement).toBe(outside);
    expect(document.body.style.overflow).toBe('');
    expect(log).toEqual([]);
  });

  it('clears open and data-closing in the same turn under reduced motion', () => {
    reducedMotion = true;
    const { host } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();

    const changes = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        changes.push([record.attributeName, host.hasAttribute(record.attributeName)]);
      }
    });
    observer.observe(host, { attributes: true });
    host.close();
    changes.push(...observer.takeRecords().map((r) => [r.attributeName, host.hasAttribute(r.attributeName)]));
    observer.disconnect();

    expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    const closed = closes(log);
    expect(closed).toHaveLength(1);
    expect(closed[0]).toMatchObject({ name: 'vk-close', open: false, closing: false, overflow: '' });
    vi.advanceTimersByTime(500);
    expect(closes(log)).toHaveLength(1);
  });
});

describe('focus and Tab opt-outs', () => {
  it('does not trap Tab or Shift+Tab and never pulls focus back', () => {
    const { host, input, outside } = mount();
    host.setAttribute('open', '');
    flushFrame();
    expect(inside(host)).toBe(input);

    const tab = pressKey('Tab', { target: input });
    expect(tab.defaultPrevented).toBe(false);
    expect(inside(host)).toBe(input);

    const backTab = pressKey('Tab', { target: input, shiftKey: true });
    expect(backTab.defaultPrevented).toBe(false);
    expect(inside(host)).toBe(input);

    outside.focus();
    const outsideTab = pressKey('Tab', { target: outside });
    expect(outsideTab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it('clears and focuses the search input on the next frame and never restores previous focus', () => {
    const { host, input, outside } = mount();
    const log = recordEvents(host);

    host.setAttribute('open', '');
    expect(inside(host)).toBeNull();
    expect(document.activeElement).toBe(outside);

    flushFrame();
    expect(inside(host)).toBe(input);
    expect(input.value).toBe('');
    expect(document.activeElement).not.toBe(outside);
    expect(log[0]).toMatchObject({ name: 'vk-open', active: outside });

    const second = button('Second');
    document.body.append(second);
    second.focus();
    host.close();
    endClose(host);

    expect(document.activeElement).toBe(second);
    expect(closes(log)).toHaveLength(1);

    input.value = 'typed';
    host.setAttribute('open', '');
    flushFrame();
    expect(inside(host)).toBe(input);
    expect(input.value).toBe('');

    input.value = 'left over';
    host.close();
    endClose(host);
    host.setAttribute('open', '');
    flushFrame();
    expect(input.value).toBe('');
  });
});

describe('disconnect', () => {
  it('unlocks scroll, removes listeners, leaves open set and fires no close', () => {
    const { host, outside, input, backdrop } = mount();
    const log = recordEvents(host);
    host.setAttribute('open', '');
    flushFrame();
    expect(isScrollLocked(host)).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);

    pressKey('Escape');
    mousedown(outside);
    click(backdrop);
    const arrow = pressKey('ArrowDown', { target: input });
    type(host, 'zzz');

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(arrow.defaultPrevented).toBe(false);
    expect(activeValue(host)).toBeNull();
    expect(resultsText(host)).toContain('Go home');
    expect(closes(log)).toHaveLength(0);
  });
});
