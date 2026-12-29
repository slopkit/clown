import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import {
  insetCellHostStyles,
  metricLabelStyles,
  metricValueStyles,
} from '@slopkit/layout/vk-divider-layout.js';
import '@slopkit/media/vk-icon.js';

const ICON_VARIANTS = new Set([
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'muted',
  'accent',
]);

const styles = `
  :host {
    display: flex;
    align-items: center;
    gap: var(--vk-metric-cell-gap, var(--vk-spacing-sm));
    ${insetCellHostStyles}
  }

  :host([data-vk-layout="compact"]) {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 0.1rem;
  }

  :host-context(vk-divider-stack),
  :host-context(vk-metric-stack) {
    background: transparent;
  }

  :host([layout="badge"]),
  :host([data-vk-layout="badge"]) {
    justify-content: center;
    width: 100%;
    max-width: 100%;
    padding: var(--vk-metric-cell-badge-pad, var(--vk-spacing-sm) var(--vk-spacing-lg));
    border: 1px solid var(
      --vk-divider-frame-border,
      var(--vk-metric-grid-border, color-mix(in srgb, var(--vk-color-text) 6%, transparent))
    );
    border-radius: var(--vk-radius-md);
  }

  :host-context(vk-divider-stack):host([layout="badge"]),
  :host-context(vk-divider-stack):host([data-vk-layout="badge"]),
  :host-context(vk-metric-stack):host([layout="badge"]),
  :host-context(vk-metric-stack):host([data-vk-layout="badge"]) {
    border: 0;
    border-radius: 0;
    padding: var(
      --vk-inset-cell-pad,
      var(--vk-metric-cell-pad, var(--vk-spacing-sm) var(--vk-spacing-md))
    );
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--vk-metric-icon-size, 2.5rem);
    height: var(--vk-metric-icon-size, 2.5rem);
    border-radius: var(--vk-radius-full);
    flex: 0 0 auto;
    color: var(--vk-color-primary);
    background: color-mix(in srgb, var(--vk-color-primary) 14%, transparent);
  }

  :host([variant="primary"]) .icon {
    color: var(--vk-color-primary);
    background: color-mix(in srgb, var(--vk-color-primary) 14%, transparent);
  }

  :host([variant="success"]) .icon {
    color: var(--vk-color-success-text, var(--vk-color-success));
    background: color-mix(in srgb, var(--vk-color-success) 14%, transparent);
  }

  :host([variant="warning"]) .icon {
    color: var(--vk-color-warning-text, var(--vk-color-warning));
    background: color-mix(in srgb, var(--vk-color-warning) 14%, transparent);
  }

  :host([variant="danger"]) .icon {
    color: var(--vk-color-danger-text, var(--vk-color-danger));
    background: color-mix(in srgb, var(--vk-color-danger) 14%, transparent);
  }

  :host([variant="info"]) .icon {
    color: var(--vk-color-info, var(--vk-color-primary));
    background: color-mix(in srgb, var(--vk-color-info, var(--vk-color-primary)) 14%, transparent);
  }

  :host([variant="muted"]) .icon {
    color: var(--vk-color-text-muted, var(--vk-color-text));
    background: color-mix(in srgb, var(--vk-color-text) 10%, transparent);
  }

  :host([variant="accent"]) .icon {
    color: var(--vk-color-accent);
    background: color-mix(in srgb, var(--vk-color-accent) 14%, transparent);
  }

  .icon[hidden] {
    display: none;
  }

  .copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
    flex: 1 1 auto;
  }

  :host([layout="compact"]) .copy,
  :host([data-vk-layout="compact"]) .copy,
  :host([layout="badge"]) .copy,
  :host([data-vk-layout="badge"]) .copy {
    flex: 0 1 auto;
  }

  :host([layout="badge"]) .copy,
  :host([data-vk-layout="badge"]) .copy {
    flex-direction: row;
    align-items: baseline;
    gap: var(--vk-spacing-sm);
  }

  .label {
    ${metricLabelStyles}
  }

  .value {
    ${metricValueStyles}
  }

  :host([layout="badge"]) .value,
  :host([data-vk-layout="badge"]) .value {
    font-size: var(--vk-metric-badge-value-size, var(--vk-metric-value-size));
  }

  :host([layout="badge"]) .label,
  :host([data-vk-layout="badge"]) .label {
    text-transform: none;
    letter-spacing: normal;
    font-weight: var(--vk-font-weight-medium);
  }
`;

/**
 * @vk-component
 * Metric cell with optional icon, label, and value.
 * @category data-display
 * @attr label string
 * @attr value string
 * @attr icon string - vk-icon name
 * @attr variant string values=primary|success|warning|danger|info|muted|accent
 * @attr layout string values=compact|detailed|badge - Auto when omitted (icon → detailed, else compact)
 * @slot icon - Custom leading icon
 * @example <vk-metric-cell label="Download" value="42 Mb/s" icon="download" variant="info"></vk-metric-cell>
 */
export class VkMetricCell extends VkBase {
  static tag = 'vk-metric-cell';
  static observedAttributes = ['label', 'value', 'icon', 'variant', 'layout'];

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this._setStringAttr('label', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this._setStringAttr('value', v); }

  get icon() { return this.getAttribute('icon') || ''; }
  set icon(v) { this._setStringAttr('icon', v); }

  get variant() { return this.getAttribute('variant') || ''; }
  set variant(v) { this._setStringAttr('variant', v); }

  get layout() { return this.getAttribute('layout') || ''; }
  set layout(v) { this._setStringAttr('layout', v); }

  constructor() {
    super();
    this._shadow.addEventListener('slotchange', () => this._toggleIcon());
  }

  _setStringAttr(name, value) {
    if (value == null || value === '') {
      this.removeAttribute(name);
    } else {
      this.setAttribute(name, String(value));
    }
  }

  _resolvedLayout() {
    const layout = this.layout;
    if (layout === 'compact' || layout === 'detailed' || layout === 'badge') {
      return layout;
    }
    if (this.icon) {
      return 'detailed';
    }
    return 'compact';
  }

  render() {
    const layout = this._resolvedLayout();
    this.dataset.vkLayout = layout;

    const icon = this.icon;
    const iconDefault = icon
      ? `<vk-icon name="${escapeHtml(icon)}" size="20"></vk-icon>`
      : '';
    const label = this.label;
    const value = this.value;

    let body = '';
    if (layout === 'badge') {
      body = `
        <div class="icon" part="icon"><slot name="icon">${iconDefault}</slot></div>
        <div class="copy">
          ${value ? `<span class="value" part="value">${escapeHtml(value)}</span>` : ''}
          ${label ? `<span class="label" part="label">${escapeHtml(label)}</span>` : ''}
        </div>
      `;
    } else if (layout === 'compact') {
      body = `
        <div class="copy">
          ${label ? `<span class="label" part="label">${escapeHtml(label)}</span>` : ''}
          ${value ? `<span class="value" part="value">${escapeHtml(value)}</span>` : ''}
        </div>
      `;
    } else {
      body = `
        <div class="icon" part="icon"><slot name="icon">${iconDefault}</slot></div>
        <div class="copy">
          ${label ? `<span class="label" part="label">${escapeHtml(label)}</span>` : ''}
          ${value ? `<span class="value" part="value">${escapeHtml(value)}</span>` : ''}
        </div>
      `;
    }

    const variant = this.variant;
    if (variant && !ICON_VARIANTS.has(variant)) {
      this.removeAttribute('variant');
    }

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${body}
    `;
    this._toggleIcon();
  }

  _toggleIcon() {
    const layout = this._resolvedLayout();
    const iconWrap = this._shadow.querySelector('.icon');
    if (!iconWrap) return;

    if (layout === 'compact') {
      iconWrap.hidden = true;
      return;
    }

    const slot = this._shadow.querySelector('slot[name="icon"]');
    const assigned = slot?.assignedNodes({ flatten: true }) || [];
    const hasIcon = Boolean(this.icon) || assigned.some(
      (node) => node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== ''),
    );
    iconWrap.hidden = !hasIcon;
  }
}

VkMetricCell.define();
