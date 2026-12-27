import { ALL_TOKEN_NAMES, STORAGE_KEY } from '@slopkit/core/vk-theme-tokens.js';
import {
  CONFIG_TOKEN_NAMES,
  configTokensToFlags,
  normalizeThemeConfig,
  resolveThemeOverrides,
} from '@slopkit/core/vk-theme-config.js';

export { TOKEN_GROUPS, ALL_TOKEN_NAMES, STORAGE_KEY } from '@slopkit/core/vk-theme-tokens.js';
export {
  CORNER_STYLES,
  DEFAULT_THEME_CONFIG,
  normalizeThemeConfig,
  configToRootTokens,
  CONFIG_TOKEN_NAMES,
  configTokensToFlags,
  resolveThemeOverrides,
} from '@slopkit/core/vk-theme-config.js';
export {
  hexToRgb,
  rgbToHex,
  hexToHsl,
  hslToHex,
  normalizeColor,
  contrastRatio,
} from '@slopkit/core/vk-theme-color.js';
export {
  THEME_PRESETS,
  getThemePreset,
  listThemePresets,
  THEME_SWATCH_TOKENS,
  mergeThemeWithBase,
  getThemeSwatchColors,
  generateRandomTheme,
} from '@slopkit/core/vk-theme-presets.js';

const OVERRIDE_ATTR = 'data-vk-theme-override';
const PREVIEW_MESSAGE = 'vk-theme-apply';
const PREVIEW_READY = 'vk-theme-preview-ready';

/** @typedef {Record<string, string>} TokenMap */
/** @typedef {'rounded'|'soft'|'sharp'} CornerStyle */
/** @typedef {{ atmosphere?: boolean, grid?: boolean, corners?: CornerStyle, glass?: boolean }} ThemeConfig */
/** @typedef {{ light: TokenMap, dark: TokenMap, config?: ThemeConfig }} ThemeBundle */
/** @typedef {{ id: string, name: string, createdAt: string, updatedAt: string, light: TokenMap, dark: TokenMap, config?: ThemeConfig }} SavedTheme */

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

/** Dark tokens for explicit dark mode and system preference (matches slopkit-ui.css). */
function darkModeCssBlocks(dark) {
  const explicit = mapToCssBlock('[data-vk-theme="dark"]', dark);
  const system = mapToCssBlock(':root:not([data-vk-theme="light"])', dark);
  const blocks = [];
  if (explicit) blocks.push(explicit);
  if (system) blocks.push(`@media (prefers-color-scheme: dark) {\n${system}\n}`);
  return blocks;
}

/**
 * Apply theme overrides to a document.
 * @param {{ light?: TokenMap, dark?: TokenMap }} overrides
 * @param {Document} [doc]
 */
export function applyThemeOverrides(overrides, doc = document) {
  const resolved = overrides?.config != null
    ? resolveThemeOverrides(overrides)
    : overrides;
  const light = resolved?.light || {};
  const dark = resolved?.dark || {};
  const blocks = [
    mapToCssBlock(':root', light),
    ...darkModeCssBlocks(dark),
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
 * Serialize a theme to the exact CSS the override `<style>` would contain.
 * Used to cache the active theme for the synchronous FOUC-free boot script.
 * @param {{ light?: TokenMap, dark?: TokenMap, config?: object }} theme
 * @returns {string}
 */
export function themeOverrideCss(theme) {
  const resolved = theme?.config != null ? resolveThemeOverrides(theme) : theme;
  const light = resolved?.light || {};
  const dark = resolved?.dark || {};
  return [
    mapToCssBlock(':root', light),
    ...darkModeCssBlocks(dark),
  ].filter(Boolean).join('\n\n');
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
  const { light, dark } = resolveThemeOverrides(theme);
  const header = `/**\n * SlopKit UI Theme: ${name}\n * Generated by Theme Editor\n */\n`;
  const blocks = [
    mapToCssBlock(':root', light),
    ...darkModeCssBlocks(dark),
  ].filter(Boolean);
  return header + blocks.join('\n\n') + '\n';
}

export function exportThemeJson(theme, name = 'Custom Theme') {
  return JSON.stringify({
    name,
    version: 1,
    config: normalizeThemeConfig(theme?.config),
    light: theme?.light || {},
    dark: theme?.dark || {},
  }, null, 2);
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
    const isDark = selector.includes('[data-vk-theme="dark"]')
      || selector.includes('[data-vk-theme=dark]')
      || selector.includes(':root:not([data-vk-theme="light"])');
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
      config: normalizeThemeConfig(data.config),
      light: data.light || {},
      dark: data.dark || {},
    };
  }
  const parsed = parseThemeCss(trimmed);
  const config = configTokensToFlags(parsed.light);
  for (const key of CONFIG_TOKEN_NAMES) {
    delete parsed.light[key];
    delete parsed.dark[key];
  }
  return {
    name: 'Imported theme',
    config: normalizeThemeConfig(config),
    ...parsed,
  };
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
    config: normalizeThemeConfig(theme.config),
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
 * Preview bridge (iframe + demo page)
 * ------------------------------------------------------------------ */

/** Target origin for preview postMessages; '*' only when the origin is opaque (e.g. file://). */
function previewTargetOrigin() {
  return window.location.origin && window.location.origin !== 'null'
    ? window.location.origin
    : '*';
}

/**
 * Notify preview iframe / broadcast theme.
 * @param {{ light?: TokenMap, dark?: TokenMap }} theme
 * @param {Window|null} [targetWindow]
 */
export function broadcastThemePreview(theme, targetWindow = null) {
  const payload = { type: PREVIEW_MESSAGE, theme };
  if (targetWindow) {
    targetWindow.postMessage(payload, previewTargetOrigin());
    return;
  }
  window.postMessage(payload, previewTargetOrigin());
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
    if (e.source !== window.parent) return;
    if (e.data?.type === PREVIEW_MESSAGE) apply(e.data.theme);
  });

  window.parent.postMessage({ type: PREVIEW_READY }, previewTargetOrigin());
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
    config: normalizeThemeConfig(patch?.config ?? base?.config),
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
