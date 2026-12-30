import { escapeHtml } from '@slopkit/core/vk-utils.js';

/**
 * A face drawn from a name, so an agent looks the same wherever it shows up:
 * the same seed gives the same colours. Used by `vk-avatar`, `vk-flow` and
 * `vk-time-bar`.
 *
 * @typedef {{ name: string, face?: string, picture?: string }} VkWho Somebody
 *   to draw: `face` is the seed of an agent's face; without it the first letter
 *   of the name is drawn in a circle, as for a person. `picture` is the address
 *   of an image to show instead, square for an agent and round for a person.
 */

/** @param {string} seed @returns {number} 0 to 359 */
export function faceHue(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(h, 31) + seed.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}

const named = (label) => (label ? `role="img" aria-label="${escapeHtml(label)}"` : 'aria-hidden="true"');

/**
 * Square, with a visor.
 * @param {string} seed @param {number | string} [size] @param {string} [label] without one it is decoration
 */
export function faceSvg(seed, size = 24, label = '') {
  const hue = faceHue(seed);
  return `<svg class="face" width="${size}" height="${size}" viewBox="0 0 128 128" ${named(label)}><rect x="2" y="2" width="124" height="124" fill="#11100c" stroke="rgb(255 255 255 / .22)" stroke-width="4"/><circle cx="64" cy="64" r="40" fill="hsl(${hue} 42% 42%)"/><rect x="28" y="54" width="72" height="20" rx="6" fill="hsl(${(hue + 40) % 360} 50% 62%)"/></svg>`;
}

/** @param {VkWho} who @param {number} [size] */
export function whoHtml(who, size = 24) {
  if (who.picture) return `<img src="${escapeHtml(who.picture)}" alt="${escapeHtml(who.name || '')}" width="${size}" height="${size}" style="display:block;flex:none;object-fit:cover${who.face ? '' : ';border-radius:50%'}">`;
  if (who.face) return faceSvg(who.face, size, who.name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${named(who.name)}><circle cx="12" cy="12" r="12" fill="var(--vk-color-text-secondary)"/><text x="12" y="16.2" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--vk-color-surface)" font-family="var(--vk-font-family)">${escapeHtml([...(who.name || '?')][0])}</text></svg>`;
}
