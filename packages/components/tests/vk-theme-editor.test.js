import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as theme from '../core/vk-theme-editor.js';

const EXPECTED_EXPORTS = {
  ALL_TOKEN_NAMES: 'object',
  CONFIG_TOKEN_NAMES: 'object',
  CORNER_STYLES: 'object',
  DEFAULT_THEME_CONFIG: 'object',
  PREVIEW_MSG: 'string',
  PREVIEW_READY_MSG: 'string',
  STORAGE_KEY: 'string',
  THEME_PRESETS: 'object',
  THEME_SWATCH_TOKENS: 'object',
  TOKEN_GROUPS: 'object',
  applyThemeOverrides: 'function',
  broadcastThemePreview: 'function',
  captureCurrentTheme: 'function',
  clearThemeOverrides: 'function',
  configToRootTokens: 'function',
  configTokensToFlags: 'function',
  contrastRatio: 'function',
  deleteTheme: 'function',
  diffTokens: 'function',
  downloadFile: 'function',
  exportThemeCss: 'function',
  exportThemeJson: 'function',
  generateRandomTheme: 'function',
  getActiveThemeId: 'function',
  getThemePreset: 'function',
  getThemeSwatchColors: 'function',
  hexToHsl: 'function',
  hexToRgb: 'function',
  hslToHex: 'function',
  importTheme: 'function',
  listSavedThemes: 'function',
  listThemePresets: 'function',
  loadTheme: 'function',
  mergeThemeWithBase: 'function',
  mergeThemes: 'function',
  normalizeColor: 'function',
  normalizeThemeConfig: 'function',
  parseThemeCss: 'function',
  readComputedTokens: 'function',
  resolveThemeOverrides: 'function',
  rgbToHex: 'function',
  saveTheme: 'function',
  setActiveThemeId: 'function',
  subscribeThemePreview: 'function',
  themeOverrideCss: 'function',
};

const PRESET_ORDER = [
  ['indigo', 'Indigo', 'Refined default — indigo on cool slate'],
  ['ocean', 'Ocean', 'Clear cyan-blue for data-heavy interfaces'],
  ['forest', 'Forest', 'Calm teal-green with earthy neutrals'],
  ['rose', 'Rose', 'Warm rose accent on soft paper tones'],
  ['slate', 'Slate', 'Understated steel blue for neutral tooling UIs'],
  ['amber', 'Amber', 'Golden warmth with high-contrast readability'],
  ['white', 'White', 'Neutral grayscale — clean flat surfaces, no glow'],
  ['pillow', 'Pillow', 'Soft pastel violet with generous, pillowy corners'],
  ['community', 'Community', 'Near-black ground, sky blue action, Schibsted Grotesk — dark-first developer tool'],
  ['slopkit', 'SlopKit', 'SlopKit hub: cyan, Bricolage Grotesque display'],
  ['agency', 'Agency', 'SlopKit Agency: emerald'],
  ['analytics', 'Analytics', 'SlopKit Analytics: amber'],
  ['clown', 'Clown', 'SlopKit Clown: indigo'],
  ['cram', 'Cram', 'SlopKit Cram: violet'],
  ['decoy', 'Decoy', 'SlopKit Decoy: coral'],
  ['gawk', 'Gawk', 'SlopKit Gawk: teal'],
  ['hoard', 'Hoard', 'SlopKit Hoard: gold'],
  ['hunt', 'Hunt', 'SlopKit Hunt: yellow'],
  ['hurl', 'Hurl', 'SlopKit Hurl: deep cyan'],
  ['jetlag', 'Jetlag', 'SlopKit Jetlag: blue'],
  ['mem', 'Mem', 'SlopKit Mem: pink'],
  ['narc', 'Narc', 'SlopKit Narc: red'],
  ['pot', 'Pot', 'SlopKit Pot: magenta'],
  ['quickpage', 'Quickpage', 'SlopKit Quickpage: purple'],
  ['reftag', 'Reftag', 'SlopKit Reftag: green'],
  ['rig', 'Rig', 'SlopKit Rig: lime'],
  ['roast', 'Roast', 'SlopKit Roast: orange'],
  ['skills', 'Skills', 'SlopKit Skills: rose'],
  ['stalker', 'Stalker', 'SlopKit Stalker: cyan'],
];

describe('public entry exports', () => {
  it('exports exactly the pre-split 45 names with their original kinds', () => {
    expect(Object.keys(theme).sort()).toEqual(Object.keys(EXPECTED_EXPORTS).sort());
    for (const [name, kind] of Object.entries(EXPECTED_EXPORTS)) {
      expect(typeof theme[name], name).toBe(kind);
    }
    expect(Object.keys(EXPECTED_EXPORTS)).toHaveLength(45);
  });

  it('keeps the token metadata and defaults', () => {
    expect(theme.STORAGE_KEY).toBe('slopkit-ui-themes');
    expect(theme.TOKEN_GROUPS.length).toBeGreaterThan(0);
    expect(theme.ALL_TOKEN_NAMES.length).toBeGreaterThan(0);
    expect(theme.CORNER_STYLES).toEqual(['rounded', 'soft', 'sharp']);
    expect(theme.DEFAULT_THEME_CONFIG).toEqual({
      atmosphere: true, grid: true, corners: 'rounded', glass: true,
    });
    expect(Object.isFrozen(theme.DEFAULT_THEME_CONFIG)).toBe(true);
    expect(theme.PREVIEW_MSG).toBe('vk-theme-apply');
    expect(theme.PREVIEW_READY_MSG).toBe('vk-theme-preview-ready');
  });
});

describe('presets', () => {
  it('lists 29 presets in the established order with their names and descriptions', () => {
    expect(theme.THEME_PRESETS).toHaveLength(29);
    expect(theme.THEME_PRESETS.map((p) => [p.id, p.name, p.description]))
      .toEqual(PRESET_ORDER);
  });

  it('looks presets up by id and lists the same array', () => {
    expect(theme.listThemePresets()).toBe(theme.THEME_PRESETS);
    expect(theme.getThemePreset('community').name).toBe('Community');
    expect(theme.getThemePreset('missing')).toBeNull();
  });

  it('pins each preset swatch to the primary token of its theme', () => {
    for (const preset of theme.THEME_PRESETS) {
      expect(preset.swatchLight).toBe(preset.theme.light['--vk-color-primary']);
      expect(preset.swatchDark).toBe(preset.theme.dark['--vk-color-primary']);
    }
  });

  it('exports CSS matching every committed theme stylesheet', () => {
    for (const preset of theme.THEME_PRESETS) {
      const committed = readFileSync(
        join(dirname(fileURLToPath(import.meta.url)), '../themes', `${preset.id}.css`),
        'utf8',
      );
      const exported = theme.exportThemeCss(preset.theme, preset.name)
        .replace(
          ' * Generated by Theme Editor\n',
          ` * ${preset.description}\n * Generated by build-themes.mjs from THEME_PRESETS; do not edit.\n`,
        );
      expect(exported, preset.id).toBe(committed);
    }
  });

  it('returns swatch colors for a mode, normalised to hex', () => {
    const swatches = theme.getThemeSwatchColors(theme.getThemePreset('community').theme, 'light');
    expect(swatches.map((s) => s.token)).toEqual(theme.THEME_SWATCH_TOKENS);
    expect(swatches.every((s) => /^#[0-9a-f]{6}$/i.test(s.color))).toBe(true);
    expect(theme.getThemeSwatchColors({}).every((s) => s.color === '#888888')).toBe(true);
  });

  it('merges overrides onto a base and carries config from the override or base', () => {
    const base = {
      light: { '--vk-color-primary': '#111111' },
      dark: { '--vk-color-primary': '#222222' },
      config: { corners: 'soft' },
    };
    expect(theme.mergeThemeWithBase(base, { light: { '--vk-color-primary': '#333333' } }))
      .toEqual({
        light: { '--vk-color-primary': '#333333' },
        dark: { '--vk-color-primary': '#222222' },
        config: { atmosphere: true, grid: true, corners: 'soft', glass: true },
      });
    expect(theme.mergeThemeWithBase(base, { config: { corners: 'sharp' } }).config.corners)
      .toBe('sharp');
  });

  it('generates random themes within the documented token and saturation ranges', () => {
    for (let i = 0; i < 30; i += 1) {
      const generated = theme.generateRandomTheme();
      expect(theme.CORNER_STYLES).toContain(generated.config.corners);
      expect(Object.keys(generated.config).sort()).toEqual(['atmosphere', 'corners', 'glass', 'grid']);
      for (const mode of ['light', 'dark']) {
        const tokens = generated[mode];
        expect(tokens['--vk-color-primary']).toMatch(/^#[0-9a-f]{6}$/);
        expect(tokens['--vk-color-accent']).toMatch(/^#[0-9a-f]{6}$/);
        expect(tokens['--vk-color-surface']).toMatch(/^#[0-9a-f]{6}$/);
        expect(tokens['--vk-color-text']).toMatch(/^#[0-9a-f]{6}$/);
      }
      expect(theme.contrastRatio(
        generated.light['--vk-color-text'],
        generated.light['--vk-color-surface'],
      )).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('config', () => {
  it('normalises defaults, legacy lightAtmosphere, and unknown corners', () => {
    expect(theme.normalizeThemeConfig()).toEqual({
      atmosphere: true, grid: true, corners: 'rounded', glass: true,
    });
    expect(theme.normalizeThemeConfig({ lightAtmosphere: false, corners: 'blunt' }))
      .toEqual({ atmosphere: false, grid: true, corners: 'rounded', glass: true });
    expect(theme.normalizeThemeConfig({ atmosphere: false, grid: false, corners: 'sharp', glass: false }))
      .toEqual({ atmosphere: false, grid: false, corners: 'sharp', glass: false });
  });

  it('maps config to root tokens and recovers the flags', () => {
    for (const corners of theme.CORNER_STYLES) {
      const config = { atmosphere: false, grid: true, glass: false, corners };
      const tokens = theme.configToRootTokens(config);
      expect(tokens['--vk-theme-atmosphere']).toBe('0');
      expect(tokens['--vk-theme-grid']).toBe('1');
      expect(tokens['--vk-theme-glass']).toBe('0');
      expect(Object.keys(tokens).sort()).toEqual([...theme.CONFIG_TOKEN_NAMES].sort());
      expect(theme.configTokensToFlags(tokens)).toEqual(config);
    }
  });

  it('resolves config into light overrides without touching dark tokens', () => {
    const resolved = theme.resolveThemeOverrides({
      light: { '--vk-color-primary': '#123456' },
      dark: { '--vk-color-primary': '#654321' },
      config: { corners: 'soft', grid: false },
    });
    expect(resolved.light['--vk-color-primary']).toBe('#123456');
    expect(resolved.light['--vk-radius-md']).toBe('1rem');
    expect(resolved.light['--vk-theme-grid']).toBe('0');
    expect(resolved.dark).toEqual({ '--vk-color-primary': '#654321' });
    expect(resolved.config).toEqual({ atmosphere: true, grid: false, corners: 'soft', glass: true });
  });
});

describe('colour math', () => {
  it('converts hex, rgb and hsl', () => {
    expect(theme.hexToRgb('#0a0d14')).toEqual({ r: 10, g: 13, b: 20 });
    expect(theme.hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(theme.hexToRgb('nope')).toBeNull();
    expect(theme.rgbToHex(10, 13, 20)).toBe('#0a0d14');
    expect(theme.rgbToHex(300, -4, 127.6)).toBe('#ff0080');
    expect(theme.hexToHsl('#0a0d14')).toEqual({ h: expect.closeTo(222, 6), s: expect.closeTo(33.33333333333333, 6), l: expect.closeTo(5.882352941176471, 6) });
    expect(theme.hexToHsl('nope')).toEqual({ h: 0, s: 0, l: 50 });
    expect(theme.hslToHex(222, 33.33333333333333, 5.882352941176471)).toBe('#0a0d14');
    expect(theme.hslToHex(360, 100, 50)).toBe('#ff0000');
    expect(theme.hslToHex(-120, 100, 50)).toBe('#0000ff');
  });

  it('normalises colour strings', () => {
    expect(theme.normalizeColor('')).toBe('#000000');
    expect(theme.normalizeColor('#abc')).toBe('#aabbcc');
    expect(theme.normalizeColor('rgb(10, 13, 20)')).toBe('#0a0d14');
    expect(theme.normalizeColor('rgba(10,13,20,0.5)')).toBe('#0a0d14');
    expect(theme.normalizeColor('var(--vk-color-primary)')).toBe('var(--vk-color-primary)');
    expect(theme.normalizeColor('not-a-color')).toBe('not-a-color');
  });

  it('computes WCAG contrast ratios', () => {
    expect(theme.contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(theme.contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(theme.contrastRatio('#065a93', '#d7dbe1')).toBeGreaterThanOrEqual(4.5);
    expect(theme.contrastRatio('#5ab9fc', '#131824')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('overrides and CSS round trips', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('data-vk-theme');
  });

  it('applies light, explicit dark and system dark blocks to one style element', () => {
    const target = {
      light: { '--vk-color-primary': '#112233' },
      dark: { '--vk-color-primary': '#445566' },
      config: { corners: 'sharp' },
    };
    theme.applyThemeOverrides(target);
    const el = document.head.querySelector('style[data-vk-theme-override]');
    expect(el).not.toBeNull();
    expect(el.getAttribute('data-vk-theme-override')).toBe('');
    expect(el.textContent).toContain(':root {\n  --vk-color-primary: #112233;');
    expect(el.textContent).toContain('  --vk-radius-md: 0;');
    expect(el.textContent).toContain('[data-vk-theme="dark"] {\n  --vk-color-primary: #445566;');
    expect(el.textContent).toContain(
      '@media (prefers-color-scheme: dark) {\n:root:not([data-vk-theme="light"]) {\n  --vk-color-primary: #445566;',
    );
    expect(theme.themeOverrideCss(target)).toBe(el.textContent);
  });

  it('reuses the style element and removes it when cleared or empty', () => {
    theme.applyThemeOverrides({ light: { '--vk-color-primary': '#111111' } });
    theme.applyThemeOverrides({ light: { '--vk-color-primary': '#222222' } });
    expect(document.head.querySelectorAll('style[data-vk-theme-override]')).toHaveLength(1);
    expect(document.head.querySelector('style[data-vk-theme-override]').textContent)
      .not.toContain('#111111');
    theme.applyThemeOverrides({});
    expect(document.head.querySelector('style[data-vk-theme-override]')).toBeNull();
    theme.applyThemeOverrides({ light: { '--vk-color-primary': '#111111' } });
    theme.clearThemeOverrides();
    expect(document.head.querySelector('style[data-vk-theme-override]')).toBeNull();
  });

  it('exports CSS and JSON with the established shape', () => {
    const preset = theme.getThemePreset('white').theme;
    const css = theme.exportThemeCss(preset, 'White');
    expect(css.startsWith('/**\n * SlopKit UI Theme: White\n * Generated by Theme Editor\n */\n')).toBe(true);
    expect(css).toContain(':root {\n');
    expect(css.endsWith('}\n')).toBe(true);
    const json = JSON.parse(theme.exportThemeJson(preset, 'White'));
    expect(json).toEqual({
      name: 'White',
      version: 1,
      config: { atmosphere: false, grid: false, corners: 'sharp', glass: false },
      light: preset.light,
      dark: preset.dark,
    });
  });

  it('round trips override CSS through importTheme', () => {
    const preset = theme.getThemePreset('pillow').theme;
    const css = theme.themeOverrideCss(preset);
    const imported = theme.importTheme(css);
    expect(imported.name).toBe('Imported theme');
    expect(imported.config).toEqual(preset.config);
    const light = Object.fromEntries(Object.entries(preset.light)
      .filter(([key]) => !theme.CONFIG_TOKEN_NAMES.includes(key)));
    expect(imported.light).toEqual(light);
    expect(imported.dark).toEqual(preset.dark);
  });

  it('round trips exported JSON through importTheme', () => {
    const preset = theme.getThemePreset('community').theme;
    const json = theme.exportThemeJson(preset, 'Community');
    const imported = theme.importTheme(json);
    expect(imported.name).toBe('Community');
    expect(imported.config).toEqual(preset.config);
    expect(imported.light).toEqual(preset.light);
    expect(imported.dark).toEqual(preset.dark);
  });

  it('diffs and merges token maps', () => {
    expect(theme.diffTokens(
      { a: '1', b: '2' },
      { a: '1', b: '3', c: '4' },
    )).toEqual({ b: '3', c: '4' });
    expect(theme.mergeThemes(
      { light: { a: '1' }, dark: { a: '2' }, config: { corners: 'soft' } },
      { light: { b: '3' } },
    )).toEqual({
      light: { a: '1', b: '3' },
      dark: { a: '2' },
      config: { atmosphere: true, grid: true, corners: 'soft', glass: true },
    });
  });
});

describe('storage', () => {
  const memoryStorage = () => {
    const data = new Map();
    return {
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem: (key, value) => { data.set(key, String(value)); },
      removeItem: (key) => { data.delete(key); },
      clear: () => { data.clear(); },
    };
  };
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('saves, updates, lists, activates, loads and deletes themes under the established key', () => {
    const first = theme.saveTheme('  First ', { light: { a: '1' }, dark: { a: '2' } });
    expect(first.name).toBe('First');
    expect(first.id).toBeTruthy();
    expect(typeof first.createdAt).toBe('string');
    expect(first.updatedAt).toBe(first.createdAt);
    expect(first.config).toEqual({ atmosphere: true, grid: true, corners: 'rounded', glass: true });
    expect(theme.getActiveThemeId()).toBe(first.id);

    const second = theme.saveTheme('', { light: { b: '2' }, dark: {} });
    expect(second.name).toBe('Untitled');
    expect(theme.listSavedThemes().map((t) => t.id)).toEqual([second.id, first.id]);

    const updated = theme.saveTheme('First v2', { light: { a: '9' }, dark: {} }, first.id);
    expect(updated.id).toBe(first.id);
    expect(updated.createdAt).toBe(first.createdAt);
    expect(updated.updatedAt >= first.updatedAt).toBe(true);
    expect(theme.loadTheme(first.id).light).toEqual({ a: '9' });
    expect(theme.listSavedThemes()).toHaveLength(2);

    const stored = JSON.parse(localStorage.getItem('slopkit-ui-themes'));
    expect(stored.activeId).toBe(first.id);
    expect(Object.keys(stored.themes[0]).sort())
      .toEqual(['config', 'createdAt', 'dark', 'id', 'light', 'name', 'updatedAt']);

    theme.setActiveThemeId(second.id);
    expect(theme.getActiveThemeId()).toBe(second.id);
    theme.deleteTheme(second.id);
    expect(theme.getActiveThemeId()).toBe(first.id);
    expect(theme.loadTheme(second.id)).toBeNull();

    theme.deleteTheme(first.id);
    expect(theme.listSavedThemes()).toEqual([]);
    expect(theme.getActiveThemeId()).toBeNull();
  });

  it('survives corrupt storage', () => {
    localStorage.setItem('slopkit-ui-themes', '{not json');
    expect(theme.listSavedThemes()).toEqual([]);
    expect(theme.getActiveThemeId()).toBeNull();
  });
});

describe('preview bridge', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('broadcasts the theme to a target window or the current window', () => {
    const theme_ = { light: { a: '1' } };
    const origin = window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '*';
    const target = { postMessage: vi.fn() };
    theme.broadcastThemePreview(theme_, target);
    expect(target.postMessage).toHaveBeenCalledWith(
      { type: 'vk-theme-apply', theme: theme_ },
      origin,
    );

    const spy = vi.spyOn(window, 'postMessage').mockImplementation(() => {});
    theme.broadcastThemePreview(theme_);
    expect(spy).toHaveBeenCalledWith(
      { type: 'vk-theme-apply', theme: theme_ },
      origin,
    );
  });

  it('subscribes, announces readiness, applies incoming themes and refreshes charts', () => {
    const chart = document.createElement('vk-chart');
    chart._loaded = true;
    chart._renderChart = vi.fn();
    document.body.appendChild(chart);
    const origin = window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '*';
    const spy = vi.spyOn(window.parent, 'postMessage').mockImplementation(() => {});

    theme.subscribeThemePreview();
    expect(spy).toHaveBeenCalledWith(
      { type: 'vk-theme-preview-ready' },
      origin,
    );

    window.dispatchEvent(new MessageEvent('message', {
      data: { type: 'vk-theme-apply', theme: { light: { '--vk-color-primary': '#112233' } } },
      source: window.parent,
    }));
    expect(document.head.querySelector('style[data-vk-theme-override]').textContent)
      .toContain('#112233');
    expect(chart._renderChart).toHaveBeenCalledTimes(1);
  });
});
