/**
 * Open and close lifecycle shared by the overlay elements. Each element calls
 * `createOverlayLifecycle` with one configuration object that states its
 * differences: focus target and Tab trap scope, dismiss rules, close
 * animation, scroll-lock ownership, events per path, extra keys, listeners
 * and click targets, and element-local hooks.
 */
import { animateOverlayClose, CLOSING_ATTR, resolveOpenAttributeChange } from '@slopkit/core/vk-overlay-motion.js';
import { focusableIn, lockScroll, trapTab, unlockScroll } from '@slopkit/core/vk-overlay-focus.js';

const states = new WeakMap();

function stateFor(host) {
  let state = states.get(host);
  if (!state) {
    state = { active: false, previousFocus: null, ignoreAttribute: false, handlers: null };
    states.set(host, state);
  }
  return state;
}

function resolveTarget(host, target) {
  if (typeof target === 'function') return target(host);
  if (target === 'shadow') return host.shadowRoot;
  if (target === 'document') return document;
  if (target === 'window') return window;
  if (target === 'host') return host;
  return target;
}

function ruleAllows(rule, host) {
  if (typeof rule === 'function') return rule(host);
  return rule !== false;
}

/**
 * @param {object} [config]
 * @param {'first' | 'last' | ((host: HTMLElement, focusables: HTMLElement[]) => Element | null)} [config.focusTarget]
 * @param {{ light?: boolean }} [config.focusScope] passed to `focusableIn`
 * @param {string} [config.panelSelector] focus fallback when no focusable is found
 * @param {boolean | object} [config.trapTab] `false` opts out; an object is passed to `trapTab`
 * @param {boolean} [config.restoreFocus] `false` leaves focus where it is on close
 * @param {boolean} [config.lockScroll] `false` means the element owns the body scroll lock
 * @param {(host: HTMLElement) => boolean} [config.guard] overlay-mode guard for focus, scroll and Tab
 * @param {'resolved' | 'direct'} [config.openAttribute='resolved'] `resolved` animates close and skips re-render; `direct` mirrors the attribute and closes without animation
 * @param {boolean} [config.animated] `false` clears `open` without `data-closing`
 * @param {string[]} [config.animationSelectors]
 * @param {number} [config.fallbackMs]
 * @param {boolean | ((host: HTMLElement) => boolean)} [config.dismissOnEscape]
 * @param {boolean | ((host: HTMLElement) => boolean)} [config.dismissOnBackdrop]
 * @param {string} [config.backdropSelector]
 * @param {string[]} [config.closeSelectors] click targets calling `dismiss`
 * @param {{ selector: string, handler: (host: HTMLElement, event: Event) => void }[]} [config.clickTargets]
 * @param {Record<string, (host: HTMLElement, event: KeyboardEvent) => void>} [config.keyHandlers]
 * @param {(host: HTMLElement, event: Event) => void} [config.onClick] click hook after the backdrop, close and extra click targets
 * @param {{ target: string | EventTarget | ((host: HTMLElement) => EventTarget), type: string, handler: (host: HTMLElement, event: Event) => void, options?: object }[]} [config.listeners]
 * @param {(host: HTMLElement, api: object) => void} [config.dismiss] overrides the default close on Escape, backdrop, close targets and an `open` attribute removal
 * @param {{ connect?: string[], attribute?: string[], show?: string[], close?: string[] }} [config.events] `connect` and `attribute` events fire before focus is saved and scroll is locked; `show` events fire after the open path with focus saved and scroll locked, before the focus frame; `close` events fire after scroll unlock and focus restore
 * @param {(host: HTMLElement, name: string) => void} [config.emit]
 * @param {(host: HTMLElement) => void} [config.onBeforeOpen] runs before the guard and open events
 * @param {(host: HTMLElement) => void} [config.onOpen] runs after scroll lock and before the focus frame
 * @param {(host: HTMLElement) => void} [config.onClose] runs after unlock and before focus restore
 * @param {(host: HTMLElement) => void} [config.onClosed] runs after focus restore
 * @param {(host: HTMLElement) => void} [config.onDisconnect]
 */
export function createOverlayLifecycle(config = {}) {
  const events = {
    connect: [],
    attribute: [],
    show: ['vk-open'],
    close: ['vk-close'],
    ...(config.events || {}),
  };

  function emitEvent(host, name) {
    if (typeof config.emit === 'function') return config.emit(host, name);
    if (typeof host.emit === 'function') return host.emit(name);
    host.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: {} }));
  }

  function emit(host, names) {
    for (const name of names || []) emitEvent(host, name);
  }

  function panel(host) {
    return host.shadowRoot?.querySelector(config.panelSelector || '.panel');
  }

  function focusElement(host, focusables) {
    const rule = config.focusTarget ?? 'first';
    if (typeof rule === 'function') return rule(host, focusables);
    if (rule === 'last') return focusables[focusables.length - 1] || panel(host);
    return focusables[0] || panel(host);
  }

  function openPath(host, path) {
    const state = stateFor(host);
    if (state.active) return;
    state.active = true;
    config.onBeforeOpen?.(host);
    if (config.guard && !config.guard(host)) return;
    emit(host, events[path]);
    if (config.restoreFocus !== false) state.previousFocus = document.activeElement;
    if (config.lockScroll !== false) lockScroll(host);
    config.onOpen?.(host);
    requestAnimationFrame(() => {
      const focusables = focusableIn(host, config.focusScope ?? { light: true });
      focusElement(host, focusables)?.focus?.();
    });
  }

  function completeClose(host) {
    const state = stateFor(host);
    if (!state.active) return;
    state.active = false;
    if (config.lockScroll !== false) unlockScroll(host);
    config.onClose?.(host);
    const target = state.previousFocus;
    state.previousFocus = null;
    if (config.restoreFocus !== false && target && typeof target.focus === 'function') {
      target.focus();
    }
    config.onClosed?.(host);
  }

  function closePath(host, options = {}) {
    if (!host.hasAttribute('open') || host.hasAttribute(CLOSING_ATTR)) return;
    if (options.canClose && !options.canClose(host)) return;
    const names = options.events ?? events.close;
    if (config.animated === false) {
      const state = stateFor(host);
      state.ignoreAttribute = true;
      host.removeAttribute('open');
      state.ignoreAttribute = false;
      completeClose(host);
      emit(host, names);
      return;
    }
    animateOverlayClose(host, {
      selectors: config.animationSelectors ?? ['.backdrop', '.panel'],
      fallbackMs: config.fallbackMs ?? 400,
      onComplete: () => {
        completeClose(host);
        emit(host, names);
      },
    });
  }

  function dismiss(host) {
    if (typeof config.dismiss === 'function') {
      config.dismiss(host, api);
      return;
    }
    closePath(host);
  }

  function handleClick(host, event) {
    if (host.hasAttribute(CLOSING_ATTR)) return;
    const target = event.target;
    const backdrop = config.backdropSelector ?? '.backdrop';
    if (backdrop && target?.closest?.(backdrop) && ruleAllows(config.dismissOnBackdrop ?? true, host)) {
      dismiss(host);
      return;
    }
    for (const selector of config.closeSelectors ?? ['.close']) {
      if (target?.closest?.(selector)) {
        dismiss(host);
        return;
      }
    }
    for (const entry of config.clickTargets || []) {
      if (target?.closest?.(entry.selector)) {
        entry.handler(host, event);
        return;
      }
    }
    config.onClick?.(host, event);
  }

  function handleKeydown(host, event) {
    if (host.hasAttribute(CLOSING_ATTR) || !host.hasAttribute('open')) return;
    if (event.key === 'Escape') {
      if (ruleAllows(config.dismissOnEscape ?? true, host)) {
        event.stopPropagation();
        dismiss(host);
      }
      return;
    }
    const extraKey = config.keyHandlers?.[event.key];
    if (extraKey) {
      extraKey(host, event);
      return;
    }
    if (event.key === 'Tab' && config.trapTab !== false) {
      if (config.guard && !config.guard(host)) return;
      const options = typeof config.trapTab === 'object' ? config.trapTab : undefined;
      trapTab(host, event, options);
    }
  }

  const api = {
    connect(host) {
      const state = stateFor(host);
      const click = (event) => handleClick(host, event);
      const keydown = (event) => handleKeydown(host, event);
      host.shadowRoot.addEventListener('click', click);
      document.addEventListener('keydown', keydown);
      const extra = [];
      for (const entry of config.listeners || []) {
        const target = resolveTarget(host, entry.target);
        const bound = (event) => entry.handler(host, event);
        target.addEventListener(entry.type, bound, entry.options);
        extra.push({ target, type: entry.type, bound, options: entry.options });
      }
      state.handlers = { click, keydown, extra };
      if (host.hasAttribute('open')) openPath(host, 'connect');
    },

    disconnect(host) {
      const state = stateFor(host);
      if (state.handlers) {
        const { click, keydown, extra } = state.handlers;
        host.shadowRoot.removeEventListener('click', click);
        document.removeEventListener('keydown', keydown);
        for (const entry of extra) {
          entry.target.removeEventListener(entry.type, entry.bound, entry.options);
        }
        state.handlers = null;
      }
      if (config.lockScroll !== false) unlockScroll(host);
      state.active = false;
      state.previousFocus = null;
      config.onDisconnect?.(host);
    },

    attributeChanged(host, name, oldVal, newVal) {
      if (name !== 'open') return false;
      const state = stateFor(host);
      if (state.ignoreAttribute || oldVal === newVal) return true;
      if (config.openAttribute === 'direct') {
        if (!host.isConnected) return true;
        if (newVal !== null) openPath(host, 'attribute');
        else completeClose(host);
        return true;
      }
      const action = resolveOpenAttributeChange(host, name, oldVal, newVal, () => dismiss(host));
      if (action === 'open' && host.isConnected) openPath(host, 'attribute');
      return true;
    },

    show(host) {
      if (host.hasAttribute('open')) return;
      host.setAttribute('open', '');
      emit(host, events.show);
    },

    /** @param {{ events?: string[], canClose?: (host: HTMLElement) => boolean }} [options] */
    close(host, options = {}) {
      closePath(host, options);
    },
  };

  return api;
}
