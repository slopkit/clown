import { VkBase } from '@slopkit/core/vk-base.js';
import { groupBadgeStyles } from '@slopkit/core/vk-group-item-styles.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    line-height: 1;
    padding: 0.32em 0.6em;
    border: 1px solid transparent;
    border-radius: var(--vk-radius-full);
    white-space: nowrap;
    vertical-align: middle;
  }

  /* Soft tinted variants (default) */
  :host([variant="primary"])   { background: var(--vk-color-primary-light); color: var(--vk-color-primary); }
  :host([variant="success"])   { background: var(--vk-color-success-light); color: var(--vk-color-success-text); }
  :host([variant="warning"])   { background: var(--vk-color-warning-light); color: var(--vk-color-warning-text); }
  :host([variant="danger"])    { background: var(--vk-color-danger-light); color: var(--vk-color-danger-text); }
  :host([variant="info"])      { background: var(--vk-color-info-light); color: var(--vk-color-info-text); }
  :host([variant="neutral"])   { background: var(--vk-color-surface-sunken); color: var(--vk-color-text-secondary); border-color: var(--vk-color-border); }

  /* Solid variants */
  :host([solid][variant="primary"]) { background: var(--vk-color-primary); color: var(--vk-color-on-primary); }
  :host([solid][variant="success"]) { background: var(--vk-color-success); color: #fff; }
  :host([solid][variant="warning"]) { background: var(--vk-color-warning); color: #fff; }
  :host([solid][variant="danger"])  { background: var(--vk-color-danger); color: #fff; }
  :host([solid][variant="info"])    { background: var(--vk-color-info); color: #fff; }
  :host([solid][variant="neutral"]) { background: var(--vk-color-text); color: var(--vk-color-surface); border-color: transparent; }

  /* Dot indicator */
  :host([dot])::before {
    content: '';
    width: 0.45em;
    height: 0.45em;
    border-radius: 50%;
    background: currentColor;
  }

  :host([size="sm"]) { font-size: 0.625rem; padding: 0.25em 0.5em; }
  :host([size="lg"]) { font-size: var(--vk-font-size-sm); padding: 0.4em 0.8em; }

  ${groupBadgeStyles}
`;

/**
 * @vk-component
 * Small status label or count.
 * @category feedback
 * @attr variant string values=primary|success|warning|danger|info|neutral
 * @attr size string values=sm|md|lg
 * @attr solid boolean - Solid background
 * @attr dot boolean - Show status dot
 * @slot default - Main content
 * @example <vk-badge variant="success" dot>Online</vk-badge>
 */
export class VkBadge extends VkBase {
  static tag = 'vk-badge';
  static observedAttributes = ['variant', 'size'];

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkBadge.define();
