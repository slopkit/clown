import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupBadgeStyles } from '@slopkit/core/vk-group-item-styles.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    /* Pill on rounded themes, square on sharp ones (radius-sm 0 → 0). */
    --vk-badge-radius: calc(var(--vk-radius-sm) * 100);
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    line-height: 1;
    padding: 0.32em 0.6em;
    border: 1px solid transparent;
    border-radius: var(--vk-badge-radius);
    white-space: nowrap;
    vertical-align: middle;
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
  }

  /* Soft tinted variants (default) — a faint rule in the tone keeps them legible on any surface */
  :host([variant="primary"])   { background: var(--vk-color-primary-light); color: var(--vk-color-primary); }
  :host([variant="success"])   { background: var(--vk-color-success-light); color: var(--vk-color-success-text); }
  :host([variant="warning"])   { background: var(--vk-color-warning-light); color: var(--vk-color-warning-text); }
  :host([variant="danger"])    { background: var(--vk-color-danger-light); color: var(--vk-color-danger-text); }
  :host([variant="info"])      { background: var(--vk-color-info-light); color: var(--vk-color-info-text); }
  :host(:not([variant])),
  :host([variant="primary"]),
  :host([variant="success"]),
  :host([variant="warning"]),
  :host([variant="danger"]),
  :host([variant="info"]) {
    border-color: color-mix(in srgb, currentColor 28%, transparent);
  }
  :host([variant="neutral"])   { background: var(--vk-color-surface-sunken); color: var(--vk-color-text-secondary); border-color: var(--vk-color-border-strong); }
  /* Quiet, dashed: superseded / not counted (e.g. a Duplicate) */
  :host([variant="muted"])     { background: transparent; color: var(--vk-color-text-secondary); border: 1px dashed var(--vk-color-border-strong); }

  /* Solid variants */
  :host([solid][variant="primary"]) { background: var(--vk-color-primary); color: var(--vk-color-on-primary); border-color: transparent; }
  :host([solid][variant="success"]) { background: var(--vk-color-success); color: #fff; border-color: transparent; }
  :host([solid][variant="warning"]) { background: var(--vk-color-warning); color: #fff; border-color: transparent; }
  :host([solid][variant="danger"])  { background: var(--vk-color-danger); color: #fff; border-color: transparent; }
  :host([solid][variant="info"])    { background: var(--vk-color-info); color: #fff; border-color: transparent; }
  :host([solid][variant="neutral"]) { background: var(--vk-color-text); color: var(--vk-color-surface); border-color: transparent; }

  /* Dot indicator (legacy; prefer an icon for statuses) */
  :host([dot])::before {
    content: '';
    width: 0.45em;
    height: 0.45em;
    border-radius: 50%;
    background: currentColor;
  }

  .icon { display: contents; }
  .icon vk-icon,
  ::slotted([slot="icon"]) {
    --vk-icon-size: 1.1em;
    width: 1.1em;
    height: 1.1em;
    flex: none;
    margin-inline-start: -0.1em;
  }

  :host([size="sm"]) { font-size: 0.625rem; padding: 0.25em 0.5em; }
  :host([size="lg"]) { font-size: var(--vk-font-size-sm); padding: 0.4em 0.8em; }

  ${groupBadgeStyles}
`;

/**
 * @vk-component
 * Small status label or count, optionally led by an icon.
 * @category feedback
 * @attr variant string values=primary|success|warning|danger|info|neutral|muted default=primary - Tone; muted is quiet and dashed (e.g. a Duplicate)
 * @attr size string values=sm|md|lg default=md
 * @attr solid boolean - Solid background
 * @attr icon string - vk-icon name shown before the label (e.g. lightbulb, map, rocket, copy, ban)
 * @attr dot boolean - Legacy status dot; prefer icon
 * @slot default - Label
 * @slot icon - Custom leading icon (overrides the icon attribute)
 * @css-var --vk-badge-radius - Corner radius (defaults to a pill on rounded themes, square on sharp ones)
 * @example <vk-badge variant="primary" icon="map">On roadmap</vk-badge>
 */
export class VkBadge extends VkBase {
  static tag = 'vk-badge';
  static observedAttributes = ['variant', 'size', 'icon'];

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get icon() { return this.getAttribute('icon') || ''; }
  set icon(v) { if (v) this.setAttribute('icon', v); else this.removeAttribute('icon'); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'icon') this.render();
  }

  render() {
    const icon = this.icon;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <span class="icon" part="icon"><slot name="icon">${icon ? `<vk-icon name="${escapeHtml(icon)}"></vk-icon>` : ''}</slot></span><slot></slot>
    `;
  }
}

VkBadge.define();
