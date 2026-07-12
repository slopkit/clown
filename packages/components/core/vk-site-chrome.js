import { VkBase } from './vk-base.js';
import { setTheme, getTheme } from './vk-theme.js';
import {
  THEME_PRESETS,
  getThemePreset,
  listSavedThemes,
  loadTheme,
  setActiveThemeId,
  resolveThemeOverrides,
  applyThemeOverrides,
  clearThemeOverrides,
  themeOverrideCss,
  getThemeSwatchColors,
  mergeThemeWithBase,
  captureCurrentTheme,
} from './vk-theme-editor.js';

/* ------------------------------------------------------------------ *
 * Global theme persistence
 *
 * Two independent dimensions are persisted so the choice carries across
 * every page (demo / docs / theme editor):
 *   - color mode:  light | dark | auto       → localStorage['vk-color-mode']
 *   - palette:     {kind, id}                → localStorage['vk-global-palette']
 *       kind: 'default' | 'preset' | 'saved'
 * ------------------------------------------------------------------ */

const MODE_KEY = 'vk-color-mode';
const PALETTE_KEY = 'vk-global-palette';
const THEME_CSS_KEY = 'vk-global-theme-css';
const THEME_CHANGED_EVENT = 'vk-theme-changed';

export function getGlobalMode() {
  try {
    return localStorage.getItem(MODE_KEY) || 'auto';
  } catch {
    return 'auto';
  }
}

export function setGlobalMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch { /* ignore */ }
}

export function getGlobalPalette() {
  try {
    const sel = JSON.parse(localStorage.getItem(PALETTE_KEY) || 'null');
    if (sel && typeof sel === 'object' && sel.kind) return sel;
  } catch { /* ignore */ }
  return { kind: 'default', id: null };
}

export function setGlobalPalette(sel) {
  try {
    localStorage.setItem(PALETTE_KEY, JSON.stringify(sel));
  } catch { /* ignore */ }
}

/**
 * Cache the resolved override CSS for the synchronous boot script
 * (`vk-theme-boot.js`) so the next page load paints the theme with no FOUC.
 */
function cacheGlobalThemeCss(theme) {
  try {
    if (theme) localStorage.setItem(THEME_CSS_KEY, themeOverrideCss(theme));
    else localStorage.removeItem(THEME_CSS_KEY);
  } catch { /* ignore */ }
}

/** Resolve a stored palette selection to a `{light, dark, config}` theme. */
export function paletteToTheme(sel) {
  if (!sel || sel.kind === 'default') return null;
  if (sel.kind === 'preset') {
    const preset = getThemePreset(sel.id);
    return preset ? preset.theme : null;
  }
  if (sel.kind === 'saved') {
    const t = loadTheme(sel.id);
    return t ? { light: t.light, dark: t.dark, config: t.config } : null;
  }
  return null;
}

/**
 * Apply the persisted global theme to a document. Call early on every page.
 * @param {{ palette?: boolean, doc?: Document }} [opts]
 *   palette=false applies only the color mode (used by the theme editor,
 *   whose chrome stays on the base palette so token capture/export stay clean).
 */
export function applyGlobalTheme({ palette = true, doc = document } = {}) {
  const mode = getGlobalMode();
  setTheme(mode === 'auto' ? 'auto' : mode);
  if (!palette) return;
  const theme = paletteToTheme(getGlobalPalette());
  if (theme) applyThemeOverrides(resolveThemeOverrides(theme), doc);
  else clearThemeOverrides(doc);
  // Keep the boot cache in sync so the next navigation paints FOUC-free.
  cacheGlobalThemeCss(theme);
}

function emitThemeChanged(detail) {
  document.dispatchEvent(new CustomEvent(THEME_CHANGED_EVENT, { detail }));
}

/* ------------------------------------------------------------------ *
 * Shared swatch markup
 * ------------------------------------------------------------------ */

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function swatchDots(theme, mode, max = 5) {
  return getThemeSwatchColors(theme, mode)
    .slice(0, max)
    .map(({ color }) => `<span class="vk-sc-dot" style="background:${esc(color)}"></span>`)
    .join('');
}

/** Source repo for SlopKit UI (demo/docs/editor chrome). */
const GITLAB_PROJECT_URL = 'https://gitlab.techtailors.net/slopkit/ui';

/* ------------------------------------------------------------------ *
 * <vk-site-header>
 * ================================================================== */

/**
 * Shared site chrome header (brand, nav, global theme switcher).
 * Internal to the demo/docs/editor pages — not part of the component catalog.
 */
export class VkSiteHeader extends VkBase {
  static tag = 'vk-site-header';
  static observedAttributes = ['current', 'base'];

  constructor() {
    super();
    /** When false, selecting a palette only emits `vk-theme-select` (no global apply). */
    this.applyOnSelect = true;
    this._open = false;
    this._shellReady = false;
    this._current = getGlobalPalette();
    this._onDocClick = (e) => {
      if (!this._open) return;
      if (e.composedPath().includes(this)) return;
      this._close();
    };
    this._onKey = (e) => {
      if (e.key === 'Escape' && this._open) this._close();
    };
    this._onReposition = () => {
      if (this._open) this._position();
    };
  }

  get base() {
    return this.getAttribute('base') || './';
  }

  get current() {
    return this.getAttribute('current') || '';
  }

  connectedCallback() {
    this.render();
    document.addEventListener('click', this._onDocClick, true);
    document.addEventListener('keydown', this._onKey);
    window.addEventListener('resize', this._onReposition);
    window.addEventListener('scroll', this._onReposition, true);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._onDocClick, true);
    document.removeEventListener('keydown', this._onKey);
    window.removeEventListener('resize', this._onReposition);
    window.removeEventListener('scroll', this._onReposition, true);
  }

  /** Set the highlighted palette without applying it (used by the editor). */
  setActivePalette(sel) {
    this._current = sel || { kind: 'default', id: null };
    this._syncPaletteUi();
  }

  attributeChangedCallback() {
    if (this._shellReady) this.render();
  }

  // Template POC: clone shell once, bind listeners once.
  _ensureShell() {
    if (this._shellReady) return;
    this._shadow.appendChild(document.importNode(getSiteHeaderTemplate().content, true));
    this._shellReady = true;
    this.$('#paletteBtn').addEventListener('click', () => this._toggle());
    this.$('#modeBtn').addEventListener('click', () => this._cycleMode());
    this.$$('.seg button').forEach((b) =>
      b.addEventListener('click', () => this._applyMode(b.dataset.mode)),
    );
  }

  _updateShell() {
    const brand = this.$('.brand');
    if (brand) brand.href = this.base + 'index.html';
    const sub = this.$('.brand-sub');
    if (sub) sub.textContent = this._subtitle();
    const paths = {
      demo: 'index.html',
      docs: 'docs/index.html',
      editor: 'theme-editor.html',
    };
    this.$$('.vk-sc-nav-link').forEach((a) => {
      const id = a.dataset.page;
      if (paths[id]) a.href = this.base + paths[id];
      a.toggleAttribute('aria-current', this.current === id ? 'page' : false);
    });
  }

  _currentPaletteName() {
    const sel = this._current;
    if (!sel || sel.kind === 'default') return 'Default';
    if (sel.kind === 'preset') return getThemePreset(sel.id)?.name || 'Default';
    if (sel.kind === 'saved') return loadTheme(sel.id)?.name || 'Default';
    return 'Default';
  }

  render() {
    this._ensureShell();
    this._updateShell();
    this._renderList();
    this._syncPaletteUi();
    this._syncModeUi();
  }

  _subtitle() {
    if (this.current === 'docs') return 'Documentation';
    if (this.current === 'editor') return 'Theme Editor';
    return 'Component Library';
  }

  _renderList() {
    const list = this.$('#paletteList');
    if (!list) return;
    const base = this._baseSnapshot();
    const items = [];
    items.push(`
      <button type="button" class="item" data-kind="default" data-id="">
        <span class="item-dots item-dots--default" aria-hidden="true"></span>
        <span class="item-name">Default</span>
      </button>`);
    for (const preset of THEME_PRESETS) {
      items.push(`
        <button type="button" class="item" data-kind="preset" data-id="${esc(preset.id)}">
          <span class="item-dots" aria-hidden="true">${swatchDots(preset.theme, 'light')}</span>
          <span class="item-name">${esc(preset.name)}</span>
        </button>`);
    }
    const saved = listSavedThemes();
    if (saved.length) {
      items.push('<p class="list-label">Your themes</p>');
      for (const t of saved) {
        const theme = base ? mergeThemeWithBase(base, t) : t;
        items.push(`
          <button type="button" class="item" data-kind="saved" data-id="${esc(t.id)}">
            <span class="item-dots" aria-hidden="true">${swatchDots(theme, 'light')}</span>
            <span class="item-name">${esc(t.name)}</span>
          </button>`);
      }
    }
    list.innerHTML = items.join('');
    list.querySelectorAll('.item').forEach((el) => {
      el.addEventListener('click', () =>
        this._select(el.dataset.kind, el.dataset.id || null),
      );
    });
  }

  /** Lazily snapshot base tokens so saved-theme swatches resolve correctly. */
  _baseSnapshot() {
    if (this._base === undefined) {
      try {
        this._base = captureCurrentTheme();
      } catch {
        this._base = null;
      }
    }
    return this._base;
  }

  _toggle() {
    this._open ? this._close() : this._openPanel();
  }

  _openPanel() {
    const panel = this.$('#palettePanel');
    this._renderList();
    panel.hidden = false;
    this._open = true;
    this.$('#paletteBtn').setAttribute('aria-expanded', 'true');
    this._position();
    this._syncPaletteUi();
  }

  _close() {
    const panel = this.$('#palettePanel');
    if (panel) panel.hidden = true;
    this._open = false;
    this.$('#paletteBtn')?.setAttribute('aria-expanded', 'false');
  }

  _position() {
    const panel = this.$('#palettePanel');
    const btn = this.$('#paletteBtn');
    if (!panel || !btn) return;
    const r = btn.getBoundingClientRect();
    const width = panel.offsetWidth || 260;
    let left = r.right - width;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    panel.style.top = `${Math.round(r.bottom + 8)}px`;
    panel.style.left = `${Math.round(left)}px`;
  }

  _select(kind, id) {
    const sel = { kind, id };
    this.emit('vk-theme-select', { ...sel });
    if (this.applyOnSelect !== false) this._applyPalette(sel);
    this._current = sel;
    this._syncPaletteUi();
    this._close();
  }

  _applyPalette(sel) {
    setGlobalPalette(sel);
    setActiveThemeId(sel.kind === 'saved' ? sel.id : null);
    const theme = paletteToTheme(sel);
    if (theme) applyThemeOverrides(resolveThemeOverrides(theme));
    else clearThemeOverrides();
    cacheGlobalThemeCss(theme);
    emitThemeChanged({ palette: sel, mode: getGlobalMode() });
  }

  _cycleMode() {
    // Quick toggle: light <-> dark (resolving system to its current value first).
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    this._applyMode(next);
  }

  _applyMode(mode) {
    setGlobalMode(mode);
    setTheme(mode === 'auto' ? 'auto' : mode);
    this._syncModeUi();
    emitThemeChanged({ palette: getGlobalPalette(), mode });
  }

  _syncModeUi() {
    const mode = getGlobalMode();
    this.$$('.seg button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode)),
    );
    const dark = getTheme() === 'dark';
    const btn = this.$('#modeBtn');
    if (btn) {
      btn.dataset.resolved = dark ? 'dark' : 'light';
      btn.setAttribute('title', dark ? 'Switch to light' : 'Switch to dark');
    }
  }

  _syncPaletteUi() {
    const name = this.$('#paletteName');
    const dots = this.$('#paletteDots');
    if (name) name.textContent = this._currentPaletteName();
    if (dots) {
      const theme = paletteToTheme(this._current);
      dots.innerHTML = theme
        ? swatchDots(theme, getTheme() === 'dark' ? 'dark' : 'light', 4)
        : '<span class="vk-sc-dot vk-sc-dot--default"></span>';
    }
    const sel = this._current || { kind: 'default' };
    this.$$('.item').forEach((el) => {
      const match = el.dataset.kind === sel.kind && (el.dataset.id || null) === (sel.id || null);
      el.classList.toggle('active', match);
    });
  }
}

VkSiteHeader.styles = `
  :host {
    display: block;
    --vk-sc-h: 3.25rem;
    view-transition-name: vk-site-header;
  }
  * { box-sizing: border-box; }
  .bar {
    background: color-mix(in srgb, var(--vk-color-surface) calc(72% + 28% * (1 - var(--vk-theme-glass, 1))), transparent);
    backdrop-filter: blur(calc(16px * var(--vk-theme-glass, 1))) saturate(calc(100% + 60% * var(--vk-theme-glass, 1)));
    -webkit-backdrop-filter: blur(calc(16px * var(--vk-theme-glass, 1))) saturate(calc(100% + 60% * var(--vk-theme-glass, 1)));
    border-bottom: 1px solid var(--vk-color-border);
  }
  .bar-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    min-height: var(--vk-sc-h);
    max-width: var(--vk-container-max-xl);
    margin: 0 auto;
    padding: var(--vk-spacing-sm) var(--vk-spacing-lg);
  }
  .lead { display: flex; align-items: center; gap: var(--vk-spacing-md); min-width: 0; }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    min-width: 0;
    text-decoration: none;
    color: inherit;
  }
  .brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    padding: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
    overflow: visible;
  }
  .brand-mark svg {
    width: 100%;
    height: 100%;
    display: block;
    filter: drop-shadow(0 4px 10px color-mix(in srgb, var(--vk-color-primary) 22%, transparent));
  }
  /* Fixed width so the brand block — and therefore the nav — starts at the
     same x on every page, regardless of the per-page subtitle length
     (widest is "Component Library"). */
  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
    width: 8.5rem;
  }
  .brand-title {
    font-family: var(--vk-font-display);
    font-weight: 700;
    font-size: var(--vk-font-size-base);
    color: var(--vk-color-primary);
    white-space: nowrap;
  }
  .brand-sub {
    font-size: 0.7rem;
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    color: var(--vk-color-text-muted);
    white-space: nowrap;
  }
  .nav { display: flex; align-items: center; gap: 2px; margin-left: var(--vk-spacing-sm); }
  .vk-sc-nav-link {
    color: var(--vk-color-text-secondary);
    text-decoration: none;
    font-weight: var(--vk-font-weight-medium);
    font-size: var(--vk-font-size-sm);
    padding: 0.3rem 0.7rem;
    border-radius: var(--vk-radius-full);
    transition: color var(--vk-transition-fast), background var(--vk-transition-fast);
    white-space: nowrap;
  }
  .vk-sc-nav-link:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .vk-sc-nav-link[aria-current="page"] {
    color: var(--vk-color-primary);
    background: var(--vk-color-primary-light);
  }
  .actions { display: flex; align-items: center; gap: var(--vk-spacing-sm); }
  .theme-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    font: inherit;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    padding: 0.34rem 0.6rem;
    cursor: pointer;
    box-shadow: var(--vk-shadow-xs);
    transition: background var(--vk-transition-fast), border-color var(--vk-transition-fast);
  }
  .theme-btn:hover { background: var(--vk-color-surface-hover); }
  .theme-btn .chev { color: var(--vk-color-text-muted); flex-shrink: 0; }
  .theme-btn-name { max-width: 9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .theme-btn-dots, .item-dots { display: inline-flex; gap: 2px; }
  .vk-sc-dot {
    width: 0.6rem; height: 0.6rem; border-radius: var(--vk-radius-full);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vk-color-text) 12%, transparent);
  }
  .vk-sc-dot--default, .item-dots--default {
    width: 0.6rem; height: 0.6rem; border-radius: var(--vk-radius-full);
    background:
      conic-gradient(var(--vk-color-primary), var(--vk-color-accent, var(--vk-color-primary)), var(--vk-color-primary));
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vk-color-text) 12%, transparent);
  }
  .item-dots--default { display: inline-block; }
  .mode-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.1rem; height: 2.1rem;
    padding: 0;
    color: var(--vk-color-text);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    cursor: pointer;
    box-shadow: var(--vk-shadow-xs);
    transition: background var(--vk-transition-fast), border-color var(--vk-transition-fast);
  }
  .mode-btn:hover { background: var(--vk-color-surface-hover); }
  .mode-btn .ico-moon { display: none; }
  .mode-btn[data-resolved="dark"] .ico-sun { display: none; }
  .mode-btn[data-resolved="dark"] .ico-moon { display: inline; }
  .theme-btn:focus-visible, .mode-btn:focus-visible, .seg button:focus-visible, .item:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .panel {
    position: fixed;
    z-index: 1000;
    width: 16rem;
    max-height: min(70vh, 30rem);
    overflow-y: auto;
    padding: var(--vk-spacing-sm);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-xl);
  }
  .panel-section + .panel-section { margin-top: var(--vk-spacing-sm); }
  .panel-label, .list-label {
    margin: 0 0 var(--vk-spacing-xs);
    padding: 0 var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    text-transform: uppercase;
    letter-spacing: var(--vk-tracking-wide);
    color: var(--vk-color-text-muted);
  }
  .list-label { margin-top: var(--vk-spacing-sm); }
  .seg {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2px;
    padding: 2px;
    background: var(--vk-color-surface-sunken);
    border-radius: var(--vk-radius-md);
  }
  .seg button {
    font: inherit;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    padding: 0.32rem 0.4rem;
    border: none;
    border-radius: calc(var(--vk-radius-md) - 2px);
    background: transparent;
    color: var(--vk-color-text-secondary);
    cursor: pointer;
  }
  .seg button[aria-pressed="true"] {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-xs);
  }
  .list { display: flex; flex-direction: column; gap: 1px; }
  .item {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    width: 100%;
    text-align: left;
    font: inherit;
    font-size: var(--vk-font-size-sm);
    padding: 0.4rem var(--vk-spacing-xs);
    border: none;
    border-radius: var(--vk-radius-md);
    background: transparent;
    color: var(--vk-color-text);
    cursor: pointer;
  }
  .item:hover { background: var(--vk-color-surface-hover); }
  .item.active { background: var(--vk-color-primary-light); color: var(--vk-color-primary); font-weight: var(--vk-font-weight-medium); }
  .item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  @media (max-width: 720px) {
    .brand-text { display: none; }
    .nav { display: none; }
  }
`;

// Template POC: module-level shell; clone once per instance, then mutate live DOM.
let siteHeaderTemplate;
function getSiteHeaderTemplate() {
  if (!siteHeaderTemplate) {
    siteHeaderTemplate = document.createElement('template');
    siteHeaderTemplate.innerHTML = `
      <style>${VkSiteHeader.styles}</style>
      <header class="bar" part="bar">
        <div class="bar-inner">
        <div class="lead">
          <slot name="start"></slot>
          <a class="brand" href="#" aria-label="SlopKit UI home">
            <span class="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="80" height="80" rx="20" fill="url(#ui-chrome-bg)"/>
                <rect x="18" y="22" width="28" height="20" rx="5" fill="#fff" fill-opacity="0.95"/>
                <rect x="34" y="32" width="28" height="20" rx="5" fill="#fff" fill-opacity="0.75"/>
                <rect x="22" y="42" width="36" height="20" rx="5" fill="#fff" fill-opacity="0.55"/>
                <path d="M26 32h12M42 42h10M30 52h20" stroke="#6366f1" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
                <circle cx="52" cy="26" r="4" fill="#a855f7"/>
                <defs>
                  <linearGradient id="ui-chrome-bg" x1="10" y1="10" x2="70" y2="70" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#6366f1"/>
                    <stop offset="1" stop-color="#7c3aed"/>
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span class="brand-text">
              <span class="brand-title">SlopKit UI</span>
              <span class="brand-sub"></span>
            </span>
          </a>
          <nav class="nav" aria-label="Primary">
            <a class="vk-sc-nav-link" data-page="demo" href="#">About</a>
            <a class="vk-sc-nav-link" data-page="docs" href="#">Docs</a>
            <a class="vk-sc-nav-link" data-page="editor" href="#">Theme Editor</a>
            <a class="vk-sc-nav-link vk-sc-nav-external" href="${GITLAB_PROJECT_URL}" target="_blank" rel="noopener noreferrer">GitLab</a>
          </nav>
        </div>
        <div class="actions">
          <slot name="actions"></slot>
          <button type="button" class="theme-btn" id="paletteBtn" aria-haspopup="dialog" aria-expanded="false">
            <span class="theme-btn-dots" id="paletteDots"></span>
            <span class="theme-btn-name" id="paletteName"></span>
            <svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <button type="button" class="mode-btn" id="modeBtn" aria-label="Toggle color mode">
            <svg class="ico-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            <svg class="ico-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
          </button>
        </div>
        </div>
      </header>
      <div class="panel" id="palettePanel" role="dialog" aria-label="Choose theme" hidden>
        <div class="panel-section">
          <p class="panel-label">Appearance</p>
          <div class="seg" role="group" aria-label="Color mode">
            <button type="button" data-mode="light" aria-pressed="false">Light</button>
            <button type="button" data-mode="dark" aria-pressed="false">Dark</button>
            <button type="button" data-mode="auto" aria-pressed="false">System</button>
          </div>
        </div>
        <div class="panel-section">
          <p class="panel-label">Theme</p>
          <div class="list" id="paletteList"></div>
        </div>
      </div>`;
  }
  return siteHeaderTemplate;
}

/* ================================================================== *
 * <vk-site-footer>
 * ================================================================== */

/**
 * Shared site chrome footer (brand, nav, meta).
 * Internal to the demo/docs/editor pages — not part of the component catalog.
 */
export class VkSiteFooter extends VkBase {
  static tag = 'vk-site-footer';
  static observedAttributes = ['base'];

  get base() {
    return this.getAttribute('base') || './';
  }

  attributeChangedCallback() {
    if (this._shadow.childElementCount) this.render();
  }

  render() {
    const b = this.base;
    this._shadow.innerHTML = `
      <style>${VkSiteFooter.styles}</style>
      <footer class="foot" part="footer">
        <div class="foot-inner">
          <a class="foot-brand" href="${esc(b + 'index.html')}">
            <span class="foot-mark" aria-hidden="true">SK</span>
            <span class="foot-name">SlopKit UI</span>
          </a>
          <nav class="foot-nav" aria-label="Footer">
            <a href="${esc(b + 'index.html')}">About</a>
            <a href="${esc(b + 'docs/index.html')}">Docs</a>
            <a href="${esc(b + 'theme-editor.html')}">Theme Editor</a>
            <a href="${esc(GITLAB_PROJECT_URL)}" target="_blank" rel="noopener noreferrer">GitLab</a>
          </nav>
          <p class="foot-meta">Web components · no build step · MIT licensed</p>
        </div>
      </footer>
    `;
  }
}

VkSiteFooter.styles = `
  :host { display: block; }
  * { box-sizing: border-box; }
  .foot {
    border-top: 1px solid var(--vk-color-border);
    background: color-mix(in srgb, var(--vk-color-surface-alt) 70%, transparent);
  }
  .foot-inner {
    max-width: var(--vk-container-max-xl);
    margin: 0 auto;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--vk-spacing-md) var(--vk-spacing-xl);
    padding: var(--vk-spacing-lg) var(--vk-spacing-xl);
  }
  .foot-brand {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    text-decoration: none;
    color: var(--vk-color-text);
    font-family: var(--vk-font-display);
    font-weight: 700;
  }
  .foot-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.7rem; height: 1.7rem;
    border-radius: var(--vk-radius-sm);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-on-primary, #fff);
    background: linear-gradient(135deg, var(--vk-color-primary), var(--vk-color-accent, var(--vk-color-primary)));
    box-shadow: var(--vk-shadow-xs);
  }
  .foot-nav { display: flex; flex-wrap: wrap; gap: var(--vk-spacing-md); margin-right: auto; }
  .foot-nav a {
    color: var(--vk-color-text-secondary);
    text-decoration: none;
    font-size: var(--vk-font-size-sm);
  }
  .foot-nav a:hover { color: var(--vk-color-primary); }
  .foot-meta {
    margin: 0;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-xs);
  }
`;

VkSiteHeader.define();
VkSiteFooter.define();
