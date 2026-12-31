export function kebabToCamel(str) {
  return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

export function camelToKebab(str) {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

export function debounce(fn, ms = 100) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function isDarkMode() {
  return document.documentElement.getAttribute('data-vk-theme') === 'dark' ||
    (document.documentElement.getAttribute('data-vk-theme') !== 'light' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
}

export function attr(el, name, defaultValue = null) {
  return el.hasAttribute(name) ? el.getAttribute(name) : defaultValue;
}

export function boolAttr(el, name) {
  return el.hasAttribute(name);
}

/**
 * Escape a value for safe interpolation into an HTML string (innerHTML).
 * Use this for any attribute/property-derived text that is injected into a
 * template literal, to prevent markup injection and breakage on quotes/angles.
 * Do NOT use it for content you intend to render as HTML.
 */
export function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Load an external script and settle on its load. The caller keeps any memo of
 * the promise; `errorMessage` is the message a failed load rejects with.
 * @param {string} src
 * @param {string} [errorMessage]
 * @returns {Promise<void>}
 */
export function loadScript(src, errorMessage = 'Failed to load script') {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(errorMessage));
    document.head.append(script);
  });
}

/**
 * Announce `text` in a live region on the next frame, clearing it first so the
 * same message is spoken again. Pass a function when the text has to be read
 * at frame time, from state the call just changed.
 * @param {Element | null} live
 * @param {string | (() => string)} text
 */
export function announce(live, text) {
  if (!live) return;
  live.textContent = '';
  requestAnimationFrame(() => {
    live.textContent = typeof text === 'function' ? text() : text;
  });
}

/** @template POC — parse HTML into a cached <template> (once per key). */
export function cachedTemplate(key, html) {
  cachedTemplate._cache ??= new Map();
  if (!cachedTemplate._cache.has(key)) {
    const el = document.createElement('template');
    el.innerHTML = html;
    cachedTemplate._cache.set(key, el);
  }
  return cachedTemplate._cache.get(key);
}

/** Clone a cached template into shadow root on first mount only. */
export function mountShadowOnce(shadow, key, html) {
  if (shadow.firstElementChild) return false;
  shadow.append(document.importNode(cachedTemplate(key, html).content, true));
  return true;
}

/** Apply sidecar CSS to an open shadow root via an injected <style> tag. */
export function adoptShadowStyles(shadow, cssText) {
  if (!cssText) return;
  let el = shadow.querySelector('style[data-vk-adopted]');
  if (!el) {
    el = document.createElement('style');
    el.setAttribute('data-vk-adopted', '');
    shadow.prepend(el);
  }
  el.textContent = cssText;
}

/** Read a resolved --vk-breakpoint-* length from :root (or an element). */
export function readBreakpoint(token, fallback, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(token).trim() || fallback;
}

/** @param {string} token --vk-breakpoint-* custom property on :root */
export function matchBreakpoint(token = '--vk-breakpoint-sidebar', fallback = '880px') {
  const px = readBreakpoint(token, fallback);
  return window.matchMedia(`(max-width: ${px})`);
}

/** Toggle html[data-vk-bp-*] attributes from breakpoint tokens. */
export function syncBreakpointAttributes(tokens) {
  const root = document.documentElement;
  for (const [attr, { token, fallback }] of Object.entries(tokens)) {
    root.toggleAttribute(attr, matchBreakpoint(token, fallback).matches);
  }
}

/** Keep html[data-vk-bp-*] in sync on viewport changes. Returns cleanup. */
export function watchBreakpointAttributes(tokens) {
  const lists = Object.values(tokens).map(({ token, fallback }) => matchBreakpoint(token, fallback));
  const sync = () => syncBreakpointAttributes(tokens);
  sync();
  lists.forEach((mq) => mq.addEventListener('change', sync));
  return () => lists.forEach((mq) => mq.removeEventListener('change', sync));
}

export const VK_BREAKPOINT_ATTRS = {
  'data-vk-bp-xs': { token: '--vk-breakpoint-xs', fallback: '480px' },
  'data-vk-bp-sm': { token: '--vk-breakpoint-sm', fallback: '640px' },
  'data-vk-bp-md': { token: '--vk-breakpoint-md', fallback: '768px' },
  'data-vk-bp-sidebar': { token: '--vk-breakpoint-sidebar', fallback: '880px' },
};
