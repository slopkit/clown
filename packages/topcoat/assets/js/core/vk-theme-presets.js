/**
 * Theme presets and palette generation: palette builders, product accents,
 * the curated preset list, swatches, merge-with-base and random themes.
 * Pure: no DOM, safe to import from Node.
 */
import {
  CORNER_STYLES,
  configToRootTokens,
  normalizeThemeConfig,
} from '@slopkit/core/vk-theme-config.js';
import {
  clamp,
  contrastRatio,
  hexToHsl,
  hslToHex,
  mixHex,
  normalizeColor,
  rgbaFromHsl,
} from '@slopkit/core/vk-theme-color.js';

/** @typedef {Record<string, string>} TokenMap */
/** @typedef {{ light: TokenMap, dark: TokenMap, config?: object }} ThemeBundle */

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
 * Build gradient tokens tied to primary + accent custom properties.
 * @param {string} accent
 * @returns {TokenMap}
 */
function buildGradientTokens(accent) {
  return {
    '--vk-color-accent': accent,
    '--vk-gradient-brand-end': 'var(--vk-color-accent)',
    '--vk-gradient-display': 'linear-gradient(120deg, var(--vk-color-primary), var(--vk-color-accent))',
    '--vk-gradient-display-vertical': 'linear-gradient(180deg, var(--vk-color-primary), var(--vk-color-accent))',
    '--vk-gradient-display-diagonal': 'linear-gradient(135deg, var(--vk-color-primary), var(--vk-color-accent))',
  };
}

/**
 * Build a harmonious light + dark palette from a primary hue.
 * @param {number} primaryHue 0–360
 * @param {{ neutralHue?: number, neutralSat?: number, sat?: number, accentHue?: number, accentSat?: number, config?: ThemeConfig, status?: Record<string, number>, dark?: { neutralHue?: number, sat?: number, primaryLightness?: number, accentHue?: number, accentSat?: number, accentLightness?: number } }} [opts]
 * @returns {ThemeBundle}
 */
function buildThemePalette(primaryHue, opts = {}) {
  const neutralHue = opts.neutralHue ?? primaryHue;
  const neutralSat = opts.neutralSat ?? 12;
  const sat = opts.sat ?? 58;
  const config = normalizeThemeConfig(opts.config);
  const darkOpts = opts.dark || {};
  const darkNeutralHue = darkOpts.neutralHue ?? neutralHue;
  const darkSat = darkOpts.sat ?? clamp(sat - 8, 35, 65);
  const darkPrimaryLightness = darkOpts.primaryLightness ?? 68;
  const accentHue = opts.accentHue ?? ((primaryHue + 38) % 360);
  const accentSat = opts.accentSat ?? clamp(sat + 8, 45, 88);
  const darkAccentHue = darkOpts.accentHue ?? accentHue;
  const darkAccentSat = darkOpts.accentSat ?? clamp(accentSat - 4, 35, 82);
  const darkAccentLightness = darkOpts.accentLightness ?? 72;
  const status = {
    danger: opts.status?.danger ?? 3,
    success: opts.status?.success ?? 142,
    warning: opts.status?.warning ?? 38,
    info: opts.status?.info ?? 205,
  };

  const primary = hslToHex(primaryHue, sat, 48);
  const primaryHover = hslToHex(primaryHue, sat, 42);
  const primaryActive = hslToHex(primaryHue, sat + 4, 36);
  const primaryLight = hslToHex(primaryHue, clamp(sat - 20, 25, 70), 94);
  const primarySubtle = hslToHex(primaryHue, clamp(sat - 30, 15, 50), 97);
  const accent = hslToHex(accentHue, accentSat, 50);

  const light = {
    '--vk-color-primary': primary,
    '--vk-color-primary-hover': primaryHover,
    '--vk-color-primary-active': primaryActive,
    '--vk-color-primary-light': primaryLight,
    '--vk-color-primary-subtle': primarySubtle,
    '--vk-color-on-primary': '#ffffff',
    '--vk-color-surface': hslToHex(neutralHue, neutralSat, 99),
    '--vk-color-surface-alt': hslToHex(neutralHue, clamp(neutralSat + 2, 0, 20), 97),
    '--vk-color-surface-sunken': hslToHex(neutralHue, clamp(neutralSat + 4, 0, 22), 95),
    '--vk-color-surface-hover': hslToHex(neutralHue, clamp(neutralSat + 2, 0, 20), 94),
    '--vk-color-text': hslToHex(neutralHue, clamp(neutralSat + 10, 0, 30), 12),
    '--vk-color-text-secondary': hslToHex(neutralHue, clamp(neutralSat + 2, 0, 20), 38),
    '--vk-color-text-muted': hslToHex(neutralHue, clamp(neutralSat, 0, 16), 58),
    '--vk-color-border': hslToHex(neutralHue, clamp(neutralSat + 4, 0, 22), 88),
    '--vk-color-border-strong': hslToHex(neutralHue, clamp(neutralSat + 6, 0, 24), 78),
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
    ...buildGradientTokens(accent),
    ...configToRootTokens(config),
  };

  const darkPrimary = hslToHex(primaryHue, darkSat, darkPrimaryLightness);
  const darkAccent = hslToHex(darkAccentHue, darkAccentSat, darkAccentLightness);
  const dark = {
    '--vk-color-primary': darkPrimary,
    '--vk-color-primary-hover': hslToHex(primaryHue, darkSat - 2, darkPrimaryLightness + 6),
    '--vk-color-primary-active': hslToHex(primaryHue, darkSat, darkPrimaryLightness + 10),
    '--vk-color-primary-light': hslToHex(primaryHue, clamp(darkSat - 20, 25, 50), 18),
    '--vk-color-primary-subtle': hslToHex(primaryHue, clamp(darkSat - 28, 18, 40), 12),
    '--vk-color-on-primary': '#ffffff',
    '--vk-color-surface': hslToHex(darkNeutralHue, 18, 10),
    '--vk-color-surface-alt': hslToHex(darkNeutralHue, 16, 13),
    '--vk-color-surface-sunken': hslToHex(darkNeutralHue, 20, 6),
    '--vk-color-surface-hover': hslToHex(darkNeutralHue, 16, 16),
    '--vk-color-text': hslToHex(darkNeutralHue, 18, 94),
    '--vk-color-text-secondary': hslToHex(darkNeutralHue, 12, 72),
    '--vk-color-text-muted': hslToHex(darkNeutralHue, 8, 52),
    '--vk-color-border': hslToHex(darkNeutralHue, 14, 22),
    '--vk-color-border-strong': hslToHex(darkNeutralHue, 12, 30),
    '--vk-color-overlay': rgbaFromHsl(darkNeutralHue, 40, 2, 0.62),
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
    ...buildGradientTokens(darkAccent),
  };

  return { light, dark, config };
}

/**
 * Community — the SlopKit Community hub theme (hand-tuned, not generated).
 *
 * Dark is its natural mode: ground #0a0d14, surface #131824, ink #e9edf3,
 * muted #8891a1, sky #5ab9fc as accent and primary action with #0a0d14 on it.
 * Light mode is built from the inverse values (ground #e9edf3, surface
 * #d7dbe1, ink #0a0d14, muted #54575f); sky darkens to #065a93 there so it
 * still reads as text on light surfaces. Every text/background pair meets
 * WCAG AA (4.5:1), and borders, status fills and chart series meet 3:1
 * against the surfaces they sit on. Status fills keep 4.5:1 with white text
 * (solid badges, danger buttons). No violet anywhere.
 *
 * Fonts ship with the library (`fonts/`, declared in slopkit-ui.css), so the
 * theme never calls a font CDN.
 * @type {ThemeBundle}
 */
const COMMUNITY_THEME = {
  config: { atmosphere: false, grid: false, glass: false, corners: 'sharp' },
  light: {
    '--vk-font-family': "'Schibsted Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    '--vk-font-display': "'Schibsted Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    '--vk-font-mono': "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace",
    '--vk-font-weight-heading': '500',
    '--vk-tracking-tight': '-0.035em',
    '--vk-tracking-snug': '-0.02em',

    '--vk-color-primary': '#065a93',
    '--vk-color-primary-hover': '#054d7f',
    '--vk-color-primary-active': '#04416c',
    '--vk-color-primary-light': '#c3d8ea',
    '--vk-color-primary-subtle': '#dde7f1',
    '--vk-color-on-primary': '#e9edf3',
    ...buildGradientTokens('#065a93'),

    '--vk-color-surface': '#d7dbe1',
    '--vk-color-surface-alt': '#e9edf3',
    '--vk-color-surface-sunken': '#f4f6f9',
    '--vk-color-surface-hover': '#cacfd7',
    '--vk-color-text': '#0a0d14',
    '--vk-color-text-secondary': '#2f333b',
    '--vk-color-text-muted': '#54575f',
    '--vk-color-border': '#bfc5ce',
    '--vk-color-border-strong': '#6b717b',
    '--vk-color-overlay': 'rgba(10, 13, 20, 0.5)',

    '--vk-color-success': '#15703a',
    '--vk-color-success-light': '#cde6d5',
    '--vk-color-success-text': '#0f5a2c',
    '--vk-color-warning': '#9a4d06',
    '--vk-color-warning-light': '#f1dcc0',
    '--vk-color-warning-text': '#7a3c04',
    '--vk-color-danger': '#b4232c',
    '--vk-color-danger-hover': '#9c1c24',
    '--vk-color-danger-light': '#f1d2d4',
    '--vk-color-danger-text': '#8f1820',
    '--vk-color-info': '#0b5f8f',
    '--vk-color-info-light': '#c9dcec',
    '--vk-color-info-text': '#064b7a',

    '--vk-ring': 'color-mix(in srgb, #065a93 70%, transparent)',

    '--vk-chart-1': '#065a93',
    '--vk-chart-2': '#15703a',
    '--vk-chart-3': '#9a4d06',
    '--vk-chart-4': '#b4232c',
    '--vk-chart-5': '#0f766e',
    '--vk-chart-6': '#2f333b',
  },
  dark: {
    '--vk-color-primary': '#5ab9fc',
    '--vk-color-primary-hover': '#7ac7fd',
    '--vk-color-primary-active': '#9ad4fd',
    '--vk-color-primary-light': '#11283b',
    '--vk-color-primary-subtle': '#0e1c2a',
    '--vk-color-on-primary': '#0a0d14',
    ...buildGradientTokens('#5ab9fc'),

    '--vk-color-surface': '#131824',
    '--vk-color-surface-alt': '#0a0d14',
    '--vk-color-surface-sunken': '#06080d',
    '--vk-color-surface-hover': '#1c2230',
    '--vk-color-text': '#e9edf3',
    '--vk-color-text-secondary': '#b6bdc9',
    '--vk-color-text-muted': '#8891a1',
    '--vk-color-border': '#232a38',
    '--vk-color-border-strong': '#667083',
    '--vk-color-overlay': 'rgba(3, 5, 9, 0.72)',

    '--vk-color-success': '#15803d',
    '--vk-color-success-light': '#0e2419',
    '--vk-color-success-text': '#4ade80',
    '--vk-color-warning': '#a65508',
    '--vk-color-warning-light': '#2a1d0b',
    '--vk-color-warning-text': '#fbbf45',
    '--vk-color-danger': '#d02f3a',
    '--vk-color-danger-hover': '#b8232e',
    '--vk-color-danger-light': '#2c1216',
    '--vk-color-danger-text': '#ff8a8f',
    '--vk-color-info': '#0a6fae',
    '--vk-color-info-light': '#0c2233',
    '--vk-color-info-text': '#7cc8f8',

    '--vk-ring': 'color-mix(in srgb, #5ab9fc 70%, transparent)',

    '--vk-chart-1': '#5ab9fc',
    '--vk-chart-2': '#3fcf8e',
    '--vk-chart-3': '#f2b24c',
    '--vk-chart-4': '#f7768e',
    '--vk-chart-5': '#2dd4bf',
    '--vk-chart-6': '#e8eef7',
  },
};

/**
 * Walks `hex` along HSL lightness (darker for `step < 0`, lighter for
 * `step > 0`) until it reaches `ratio` against every colour in `against`.
 */
function reachContrast(hex, against, ratio, step) {
  const { h, s, l } = hexToHsl(hex);
  for (let light = l; light >= 0 && light <= 100; light += step) {
    const candidate = hslToHex(h, s, light);
    if (against.every((bg) => contrastRatio(candidate, bg) >= ratio)) return candidate;
  }
  return step < 0 ? '#000000' : '#ffffff';
}

/**
 * A theme that keeps `base`'s neutrals, status colours and fonts and swaps
 * in one accent. The accent is darkened in light mode and lightened in dark
 * mode until it meets WCAG AA (4.5:1) as text on every surface, so a brand
 * colour picked for looks still passes. `fonts` overrides the base's font
 * tokens (e.g. a display face).
 * @param {ThemeBundle} base
 * @param {string} accent hex
 * @param {{ fonts?: Record<string, string> }} [opts]
 * @returns {ThemeBundle}
 */
function buildAccentTheme(base, accent, opts = {}) {
  const lightSurfaces = ['--vk-color-surface', '--vk-color-surface-alt', '--vk-color-surface-sunken']
    .map((t) => base.light[t]);
  const darkSurfaces = ['--vk-color-surface', '--vk-color-surface-alt', '--vk-color-surface-sunken']
    .map((t) => base.dark[t]);
  const lightOn = base.light['--vk-color-surface-sunken'];
  const darkOn = base.dark['--vk-color-surface-alt'];

  const light = reachContrast(accent, [...lightSurfaces, lightOn], 4.5, -1);
  const dark = reachContrast(accent, darkSurfaces, 4.5, 1);
  const shade = (hex, dl) => {
    const c = hexToHsl(hex);
    return hslToHex(c.h, c.s, c.l + dl);
  };
  const accentTokens = (primary, on, ground, dir) => ({
    '--vk-color-primary': primary,
    '--vk-color-primary-hover': shade(primary, 5 * dir),
    '--vk-color-primary-active': shade(primary, 10 * dir),
    '--vk-color-primary-light': mixHex(primary, ground, 0.8),
    '--vk-color-primary-subtle': mixHex(primary, ground, 0.9),
    '--vk-color-on-primary': on,
    ...buildGradientTokens(primary),
    '--vk-ring': `color-mix(in srgb, ${primary} 70%, transparent)`,
    '--vk-chart-1': primary,
  });

  return {
    config: base.config,
    light: {
      ...base.light,
      ...(opts.fonts || {}),
      ...accentTokens(light, lightOn, base.light['--vk-color-surface-alt'], -1),
    },
    dark: {
      ...base.dark,
      ...accentTokens(dark, darkOn, darkOn, 1),
    },
  };
}

/**
 * SlopKit product themes: Community's neutrals, fonts and status colours with
 * one product accent each. The hub (`slopkit`) sets its display face to
 * Bricolage Grotesque, which the page itself must load.
 */
const PRODUCT_ACCENTS = [
  ['slopkit', 'SlopKit', '#a5f3fc', 'SlopKit hub: cyan, Bricolage Grotesque display'],
  ['agency', 'Agency', '#10b981', 'SlopKit Agency: emerald'],
  ['analytics', 'Analytics', '#f59e0b', 'SlopKit Analytics: amber'],
  ['clown', 'Clown', '#6366f1', 'SlopKit Clown: indigo'],
  ['cram', 'Cram', '#a78bfa', 'SlopKit Cram: violet'],
  ['decoy', 'Decoy', '#fb7185', 'SlopKit Decoy: coral'],
  ['gawk', 'Gawk', '#14b8a6', 'SlopKit Gawk: teal'],
  ['hoard', 'Hoard', '#ca8a04', 'SlopKit Hoard: gold'],
  ['hunt', 'Hunt', '#eab308', 'SlopKit Hunt: yellow'],
  ['hurl', 'Hurl', '#0891b2', 'SlopKit Hurl: deep cyan'],
  ['jetlag', 'Jetlag', '#60a5fa', 'SlopKit Jetlag: blue'],
  ['mem', 'Mem', '#f472b6', 'SlopKit Mem: pink'],
  ['narc', 'Narc', '#dc2626', 'SlopKit Narc: red'],
  ['pot', 'Pot', '#d946ef', 'SlopKit Pot: magenta'],
  ['quickpage', 'Quickpage', '#a855f7', 'SlopKit Quickpage: purple'],
  ['reftag', 'Reftag', '#4ade80', 'SlopKit Reftag: green'],
  ['rig', 'Rig', '#84cc16', 'SlopKit Rig: lime'],
  ['roast', 'Roast', '#ea580c', 'SlopKit Roast: orange'],
  ['skills', 'Skills', '#e11d48', 'SlopKit Skills: rose'],
  ['stalker', 'Stalker', '#22d3ee', 'SlopKit Stalker: cyan'],
];

const BRICOLAGE = "'Bricolage Grotesque', 'Schibsted Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function definePreset(id, name, description, theme) {
  return {
    id,
    name,
    description,
    swatchLight: theme.light['--vk-color-primary'],
    swatchDark: theme.dark['--vk-color-primary'],
    theme: {
      light: theme.light,
      dark: theme.dark,
      config: normalizeThemeConfig(theme.config),
    },
  };
}

/**
 * Curated starter palettes for the theme editor (light + dark).
 * @type {{ id: string, name: string, description: string, swatchLight: string, swatchDark: string, theme: { light: TokenMap, dark: TokenMap } }[]}
 */
export const THEME_PRESETS = [
  definePreset(
    'indigo',
    'Indigo',
    'Refined default — indigo on cool slate',
    buildThemePalette(248, { sat: 62, neutralHue: 248, accentHue: 285, dark: { primaryLightness: 70, accentHue: 290 } }),
  ),
  definePreset(
    'ocean',
    'Ocean',
    'Clear cyan-blue for data-heavy interfaces',
    buildThemePalette(202, {
      sat: 68,
      neutralHue: 210,
      accentHue: 245,
      dark: { neutralHue: 205, sat: 62, primaryLightness: 66, accentHue: 255 },
    }),
  ),
  definePreset(
    'forest',
    'Forest',
    'Calm teal-green with earthy neutrals',
    buildThemePalette(168, {
      sat: 56,
      neutralHue: 155,
      accentHue: 200,
      dark: { neutralHue: 160, sat: 48, primaryLightness: 62, accentHue: 195 },
    }),
  ),
  definePreset(
    'rose',
    'Rose',
    'Warm rose accent on soft paper tones',
    buildThemePalette(345, {
      sat: 64,
      neutralHue: 20,
      accentHue: 12,
      dark: { neutralHue: 18, sat: 58, primaryLightness: 68, accentHue: 18 },
    }),
  ),
  definePreset(
    'slate',
    'Slate',
    'Understated steel blue for neutral tooling UIs',
    buildThemePalette(215, {
      sat: 42,
      neutralHue: 220,
      accentHue: 268,
      accentSat: 58,
      dark: { neutralHue: 218, sat: 38, primaryLightness: 72, accentHue: 275, accentSat: 52 },
    }),
  ),
  definePreset(
    'amber',
    'Amber',
    'Golden warmth with high-contrast readability',
    buildThemePalette(38, {
      sat: 78,
      neutralHue: 42,
      accentHue: 330,
      dark: { neutralHue: 40, sat: 70, primaryLightness: 64, accentHue: 340 },
    }),
  ),
  definePreset(
    'white',
    'White',
    'Neutral grayscale — clean flat surfaces, no glow',
    buildThemePalette(220, {
      sat: 24,
      neutralHue: 220,
      neutralSat: 3,
      accentHue: 220,
      accentSat: 16,
      config: { atmosphere: false, grid: false, glass: false, corners: 'sharp' },
      dark: { neutralHue: 220, sat: 18, primaryLightness: 74, accentHue: 220, accentSat: 14, accentLightness: 78 },
    }),
  ),
  definePreset(
    'pillow',
    'Pillow',
    'Soft pastel violet with generous, pillowy corners',
    buildThemePalette(265, {
      sat: 58,
      neutralHue: 265,
      neutralSat: 16,
      accentHue: 315,
      accentSat: 70,
      config: { corners: 'soft', atmosphere: true, grid: false, glass: true },
      dark: { neutralHue: 262, sat: 52, primaryLightness: 72, accentHue: 318 },
    }),
  ),
  definePreset(
    'community',
    'Community',
    'Near-black ground, sky blue action, Schibsted Grotesk — dark-first developer tool',
    COMMUNITY_THEME,
  ),
  ...PRODUCT_ACCENTS.map(([id, name, accent, description]) => definePreset(
    id,
    name,
    description,
    buildAccentTheme(COMMUNITY_THEME, accent, id === 'slopkit'
      ? { fonts: { '--vk-font-display': BRICOLAGE } }
      : {}),
  )),
];

/** @param {string} id */
export function getThemePreset(id) {
  return THEME_PRESETS.find((p) => p.id === id) ?? null;
}

export function listThemePresets() {
  return THEME_PRESETS;
}

/** Key tokens shown in theme picker swatches (fixed order). */
export const THEME_SWATCH_TOKENS = [
  '--vk-color-primary',
  '--vk-color-accent',
  '--vk-color-primary-hover',
  '--vk-color-primary-light',
  '--vk-color-surface',
  '--vk-color-surface-alt',
  '--vk-color-text',
  '--vk-color-text-muted',
  '--vk-color-border',
  '--vk-color-success',
  '--vk-color-warning',
  '--vk-color-danger',
  '--vk-color-info',
];

/**
 * Merge partial theme overrides onto a base snapshot.
 * @param {{ light: TokenMap, dark: TokenMap }} base
 * @param {{ light?: TokenMap, dark?: TokenMap }} overrides
 */
export function mergeThemeWithBase(base, overrides) {
  return {
    light: { ...base.light, ...(overrides?.light || {}) },
    dark: { ...base.dark, ...(overrides?.dark || {}) },
    config: normalizeThemeConfig(overrides?.config ?? base?.config),
  };
}

/**
 * Resolve swatch colors for a full or partial theme palette.
 * @param {{ light?: TokenMap, dark?: TokenMap }} theme
 * @param {'light'|'dark'} [mode]
 */
export function getThemeSwatchColors(theme, mode = 'light') {
  const bucket = mode === 'dark' ? theme?.dark : theme?.light;
  return THEME_SWATCH_TOKENS.map((token) => ({
    token,
    color: normalizeColor(bucket?.[token] || '#888888'),
  }));
}

/**
 * Generate a random but harmonious light + dark theme.
 * Brand hue is random; semantic colors stay in fixed families.
 * @returns {{ light: TokenMap, dark: TokenMap }}
 */
export function generateRandomTheme() {
  const primaryHue = Math.floor(Math.random() * 360);
  const accentHue = (primaryHue + 28 + Math.floor(Math.random() * 72)) % 360;
  const status = statusPalette();
  const corners = CORNER_STYLES[Math.floor(Math.random() * CORNER_STYLES.length)];
  return buildThemePalette(primaryHue, {
    sat: 52 + Math.random() * 18,
    accentHue,
    config: {
      atmosphere: Math.random() > 0.15,
      grid: Math.random() > 0.4,
      glass: Math.random() > 0.25,
      corners,
    },
    status: {
      danger: status.danger,
      success: status.success,
      warning: status.warning,
      info: status.info,
    },
  });
}
