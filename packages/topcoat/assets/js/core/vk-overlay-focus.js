/**
 * Focus trap and body scroll lock shared by the overlay elements
 * (modal, drawer, confirm, form-dialog, drawer-sidebar, dock, lightbox,
 * command-palette). `vk-overlay-lifecycle.js` owns their open and close
 * lifecycle; these helpers own the keyboard and page-scroll side of being
 * modal.
 */

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

const visible = (el) =>
  el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;

/**
 * Focusable descendants in tab order: the shadow tree first, then light DOM
 * children. Pass `{ light: false }` for an overlay whose content is only its
 * own shadow markup.
 * @param {HTMLElement} host
 * @param {{ light?: boolean }} [options]
 */
export function focusableIn(host, { light = true } = {}) {
  const inShadow = [...host.shadowRoot.querySelectorAll(FOCUSABLE)].filter(visible);
  if (!light) return inShadow;
  const inLight = [...host.querySelectorAll(FOCUSABLE)].filter(visible);
  return [...inShadow, ...inLight];
}

/**
 * Keep Tab and Shift+Tab inside the overlay.
 * @param {HTMLElement} host
 * @param {KeyboardEvent} event
 * @param {{ light?: boolean }} [options]
 */
export function trapTab(host, event, options) {
  const focusables = focusableIn(host, options);
  if (!focusables.length) {
    event.preventDefault();
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = host.shadowRoot.activeElement || document.activeElement;
  if (!focusables.includes(active)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

/** Inline body overflow saved per locked host, so unlock restores it. */
const lockedOverflow = new WeakMap();

export function lockScroll(host) {
  if (lockedOverflow.has(host)) return;
  lockedOverflow.set(host, document.body.style.overflow);
  document.body.style.overflow = 'hidden';
}

export function unlockScroll(host) {
  if (!lockedOverflow.has(host)) return;
  document.body.style.overflow = lockedOverflow.get(host) || '';
  lockedOverflow.delete(host);
}

export function isScrollLocked(host) {
  return lockedOverflow.has(host);
}
