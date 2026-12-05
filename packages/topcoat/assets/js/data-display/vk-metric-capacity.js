import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import {
  insetCellHostStyles,
  metricCopyRowStyles,
  metricLabelStyles,
  metricValueStyles,
} from '@slopkit/layout/vk-divider-layout.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    gap: var(--vk-metric-capacity-gap, var(--vk-spacing-xs));
    ${insetCellHostStyles}
  }

  :host-context(vk-divider-stack),
  :host-context(vk-metric-stack) {
    background: transparent;
  }

  .track {
    width: 100%;
    height: var(--vk-metric-capacity-track-height, 0.35rem);
    border-radius: var(--vk-radius-full);
    background: color-mix(in srgb, var(--vk-color-text) 8%, transparent);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    width: var(--vk-metric-capacity-percent, 0%);
    border-radius: inherit;
    background: var(--vk-metric-capacity-fill, var(--vk-color-warning));
    transition: width 0.8s var(--vk-ease-out, ease-out);
  }

  :host([variant="primary"]) {
    --vk-metric-capacity-fill: linear-gradient(
      90deg,
      color-mix(in srgb, var(--vk-color-primary) 80%, white),
      var(--vk-color-primary)
    );
  }

  :host([variant="success"]) {
    --vk-metric-capacity-fill: linear-gradient(
      90deg,
      color-mix(in srgb, var(--vk-color-success) 80%, white),
      var(--vk-color-success)
    );
  }

  :host([variant="warning"]) {
    --vk-metric-capacity-fill: linear-gradient(
      90deg,
      color-mix(in srgb, var(--vk-color-warning) 80%, white),
      var(--vk-color-warning)
    );
  }

  .copy {
    ${metricCopyRowStyles}
  }

  .label {
    ${metricLabelStyles}
  }

  .value {
    ${metricValueStyles}
  }
`;

/**
 * @vk-component
 * Storage-style capacity row with progress track, label, and value.
 * @category data-display
 * @attr label string
 * @attr value string
 * @attr percent number - Fill width 0–100
 * @attr variant string values=primary|success|warning
 * @example <vk-metric-capacity label="Storage" value="420 GiB / 1 TiB" percent="42" variant="warning"></vk-metric-capacity>
 */
export class VkMetricCapacity extends VkBase {
  static tag = 'vk-metric-capacity';
  static observedAttributes = ['label', 'value', 'percent', 'variant'];

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this._setStringAttr('label', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this._setStringAttr('value', v); }

  get percent() { return this.getAttribute('percent') || '0'; }
  set percent(v) { this._setStringAttr('percent', v); }

  _setStringAttr(name, value) {
    if (value == null || value === '') {
      this.removeAttribute(name);
    } else {
      this.setAttribute(name, String(value));
    }
  }

  _clampPercent() {
    const raw = Number(this.percent);
    if (!Number.isFinite(raw)) {
      return 0;
    }
    return Math.max(0, Math.min(100, raw));
  }

  render() {
    const label = this.label;
    const value = this.value;
    const percent = this._clampPercent();

    this.style.setProperty('--vk-metric-capacity-percent', `${percent}%`);

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="track" part="track" aria-hidden="true">
        <div class="fill" part="fill"></div>
      </div>
      <div class="copy">
        ${label ? `<span class="label" part="label">${escapeHtml(label)}</span>` : ''}
        ${value ? `<span class="value" part="value">${escapeHtml(value)}</span>` : ''}
      </div>
    `;
  }
}

VkMetricCapacity.define();
