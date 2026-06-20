/**
 * Editable design-token metadata for the theme editor.
 * Values are resolved at runtime from computed styles on :root.
 */

/** @typedef {'color'|'length'|'font'|'shadow'|'text'} TokenType */

/**
 * @typedef {Object} TokenDef
 * @property {string} name CSS custom property name
 * @property {string} label Human label
 * @property {TokenType} type Control type
 * @property {boolean} [darkOnly] Only shown when editing dark palette
 * @property {boolean} [lightOnly] Only shown when editing light palette
 */

/**
 * @typedef {Object} TokenGroup
 * @property {string} id
 * @property {string} label
 * @property {TokenDef[]} tokens
 */

/** @type {TokenGroup[]} */
export const TOKEN_GROUPS = [
  {
    id: 'brand',
    label: 'Brand',
    tokens: [
      { name: '--vk-color-primary', label: 'Primary', type: 'color' },
      { name: '--vk-color-primary-hover', label: 'Primary hover', type: 'color' },
      { name: '--vk-color-primary-active', label: 'Primary active', type: 'color' },
      { name: '--vk-color-primary-light', label: 'Primary tint', type: 'color' },
      { name: '--vk-color-primary-subtle', label: 'Primary subtle', type: 'color' },
      { name: '--vk-color-on-primary', label: 'On primary', type: 'color' },
    ],
  },
  {
    id: 'surfaces',
    label: 'Surfaces & text',
    tokens: [
      { name: '--vk-color-surface', label: 'Surface', type: 'color' },
      { name: '--vk-color-surface-alt', label: 'Surface alt', type: 'color' },
      { name: '--vk-color-surface-sunken', label: 'Surface sunken', type: 'color' },
      { name: '--vk-color-surface-hover', label: 'Surface hover', type: 'color' },
      { name: '--vk-color-text', label: 'Text', type: 'color' },
      { name: '--vk-color-text-secondary', label: 'Text secondary', type: 'color' },
      { name: '--vk-color-text-muted', label: 'Text muted', type: 'color' },
      { name: '--vk-color-border', label: 'Border', type: 'color' },
      { name: '--vk-color-border-strong', label: 'Border strong', type: 'color' },
      { name: '--vk-color-overlay', label: 'Overlay', type: 'color' },
    ],
  },
  {
    id: 'status',
    label: 'Status',
    tokens: [
      { name: '--vk-color-success', label: 'Success', type: 'color' },
      { name: '--vk-color-success-light', label: 'Success background', type: 'color' },
      { name: '--vk-color-success-text', label: 'Success text', type: 'color' },
      { name: '--vk-color-warning', label: 'Warning', type: 'color' },
      { name: '--vk-color-warning-light', label: 'Warning background', type: 'color' },
      { name: '--vk-color-warning-text', label: 'Warning text', type: 'color' },
      { name: '--vk-color-danger', label: 'Danger', type: 'color' },
      { name: '--vk-color-danger-hover', label: 'Danger hover', type: 'color' },
      { name: '--vk-color-danger-light', label: 'Danger background', type: 'color' },
      { name: '--vk-color-danger-text', label: 'Danger text', type: 'color' },
      { name: '--vk-color-info', label: 'Info', type: 'color' },
      { name: '--vk-color-info-light', label: 'Info background', type: 'color' },
      { name: '--vk-color-info-text', label: 'Info text', type: 'color' },
    ],
  },
  {
    id: 'focus',
    label: 'Focus',
    tokens: [
      { name: '--vk-ring', label: 'Focus ring', type: 'color' },
      { name: '--vk-ring-width', label: 'Ring width', type: 'length' },
    ],
  },
  {
    id: 'typography',
    label: 'Typography',
    tokens: [
      { name: '--vk-font-family', label: 'Body font', type: 'font' },
      { name: '--vk-font-display', label: 'Display font', type: 'font' },
      { name: '--vk-font-mono', label: 'Mono font', type: 'font' },
      { name: '--vk-font-size-base', label: 'Base size', type: 'length' },
      { name: '--vk-font-size-sm', label: 'Small size', type: 'length' },
      { name: '--vk-font-size-lg', label: 'Large size', type: 'length' },
      { name: '--vk-line-height', label: 'Line height', type: 'text' },
    ],
  },
  {
    id: 'spacing',
    label: 'Spacing & radius',
    tokens: [
      { name: '--vk-spacing-sm', label: 'Spacing sm', type: 'length' },
      { name: '--vk-spacing-md', label: 'Spacing md', type: 'length' },
      { name: '--vk-spacing-lg', label: 'Spacing lg', type: 'length' },
      { name: '--vk-radius-sm', label: 'Radius sm', type: 'length' },
      { name: '--vk-radius-md', label: 'Radius md', type: 'length' },
      { name: '--vk-radius-lg', label: 'Radius lg', type: 'length' },
      { name: '--vk-radius-xl', label: 'Radius xl', type: 'length' },
    ],
  },
];

/** Flat list of every editable token name. */
export const ALL_TOKEN_NAMES = TOKEN_GROUPS.flatMap((g) => g.tokens.map((t) => t.name));

export const STORAGE_KEY = 'viber-kit-themes';
