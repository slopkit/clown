export const CLOSING_ATTR = 'data-closing';

export function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Animate overlay exit, then remove open and invoke onComplete.
 * Mirrors vk-toast _dismiss: animationend + fallback timeout.
 */
export function animateOverlayClose(host, { selectors = [], onComplete, fallbackMs = 400 } = {}) {
  if (!host.hasAttribute('open')) {
    onComplete?.();
    return;
  }
  if (host.hasAttribute(CLOSING_ATTR)) return;

  host.setAttribute(CLOSING_ATTR, '');

  const finish = () => {
    host.removeAttribute('open');
    host.removeAttribute(CLOSING_ATTR);
    onComplete?.();
  };

  if (prefersReducedMotion()) {
    finish();
    return;
  }

  const root = host.shadowRoot;
  if (!root || !selectors.length) {
    setTimeout(finish, fallbackMs);
    return;
  }

  const targets = selectors.flatMap((sel) => [...root.querySelectorAll(sel)]);
  if (!targets.length) {
    setTimeout(finish, fallbackMs);
    return;
  }

  let done = false;
  const complete = () => {
    if (done) return;
    done = true;
    finish();
  };

  let pending = targets.length;
  const onAnimEnd = () => {
    pending -= 1;
    if (pending <= 0) complete();
  };

  for (const el of targets) {
    el.addEventListener('animationend', onAnimEnd, { once: true });
  }
  setTimeout(complete, fallbackMs);
}

/**
 * Handle external open=false by re-setting open and delegating to closeFn.
 * @returns {'open' | 'closing' | 'animate' | null}
 */
export function resolveOpenAttributeChange(host, name, oldVal, newVal, closeFn) {
  if (name !== 'open' || oldVal === newVal) return null;
  if (newVal !== null) return 'open';
  if (host.hasAttribute(CLOSING_ATTR)) return 'closing';
  host.setAttribute('open', '');
  closeFn();
  return 'animate';
}
