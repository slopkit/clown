import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  focusableIn,
  isScrollLocked,
  lockScroll,
  trapTab,
  unlockScroll,
} from '../core/vk-overlay-focus.js';
import '../overlay/vk-modal.js';
import '../overlay/vk-drawer.js';
import '../overlay/vk-confirm.js';
import '../overlay/vk-form-dialog.js';
import '../overlay/vk-drawer-sidebar.js';
import '../overlay/vk-dock.js';
import '../media/vk-lightbox.js';
import '../navigation/vk-command-palette.js';

function sized(el) {
  Object.defineProperty(el, 'offsetWidth', { value: 10, configurable: true });
  Object.defineProperty(el, 'offsetHeight', { value: 10, configurable: true });
  return el;
}

function hostWithShadow() {
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  return { host, shadow };
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (cb) => {
    cb(0);
    return 0;
  });
});

afterEach(() => {
  document.body.innerHTML = '';
  document.body.style.overflow = '';
  vi.unstubAllGlobals();
});

it('defines every overlay that shares the helpers', () => {
  for (const tag of [
    'vk-modal',
    'vk-drawer',
    'vk-confirm',
    'vk-form-dialog',
    'vk-drawer-sidebar',
    'vk-dock',
    'vk-lightbox',
    'vk-command-palette',
  ]) {
    expect(customElements.get(tag)).toBeTruthy();
  }
});

describe('focusableIn', () => {
  it('lists visible focusables shadow first, then light DOM, skipping hidden ones', () => {
    const { host, shadow } = hostWithShadow();
    const hidden = document.createElement('button');
    const shadowButton = sized(document.createElement('button'));
    const shadowLink = sized(document.createElement('a'));
    shadowLink.href = '#';
    shadow.append(hidden, shadowButton, shadowLink);
    const lightButton = sized(document.createElement('button'));
    host.append(lightButton);

    expect(focusableIn(host)).toEqual([shadowButton, shadowLink, lightButton]);
    expect(focusableIn(host, { light: false })).toEqual([
      shadowButton,
      shadowLink,
    ]);
  });
});

describe('trapTab', () => {
  it('keeps Tab on the first focusable when the active node is outside', () => {
    const { host, shadow } = hostWithShadow();
    const first = sized(document.createElement('button'));
    const last = sized(document.createElement('button'));
    shadow.append(first, last);
    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });

    trapTab(host, event);

    expect(event.defaultPrevented).toBe(true);
    expect(shadow.activeElement).toBe(first);
  });

  it('wraps forward from the last focusable to the first', () => {
    const { host, shadow } = hostWithShadow();
    const first = sized(document.createElement('button'));
    const last = sized(document.createElement('button'));
    shadow.append(first, last);
    last.focus();
    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });

    trapTab(host, event);

    expect(event.defaultPrevented).toBe(true);
    expect(shadow.activeElement).toBe(first);
  });

  it('wraps backward from the first focusable to the last', () => {
    const { host, shadow } = hostWithShadow();
    const first = sized(document.createElement('button'));
    const last = sized(document.createElement('button'));
    shadow.append(first, last);
    first.focus();
    const event = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      cancelable: true,
    });

    trapTab(host, event);

    expect(event.defaultPrevented).toBe(true);
    expect(shadow.activeElement).toBe(last);
  });

  it('prevents Tab when there is no focusable element', () => {
    const { host } = hostWithShadow();
    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });

    trapTab(host, event);

    expect(event.defaultPrevented).toBe(true);
  });
});

describe('scroll lock', () => {
  it('saves the body overflow, locks it, and restores it once', () => {
    const host = document.createElement('div');
    document.body.style.overflow = 'clip';

    lockScroll(host);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(host)).toBe(true);

    lockScroll(host);
    expect(document.body.style.overflow).toBe('hidden');

    unlockScroll(host);
    expect(document.body.style.overflow).toBe('clip');
    expect(isScrollLocked(host)).toBe(false);

    unlockScroll(host);
    expect(document.body.style.overflow).toBe('clip');
  });

  it('locks scroll while vk-modal is open and releases it on disconnect', () => {
    const modal = document.createElement('vk-modal');
    modal.setAttribute('open', '');
    document.body.append(modal);
    expect(document.body.style.overflow).toBe('hidden');
    expect(isScrollLocked(modal)).toBe(true);

    modal.remove();
    expect(document.body.style.overflow).toBe('');
    expect(isScrollLocked(modal)).toBe(false);
  });
});
