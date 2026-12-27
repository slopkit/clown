/**
 * Theme config flags (atmosphere, grid, corners, glass) and their mapping to
 * root tokens. Pure: no DOM, safe to import from Node.
 */

/** @typedef {Record<string, string>} TokenMap */
/** @typedef {'rounded'|'soft'|'sharp'} CornerStyle */
/** @typedef {{ atmosphere?: boolean, grid?: boolean, corners?: CornerStyle, glass?: boolean }} ThemeConfig */

/** @type {CornerStyle[]} */
export const CORNER_STYLES = ['rounded', 'soft', 'sharp'];

/** Ordered radius token names a corner style sets wholesale. */
const RADIUS_TOKEN_NAMES = [
  '--vk-radius-xs',
  '--vk-radius-sm',
  '--vk-radius-md',
  '--vk-radius-lg',
  '--vk-radius-xl',
  '--vk-radius-2xl',
];

/** Concrete radius scales per corner style (matches RADIUS_TOKEN_NAMES order). */
const CORNER_RADIUS_SETS = {
  rounded: ['0.25rem', '0.375rem', '0.5rem', '0.75rem', '1rem', '1.25rem'],
  soft: ['0.5rem', '0.75rem', '1rem', '1.25rem', '1.5rem', '1.75rem'],
  sharp: ['0', '0', '0', '0', '0', '0'],
};

/** @type {Required<ThemeConfig>} */
export const DEFAULT_THEME_CONFIG = Object.freeze({
  atmosphere: true,
  grid: true,
  corners: 'rounded',
  glass: true,
});

/** @param {ThemeConfig | null | undefined} config */
export function normalizeThemeConfig(config) {
  // `lightAtmosphere` is the legacy name for `atmosphere` (kept for old saves).
  const atmosphere = (config?.atmosphere ?? config?.lightAtmosphere) !== false;
  const corners = CORNER_STYLES.includes(config?.corners) ? config.corners : 'rounded';
  return {
    atmosphere,
    grid: config?.grid !== false,
    corners,
    glass: config?.glass !== false,
  };
}

/**
 * Config flags map to mode-independent root tokens so a single set drives
 * both light and dark appearance.
 * @param {ThemeConfig | null | undefined} config @returns {TokenMap}
 */
export function configToRootTokens(config) {
  const c = normalizeThemeConfig(config);
  /** @type {TokenMap} */
  const tokens = {
    '--vk-theme-atmosphere': c.atmosphere ? '1' : '0',
    '--vk-theme-grid': c.grid ? '1' : '0',
    '--vk-theme-glass': c.glass ? '1' : '0',
  };
  const radii = CORNER_RADIUS_SETS[c.corners] || CORNER_RADIUS_SETS.rounded;
  RADIUS_TOKEN_NAMES.forEach((name, i) => { tokens[name] = radii[i]; });
  return tokens;
}

/** Root tokens that encode theme config (config owns these; stripped elsewhere). */
export const CONFIG_TOKEN_NAMES = [
  '--vk-theme-atmosphere',
  '--vk-theme-grid',
  '--vk-theme-glass',
  ...RADIUS_TOKEN_NAMES,
];

/**
 * Recover config flags from exported root tokens (used when importing CSS).
 * @param {TokenMap} tokens @returns {ThemeConfig}
 */
export function configTokensToFlags(tokens) {
  const t = tokens || {};
  const md = (t['--vk-radius-md'] || '').trim();
  const mdNum = parseFloat(md);
  let corners = 'rounded';
  if (md === '0' || mdNum === 0) corners = 'sharp';
  else if (!Number.isNaN(mdNum) && mdNum >= 0.85) corners = 'soft';
  return {
    atmosphere: t['--vk-theme-atmosphere'] !== '0',
    grid: t['--vk-theme-grid'] !== '0',
    glass: t['--vk-theme-glass'] !== '0',
    corners,
  };
}

/**
 * Merge config flags into token overrides for apply/export.
 * @param {{ light?: TokenMap, dark?: TokenMap, config?: ThemeConfig } | null | undefined} theme
 */
export function resolveThemeOverrides(theme) {
  const config = normalizeThemeConfig(theme?.config);
  return {
    light: { ...(theme?.light || {}), ...configToRootTokens(config) },
    dark: { ...(theme?.dark || {}) },
    config,
  };
}
