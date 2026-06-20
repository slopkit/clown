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
