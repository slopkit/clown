import { ALL_TOKEN_NAMES, STORAGE_KEY, TOKEN_GROUPS } from './vk-theme-tokens.js';

export { TOKEN_GROUPS, ALL_TOKEN_NAMES, STORAGE_KEY } from './vk-theme-tokens.js';

const OVERRIDE_ATTR = 'data-vk-theme-override';
const PREVIEW_MESSAGE = 'vk-theme-apply';
const PREVIEW_READY = 'vk-theme-preview-ready';

/** @typedef {Record<string, string>} TokenMap */
/** @typedef {{ id: string, name: string, createdAt: string, updatedAt: string, light: TokenMap, dark: TokenMap }} SavedTheme */

let overrideEl = null;

/* ------------------------------------------------------------------ *
 * Color utilities
 * ------------------------------------------------------------------ */

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function parseHex(hex) {
  const m = String(hex).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

export function hexToRgb(hex) {
  return parseHex(hex);
}

export function rgbToHex(r, g, b) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function hexToHsl(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return { h: 0, s: 0, l: 50 };
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      default: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0; let g = 0; let b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function mixHex(a, b, ratio) {
  const A = parseHex(a);
  const B = parseHex(b);
  if (!A || !B) return a;
  const t = clamp(ratio, 0, 1);
  return rgbToHex(
    A.r + (B.r - A.r) * t,
    A.g + (B.g - A.g) * t,
    A.b + (B.b - A.b) * t,
  );
}

function rgbaFromHsl(h, s, l, a) {
  const hex = hslToHex(h, s, l);
  const rgb = parseHex(hex);
  if (!rgb) return `rgba(0,0,0,${a})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
}

/** Normalize a color string to #rrggbb when possible. */
export function normalizeColor(value) {
  const v = String(value || '').trim();
  if (!v) return '#000000';
  if (v.startsWith('#')) {
    const rgb = parseHex(v);
    return rgb ? rgbToHex(rgb.r, rgb.g, rgb.b) : v;
  }
  if (v.startsWith('rgb')) {
    const m = v.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
    if (m) return rgbToHex(+m[1], +m[2], +m[3]);
  }
  return v;
}

/* ------------------------------------------------------------------ *
 * Read / apply overrides
 * ------------------------------------------------------------------ */

function getOverrideEl(doc = document) {
  return doc.head.querySelector(`style[${OVERRIDE_ATTR}]`);
}

function ensureOverrideEl(doc = document) {
  let el = getOverrideEl(doc);
  if (!el) {
    el = doc.createElement('style');
    el.setAttribute(OVERRIDE_ATTR, '');
    doc.head.appendChild(el);
  }
  return el;
}

function mapToCssBlock(selector, map) {
  const entries = Object.entries(map || {}).filter(([, v]) => v != null && v !== '');
  if (!entries.length) return '';
  const lines = entries.map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `${selector} {\n${lines}\n}`;
}

/**
 * Apply theme overrides to a document.
 * @param {{ light?: TokenMap, dark?: TokenMap }} overrides
 * @param {Document} [doc]
 */
export function applyThemeOverrides(overrides, doc = document) {
  const light = overrides?.light || {};
  const dark = overrides?.dark || {};
  const blocks = [
    mapToCssBlock(':root', light),
    mapToCssBlock('[data-vk-theme="dark"]', dark),
  ].filter(Boolean);

  const el = ensureOverrideEl(doc);
  if (!blocks.length) {
    el.remove();
    return;
  }
  el.textContent = blocks.join('\n\n');
}

export function clearThemeOverrides(doc = document) {
  getOverrideEl(doc)?.remove();
}

/**
 * Read resolved token values from computed styles for a mode.
 * @param {'light'|'dark'} mode
 * @param {Document} [doc]
 * @returns {TokenMap}
 */
export function readComputedTokens(mode = 'light', doc = document) {
  const root = doc.documentElement;
  const prev = root.getAttribute('data-vk-theme');
  if (mode === 'dark') root.setAttribute('data-vk-theme', 'dark');
  else root.removeAttribute('data-vk-theme');

  const cs = getComputedStyle(root);
  /** @type {TokenMap} */
  const map = {};
  for (const name of ALL_TOKEN_NAMES) {
    map[name] = cs.getPropertyValue(name).trim();
  }

  if (prev == null) root.removeAttribute('data-vk-theme');
  else root.setAttribute('data-vk-theme', prev);

  return map;
}

/**
 * Snapshot current effective theme (base + any overrides).
 */
export function captureCurrentTheme(doc = document) {
  return {
    light: readComputedTokens('light', doc),
    dark: readComputedTokens('dark', doc),
  };
}

/* ------------------------------------------------------------------ *
 * Export / import
 * ------------------------------------------------------------------ */

export function exportThemeCss(theme, name = 'Custom Theme') {
  const light = theme?.light || {};
  const dark = theme?.dark || {};
  const header = `/**\n * Viber Kit Theme: ${name}\n * Generated by Theme Editor\n */\n`;
  const blocks = [
    mapToCssBlock(':root', light),
    mapToCssBlock('[data-vk-theme="dark"]', dark),
  ].filter(Boolean);
  return header + blocks.join('\n\n') + '\n';
}

export function exportThemeJson(theme, name = 'Custom Theme') {
  return JSON.stringify({ name, version: 1, ...theme }, null, 2);
}

/**
 * Parse CSS text into { light, dark } token maps.
 * @param {string} css
 */
export function parseThemeCss(css) {
  /** @type {TokenMap} */
  const light = {};
  /** @type {TokenMap} */
  const dark = {};
  const blocks = css.split(/\}/);
  for (const block of blocks) {
    const selectorMatch = block.match(/([^{]+)\{/);
    if (!selectorMatch) continue;
    const selector = selectorMatch[1].trim();
    const isDark = selector.includes('[data-vk-theme="dark"]') || selector.includes('[data-vk-theme=dark]');
    const isRoot = selector === ':root' || selector.startsWith(':root');
    if (!isRoot && !isDark) continue;
    const target = isDark ? dark : light;
    const re = /(--vk-[\w-]+)\s*:\s*([^;]+)/g;
    let m;
    while ((m = re.exec(block)) !== null) {
      target[m[1]] = m[2].trim();
    }
  }
  return { light, dark };
}

/**
 * @param {string} text JSON or CSS
 */
export function importTheme(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) {
    const data = JSON.parse(trimmed);
    return {
      name: data.name || 'Imported theme',
      light: data.light || {},
      dark: data.dark || {},
    };
  }
  const parsed = parseThemeCss(trimmed);
  return { name: 'Imported theme', ...parsed };
}

/* ------------------------------------------------------------------ *
 * Local storage
 * ------------------------------------------------------------------ */

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { themes: [], activeId: null };
    const data = JSON.parse(raw);
    return {
      themes: Array.isArray(data.themes) ? data.themes : [],
      activeId: data.activeId ?? null,
    };
  } catch {
    return { themes: [], activeId: null };
  }
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function listSavedThemes() {
  return loadStore().themes;
}

export function getActiveThemeId() {
  return loadStore().activeId;
}

export function saveTheme(name, theme, id) {
  const store = loadStore();
  const now = new Date().toISOString();
  const existing = id ? store.themes.find((t) => t.id === id) : null;
  const entry = {
    id: existing?.id || crypto.randomUUID(),
    name: name.trim() || 'Untitled',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    light: { ...(theme.light || {}) },
    dark: { ...(theme.dark || {}) },
  };
  if (existing) {
    Object.assign(existing, entry);
  } else {
    store.themes.unshift(entry);
  }
  store.activeId = entry.id;
  saveStore(store);
  return entry;
}

export function loadTheme(id) {
  return loadStore().themes.find((t) => t.id === id) || null;
}

export function deleteTheme(id) {
  const store = loadStore();
  store.themes = store.themes.filter((t) => t.id !== id);
  if (store.activeId === id) store.activeId = store.themes[0]?.id ?? null;
  saveStore(store);
}

export function setActiveThemeId(id) {
  const store = loadStore();
  store.activeId = id;
  saveStore(store);
}

/* ------------------------------------------------------------------ *
 * Random harmonious palette
 * ------------------------------------------------------------------ */

/**
 * Semantic hues stay in recognizable color families; only saturation
 * and lightness vary. Brand/primary remains fully random.
 */
const SEMANTIC_RANGES = {
  danger:  { min: 352, max: 12, wrap: true },  // red
  success: { min: 130, max: 155 },             // green
  warning: { min: 32, max: 48 },                 // amber / orange
  info:    { min: 195, max: 215 },               // blue / cyan
};

function pickSemanticHue(key) {
  const r = SEMANTIC_RANGES[key];
  if (r.wrap) {
    return Math.random() < 0.5
      ? r.min + Math.random() * (360 - r.min)
      : Math.random() * r.max;
  }
  return r.min + Math.random() * (r.max - r.min);
}

function statusPalette() {
  return {
    danger: pickSemanticHue('danger'),
    success: pickSemanticHue('success'),
    warning: pickSemanticHue('warning'),
    info: pickSemanticHue('info'),
  };
}

/**
 * Generate a random but harmonious light + dark theme.
 * Brand hue is random; semantic colors stay in fixed families.
 * @returns {{ light: TokenMap, dark: TokenMap }}
 */
export function generateRandomTheme() {
  const primaryHue = Math.floor(Math.random() * 360);
  const sat = 52 + Math.random() * 18;
  const status = statusPalette();

  const primary = hslToHex(primaryHue, sat, 48 + Math.random() * 6);
  const primaryHover = hslToHex(primaryHue, sat, 42 + Math.random() * 4);
  const primaryActive = hslToHex(primaryHue, sat + 4, 36 + Math.random() * 4);
  const primaryLight = hslToHex(primaryHue, clamp(sat - 20, 25, 70), 94);
  const primarySubtle = hslToHex(primaryHue, clamp(sat - 30, 15, 50), 97);
  const onPrimary = hslToHex(primaryHue, 10, 98);

  const neutralHue = primaryHue;
  const light = {
    '--vk-color-primary': primary,
    '--vk-color-primary-hover': primaryHover,
    '--vk-color-primary-active': primaryActive,
    '--vk-color-primary-light': primaryLight,
    '--vk-color-primary-subtle': primarySubtle,
    '--vk-color-on-primary': onPrimary,
    '--vk-color-surface': hslToHex(neutralHue, 12, 99),
    '--vk-color-surface-alt': hslToHex(neutralHue, 14, 97),
    '--vk-color-surface-sunken': hslToHex(neutralHue, 16, 95),
    '--vk-color-surface-hover': hslToHex(neutralHue, 14, 94),
    '--vk-color-text': hslToHex(neutralHue, 22, 12),
    '--vk-color-text-secondary': hslToHex(neutralHue, 14, 38),
    '--vk-color-text-muted': hslToHex(neutralHue, 10, 58),
    '--vk-color-border': hslToHex(neutralHue, 16, 88),
    '--vk-color-border-strong': hslToHex(neutralHue, 18, 78),
    '--vk-color-overlay': rgbaFromHsl(neutralHue, 30, 8, 0.45),
    '--vk-color-success': hslToHex(status.success, 58, 38),
    '--vk-color-success-light': hslToHex(status.success, 45, 92),
    '--vk-color-success-text': hslToHex(status.success, 55, 28),
    '--vk-color-warning': hslToHex(status.warning, 72, 46),
    '--vk-color-warning-light': hslToHex(status.warning, 55, 92),
    '--vk-color-warning-text': hslToHex(status.warning, 65, 32),
    '--vk-color-danger': hslToHex(status.danger, 68, 52),
    '--vk-color-danger-hover': hslToHex(status.danger, 68, 46),
    '--vk-color-danger-light': hslToHex(status.danger, 50, 93),
    '--vk-color-danger-text': hslToHex(status.danger, 62, 38),
    '--vk-color-info': hslToHex(status.info, 62, 42),
    '--vk-color-info-light': hslToHex(status.info, 48, 92),
    '--vk-color-info-text': hslToHex(status.info, 58, 30),
    '--vk-ring': `color-mix(in srgb, ${primary} 38%, transparent)`,
  };

  const darkPrimary = hslToHex(primaryHue, clamp(sat - 8, 35, 65), 68);
  const dark = {
    '--vk-color-primary': darkPrimary,
    '--vk-color-primary-hover': hslToHex(primaryHue, sat - 6, 74),
    '--vk-color-primary-active': hslToHex(primaryHue, sat - 4, 78),
    '--vk-color-primary-light': hslToHex(primaryHue, 35, 18),
    '--vk-color-primary-subtle': hslToHex(primaryHue, 28, 12),
    '--vk-color-on-primary': '#ffffff',
    '--vk-color-surface': hslToHex(neutralHue, 18, 10),
    '--vk-color-surface-alt': hslToHex(neutralHue, 16, 13),
    '--vk-color-surface-sunken': hslToHex(neutralHue, 20, 6),
    '--vk-color-surface-hover': hslToHex(neutralHue, 16, 16),
    '--vk-color-text': hslToHex(neutralHue, 18, 94),
    '--vk-color-text-secondary': hslToHex(neutralHue, 12, 72),
    '--vk-color-text-muted': hslToHex(neutralHue, 8, 52),
    '--vk-color-border': hslToHex(neutralHue, 14, 22),
    '--vk-color-border-strong': hslToHex(neutralHue, 12, 30),
    '--vk-color-overlay': rgbaFromHsl(neutralHue, 40, 2, 0.62),
    '--vk-color-success': hslToHex(status.success, 55, 58),
    '--vk-color-success-light': hslToHex(status.success, 40, 14),
    '--vk-color-success-text': hslToHex(status.success, 50, 68),
    '--vk-color-warning': hslToHex(status.warning, 70, 58),
    '--vk-color-warning-light': hslToHex(status.warning, 45, 14),
    '--vk-color-warning-text': hslToHex(status.warning, 65, 72),
    '--vk-color-danger': hslToHex(status.danger, 65, 62),
    '--vk-color-danger-hover': hslToHex(status.danger, 65, 68),
    '--vk-color-danger-light': hslToHex(status.danger, 40, 14),
    '--vk-color-danger-text': hslToHex(status.danger, 58, 72),
    '--vk-color-info': hslToHex(status.info, 58, 62),
    '--vk-color-info-light': hslToHex(status.info, 42, 14),
    '--vk-color-info-text': hslToHex(status.info, 52, 72),
    '--vk-ring': `color-mix(in srgb, ${darkPrimary} 42%, transparent)`,
  };

  return { light, dark };
}

/* ------------------------------------------------------------------ *
 * Preview bridge (iframe + demo page)
 * ------------------------------------------------------------------ */

/**
 * Notify preview iframe / broadcast theme.
 * @param {{ light?: TokenMap, dark?: TokenMap }} theme
 * @param {Window|null} [targetWindow]
 */
export function broadcastThemePreview(theme, targetWindow = null) {
  const payload = { type: PREVIEW_MESSAGE, theme };
  if (targetWindow) {
    targetWindow.postMessage(payload, '*');
    return;
  }
  window.postMessage(payload, '*');
}

/**
 * Call on demo page when loaded inside theme editor preview.
 */
export function subscribeThemePreview() {
  const apply = (theme) => {
    if (!theme) return;
    applyThemeOverrides(theme, document);
    document.querySelectorAll('vk-chart').forEach((c) => {
      if (typeof c._renderChart === 'function' && c._loaded) c._renderChart();
    });
  };

  window.addEventListener('message', (e) => {
    if (e.data?.type === PREVIEW_MESSAGE) apply(e.data.theme);
  });

  window.parent.postMessage({ type: PREVIEW_READY }, '*');
}

export const PREVIEW_MSG = PREVIEW_MESSAGE;
export const PREVIEW_READY_MSG = PREVIEW_READY;

/**
 * Diff two token maps — returns only changed keys in `next` vs `base`.
 */
export function diffTokens(base, next) {
  /** @type {TokenMap} */
  const out = {};
  for (const [k, v] of Object.entries(next || {})) {
    if ((base?.[k] ?? '') !== v) out[k] = v;
  }
  return out;
}

/**
 * Merge partial overrides onto base snapshot.
 */
export function mergeThemes(base, patch) {
  return {
    light: { ...(base?.light || {}), ...(patch?.light || {}) },
    dark: { ...(base?.dark || {}), ...(patch?.dark || {}) },
  };
}

/** Download helper for export. */
export function downloadFile(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
