import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOSING_ATTR } from '../core/vk-overlay-motion.js';
import { isScrollLocked } from '../core/vk-overlay-focus.js';
import '../overlay/vk-confirm.js';
import '../overlay/vk-form-dialog.js';

const CONFIRM_EVENTS = ['vk-open', 'vk-confirm', 'vk-cancel', 'vk-close'];
const FORM_EVENTS = ['vk-open', 'vk-cancel', 'vk-close'];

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

function input(name, required = false) {
  const el = sized(document.createElement('input'));
  el.name = name;
  if (required) el.setAttribute('required', '');
  return el;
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

function mountConfirm() {
  const host = document.createElement('vk-confirm');
  host.setAttribute('title', 'Delete?');
  host.setAttribute('message', 'This cannot be undone.');
  const lightOne = button('Light one');
  const lightTwo = button('Light two');
  host.append(lightOne, lightTwo);
  const outside = button('Outside');
  document.body.append(host, outside);
  const cancel = sized(host.shadowRoot.querySelector('.btn-cancel'));
  const confirm = sized(host.shadowRoot.querySelector('.btn-confirm'));
  const backdrop = host.shadowRoot.querySelector('.backdrop');
  const panel = host.shadowRoot.querySelector('.panel');
  outside.focus();
  return { host, lightOne, lightTwo, cancel, confirm, backdrop, panel, outside };
}

function mountFormDialog({ withFields = true, dismissible = true } = {}) {
  const host = document.createElement('vk-form-dialog');
  host.setAttribute('title', 'Edit profile');
  if (!dismissible) host.setAttribute('dismissible', 'false');
  let firstField = null;
  let secondField = null;
  if (withFields) {
    firstField = input('name');
    secondField = input('email');
    host.append(firstField, secondField);
  }
  const outside = button('Outside');
  document.body.append(host, outside);
  const close = sized(host.shadowRoot.querySelector('.close'));
  const cancel = sized(host.shadowRoot.querySelector('.btn-cancel'));
  const submit = sized(host.shadowRoot.querySelector('.btn-submit'));
  const backdrop = host.shadowRoot.querySelector('.backdrop');
  const panel = host.shadowRoot.querySelector('.panel');
  outside.focus();
  return { host, firstField, secondField, close, cancel, submit, backdrop, panel, outside };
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

describe('vk-confirm', () => {
  it('opens from a connected open attribute on the last shadow button without events', () => {
    const host = document.createElement('vk-confirm');
    host.setAttribute('open', '');
    const light = button('Light');
    host.append(light);
    const events = recordEvents(host, CONFIRM_EVENTS);
    document.body.append(host);
    const cancel = sized(host.shadowRoot.querySelector('.btn-cancel'));
    const confirm = sized(host.shadowRoot.querySelector('.btn-confirm'));

    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(events).toEqual([]);

    flushFrame();
    expect(inside(host)).toBe(confirm);
    expect(inside(host)).not.toBe(cancel);
    expect(events).toEqual([]);
  });

  it('opens when the open attribute is set and emits no events', () => {
    const fixture = mountConfirm();
    const { host, confirm } = fixture;
    const events = recordEvents(host, CONFIRM_EVENTS);

    host.setAttribute('open', '');

    expect(host.hasAttribute('open')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(events).toEqual([]);
    expect(inside(host)).toBeNull();

    flushFrame();
    expect(inside(host)).toBe(confirm);
    expect(events).toEqual([]);
  });

  it('has no show() or close() method', () => {
    const { host } = mountConfirm();
    expect(host.show).toBeUndefined();
    expect(host.close).toBeUndefined();
  });

  const closeTriggers = [
    ['confirm()', (f) => f.host.confirm(), ['vk-confirm']],
    ['the confirm button', (f) => click(f.confirm), ['vk-confirm']],
    ['cancel()', (f) => f.host.cancel(), ['vk-cancel']],
    ['the cancel button', (f) => click(f.cancel), ['vk-cancel']],
    ['Escape', () => pressEscape(), ['vk-cancel']],
    ['a backdrop click', (f) => click(f.backdrop), ['vk-cancel']],
  ];

  for (const [label, trigger, expected] of closeTriggers) {
    it(`closes on ${label} with animation, restored focus and ${expected.join(', ')} only`, () => {
      const fixture = mountConfirm();
      const { host, panel, outside } = fixture;
      const events = recordEvents(host, CONFIRM_EVENTS);
      host.setAttribute('open', '');
      flushFrame();
      expect(inside(host)).toBe(fixture.confirm);

      trigger(fixture);

      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(host.hasAttribute('open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(events).toEqual([]);

      endCloseAnimation(host);

      expect(host.hasAttribute('open')).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      expect(document.activeElement).toBe(outside);
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(events.map((event) => event.name)).toEqual(expected);
      for (const event of events) {
        expect(event).toMatchObject({
          detail: {},
          open: false,
          closing: false,
          overflow: '',
          active: outside,
        });
      }

      vi.advanceTimersByTime(500);
      expect(events.map((event) => event.name)).toEqual(expected);
    });
  }

  it('closes with animation and a vk-cancel when the open attribute is removed', () => {
    const { host } = mountConfirm();
    const events = recordEvents(host, CONFIRM_EVENTS);
    host.setAttribute('open', '');
    flushFrame();

    host.removeAttribute('open');

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events).toEqual([]);

    endCloseAnimation(host);

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(events.map((event) => event.name)).toEqual(['vk-cancel']);
    expect(events[0]).toMatchObject({ detail: {}, open: false, closing: false, overflow: '' });
  });

  it('finishes the close on the 400 ms fallback timer', () => {
    const { host, outside } = mountConfirm();
    const events = recordEvents(host, CONFIRM_EVENTS);
    host.setAttribute('open', '');
    flushFrame();

    host.cancel();
    vi.advanceTimersByTime(399);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events.map((event) => event.name)).toEqual(['vk-cancel']);
  });

  it('ignores further close attempts, Tab and clicks while closing', () => {
    const fixture = mountConfirm();
    const { host, lightOne, confirm, cancel, backdrop } = fixture;
    const events = recordEvents(host, CONFIRM_EVENTS);
    host.setAttribute('open', '');
    flushFrame();
    lightOne.focus();

    host.cancel();
    host.cancel();
    host.confirm();
    pressEscape();
    click(backdrop);
    click(cancel);
    click(confirm);
    const tab = pressTab();

    expect(tab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(lightOne);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events).toEqual([]);

    endCloseAnimation(host);
    expect(events.map((event) => event.name)).toEqual(['vk-cancel']);
    vi.advanceTimersByTime(500);
    expect(events).toHaveLength(1);
  });

  it('clears open and data-closing in the same turn under reduced motion', () => {
    reducedMotion = true;
    const { host, outside } = mountConfirm();
    const events = recordEvents(host, CONFIRM_EVENTS);
    host.setAttribute('open', '');
    flushFrame();

    const changes = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changes.push([record.attributeName, host.hasAttribute(record.attributeName)]);
    });
    observer.observe(host, { attributes: true });
    host.cancel();
    changes.push(...observer.takeRecords().map((record) => [record.attributeName, host.hasAttribute(record.attributeName)]));
    observer.disconnect();

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events.map((event) => event.name)).toEqual(['vk-cancel']);
    expect(events[0]).toMatchObject({
      detail: {},
      open: false,
      closing: false,
      overflow: '',
      active: outside,
    });
    expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);
  });

  it('closes only inside shadow focusables and traps Tab there', () => {
    const fixture = mountConfirm();
    const { host, lightOne, cancel, confirm } = fixture;
    host.setAttribute('open', '');
    flushFrame();
    expect(inside(host)).toBe(confirm);

    lightOne.focus();
    const blocked = pressTab();
    expect(blocked.defaultPrevented).toBe(true);
    expect(inside(host)).toBe(cancel);

    confirm.focus();
    const wrap = pressTab();
    expect(wrap.defaultPrevented).toBe(true);
    expect(inside(host)).toBe(cancel);

    const back = pressTab(true);
    expect(back.defaultPrevented).toBe(true);
    expect(inside(host)).toBe(confirm);
  });

  it('stops Escape propagation when it cancels', () => {
    const { host } = mountConfirm();
    host.setAttribute('open', '');
    flushFrame();
    const reached = [];
    const listener = (event) => reached.push(event);
    window.addEventListener('keydown', listener);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    host.dispatchEvent(event);
    window.removeEventListener('keydown', listener);

    expect(reached).toEqual([]);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
  });

  it('unlocks scroll, emits nothing and does not restore focus on disconnect', () => {
    const fixture = mountConfirm();
    const { host, backdrop, outside } = fixture;
    const events = recordEvents(host, CONFIRM_EVENTS);
    host.setAttribute('open', '');
    flushFrame();
    expect(isScrollLocked(host)).toBe(true);

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).not.toBe(outside);
    pressEscape();
    click(backdrop);
    endCloseAnimation(host);
    vi.advanceTimersByTime(500);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events).toEqual([]);
  });
});

describe('vk-form-dialog', () => {
  it('opens from a connected open attribute on the first non-footer field without events', () => {
    const host = document.createElement('vk-form-dialog');
    host.setAttribute('open', '');
    const firstField = input('name');
    host.append(firstField);
    const events = recordEvents(host, FORM_EVENTS);
    document.body.append(host);
    sized(host.shadowRoot.querySelector('.close'));
    sized(host.shadowRoot.querySelector('.btn-cancel'));
    sized(host.shadowRoot.querySelector('.btn-submit'));

    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(inside(host)).toBeNull();
    expect(events).toEqual([]);

    flushFrame();
    expect(document.activeElement).toBe(firstField);
    expect(events).toEqual([]);
  });

  it('opens when the open attribute is set and emits no events', () => {
    const { host, firstField } = mountFormDialog();
    const events = recordEvents(host, FORM_EVENTS);

    host.setAttribute('open', '');

    expect(host.hasAttribute('open')).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);
    expect(events).toEqual([]);
    expect(inside(host)).toBeNull();

    flushFrame();
    expect(document.activeElement).toBe(firstField);
    expect(events).toEqual([]);
  });

  it('shows once with vk-open after focus save and scroll lock but before focus moves', () => {
    const { host, firstField, outside } = mountFormDialog();
    const events = recordEvents(host, FORM_EVENTS);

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
    expect(document.activeElement).toBe(firstField);
    expect(events).toHaveLength(1);
  });

  const closeTriggers = [
    ['cancel()', (f) => f.host.cancel(), ['vk-cancel', 'vk-close']],
    ['the cancel button', (f) => click(f.cancel), ['vk-cancel', 'vk-close']],
    ['the close button', (f) => click(f.close), ['vk-cancel', 'vk-close']],
    ['Escape', () => pressEscape(), ['vk-cancel', 'vk-close']],
    ['a backdrop click', (f) => click(f.backdrop), ['vk-cancel', 'vk-close']],
    ['close()', (f) => f.host.close(), ['vk-close']],
  ];

  for (const [label, trigger, expected] of closeTriggers) {
    it(`closes on ${label} with animation, restored focus and ${expected.join(' then ')}`, () => {
      const fixture = mountFormDialog();
      const { host, panel, outside } = fixture;
      const events = recordEvents(host, FORM_EVENTS);
      host.show();
      flushFrame();
      expect(document.activeElement).toBe(fixture.firstField);

      trigger(fixture);

      expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
      expect(host.hasAttribute('open')).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(events.map((event) => event.name)).toEqual(['vk-open']);

      endCloseAnimation(host);

      expect(host.hasAttribute('open')).toBe(false);
      expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
      expect(document.body.style.overflow).toBe('');
      expect(isScrollLocked(host)).toBe(false);
      expect(document.activeElement).toBe(outside);
      expect(host.shadowRoot.querySelector('.panel')).toBe(panel);
      expect(events.map((event) => event.name)).toEqual(['vk-open', ...expected]);
      for (const event of events.slice(1)) {
        expect(event).toMatchObject({
          detail: {},
          open: false,
          closing: false,
          overflow: '',
          active: outside,
        });
      }

      vi.advanceTimersByTime(500);
      expect(events.map((event) => event.name)).toEqual(['vk-open', ...expected]);
    });
  }

  it('closes with animation and cancel then close events when the open attribute is removed', () => {
    const { host } = mountFormDialog();
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();

    host.removeAttribute('open');

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events.map((event) => event.name)).toEqual(['vk-open']);

    endCloseAnimation(host);

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(events.map((event) => event.name)).toEqual(['vk-open', 'vk-cancel', 'vk-close']);
    for (const event of events.slice(1)) {
      expect(event).toMatchObject({ detail: {}, open: false, closing: false, overflow: '' });
    }
  });

  it('finishes the close on the 400 ms fallback timer', () => {
    const { host, outside } = mountFormDialog();
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();

    host.cancel();
    vi.advanceTimersByTime(399);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events.map((event) => event.name)).toEqual(['vk-open']);

    vi.advanceTimersByTime(1);
    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events.map((event) => event.name)).toEqual(['vk-open', 'vk-cancel', 'vk-close']);
  });

  it('ignores further close attempts, Tab and show while closing', () => {
    const fixture = mountFormDialog();
    const { host, firstField, close, cancel, backdrop } = fixture;
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();
    firstField.focus();

    host.cancel();
    host.cancel();
    host.close();
    host.show();
    pressEscape();
    click(backdrop);
    click(close);
    click(cancel);
    const tab = pressTab();

    expect(tab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(firstField);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    expect(events.map((event) => event.name)).toEqual(['vk-open']);

    endCloseAnimation(host);
    expect(events.map((event) => event.name)).toEqual(['vk-open', 'vk-cancel', 'vk-close']);
    vi.advanceTimersByTime(500);
    expect(events).toHaveLength(3);
  });

  it('clears open and data-closing in the same turn under reduced motion', () => {
    reducedMotion = true;
    const { host, outside } = mountFormDialog();
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();

    const changes = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) changes.push([record.attributeName, host.hasAttribute(record.attributeName)]);
    });
    observer.observe(host, { attributes: true });
    host.cancel();
    changes.push(...observer.takeRecords().map((record) => [record.attributeName, host.hasAttribute(record.attributeName)]));
    observer.disconnect();

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(outside);
    expect(events.map((event) => event.name)).toEqual(['vk-open', 'vk-cancel', 'vk-close']);
    for (const event of events.slice(1)) {
      expect(event).toMatchObject({
        detail: {},
        open: false,
        closing: false,
        overflow: '',
        active: outside,
      });
    }
    expect(changes.some(([name, present]) => name === CLOSING_ATTR && present)).toBe(false);
  });

  it('opens on the first non-footer field, skipping the close button and footer buttons', () => {
    const { host, firstField, secondField } = mountFormDialog();

    host.show();
    flushFrame();

    expect(document.activeElement).toBe(firstField);
    expect(document.activeElement).not.toBe(secondField);
  });

  it('falls back to the panel when no non-footer control is focusable', () => {
    const { host, panel } = mountFormDialog({ withFields: false });

    host.show();
    flushFrame();

    expect(inside(host)).toBe(panel);
  });

  it('traps Tab across shadow and light focusables and wraps at both ends', () => {
    const { host, firstField, secondField, close } = mountFormDialog();
    host.show();
    flushFrame();

    secondField.focus();
    const forward = pressTab();
    expect(forward.defaultPrevented).toBe(true);
    expect(inside(host)).toBe(close);

    const backward = pressTab(true);
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(secondField);

    firstField.focus();
    const middle = pressTab();
    expect(middle.defaultPrevented).toBe(false);
  });

  it('stays open on Escape and backdrop when dismissible is false and lets Escape propagate', () => {
    const fixture = mountFormDialog({ dismissible: false });
    const { host, firstField, backdrop } = fixture;
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();

    const reached = [];
    const listener = (event) => reached.push(event);
    window.addEventListener('keydown', listener);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    host.dispatchEvent(event);
    window.removeEventListener('keydown', listener);

    expect(reached).toEqual([event]);
    click(backdrop);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement).toBe(firstField);
    expect(events.map((entry) => entry.name)).toEqual(['vk-open']);
    vi.advanceTimersByTime(500);
    expect(events.map((entry) => entry.name)).toEqual(['vk-open']);
  });

  it('stops Escape propagation when dismissal is allowed', () => {
    const { host } = mountFormDialog();
    host.show();
    flushFrame();
    const reached = [];
    const listener = (event) => reached.push(event);
    window.addEventListener('keydown', listener);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    host.dispatchEvent(event);
    window.removeEventListener('keydown', listener);

    expect(reached).toEqual([]);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
  });

  it('still cancels through the .close button when dismissible is false', () => {
    const fixture = mountFormDialog({ dismissible: false });
    const { host, close } = fixture;
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();

    click(close);

    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endCloseAnimation(host);
    expect(host.hasAttribute('open')).toBe(false);
    expect(events.map((event) => event.name)).toEqual(['vk-open', 'vk-cancel', 'vk-close']);
  });

  it('keeps the dialog open while submitting except through close()', () => {
    const fixture = mountFormDialog();
    const { host } = fixture;
    host.show();
    flushFrame();
    const events = recordEvents(host, FORM_EVENTS);
    host.setAttribute('submitting', '');

    const close = sized(host.shadowRoot.querySelector('.close'));
    const backdrop = host.shadowRoot.querySelector('.backdrop');

    pressEscape();
    click(backdrop);
    click(close);
    host.cancel();
    host.removeAttribute('open');

    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(host.hasAttribute('submitting')).toBe(true);
    expect(events).toEqual([]);

    host.close();
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(true);
    endCloseAnimation(host);

    expect(host.hasAttribute('open')).toBe(false);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(events.map((event) => event.name)).toEqual(['vk-close']);
  });

  it('clears the validation error summary on cancel() and close()', () => {
    const { host } = mountFormDialog();
    const required = input('requiredField', true);
    required.setAttribute('label', 'Required field');
    host.append(required);
    host.show();
    flushFrame();

    host.requestSubmit();
    expect(host.shadowRoot.querySelector('.summary')).not.toBeNull();
    host.cancel();
    endCloseAnimation(host);
    expect(host.shadowRoot.querySelector('.summary')).toBeNull();

    host.show();
    flushFrame();
    host.requestSubmit();
    expect(host.shadowRoot.querySelector('.summary')).not.toBeNull();
    host.close();
    endCloseAnimation(host);
    expect(host.shadowRoot.querySelector('.summary')).toBeNull();
  });

  it('unlocks scroll, emits nothing and does not restore focus on disconnect', () => {
    const fixture = mountFormDialog();
    const { host, backdrop, outside } = fixture;
    const events = recordEvents(host, FORM_EVENTS);
    host.show();
    flushFrame();
    expect(isScrollLocked(host)).toBe(true);

    host.remove();

    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(host)).toBe(false);
    expect(document.activeElement).not.toBe(outside);
    pressEscape();
    click(backdrop);
    endCloseAnimation(host);
    vi.advanceTimersByTime(500);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.hasAttribute(CLOSING_ATTR)).toBe(false);
    expect(events.map((event) => event.name)).toEqual(['vk-open']);
  });
});
