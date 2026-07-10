import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const VARIANT_COLORS = {
  primary: 'var(--vk-color-primary)',
  accent: 'var(--vk-color-accent)',
  success: 'var(--vk-color-success)',
  warning: 'var(--vk-color-warning)',
  danger: 'var(--vk-color-danger)',
};

const styles = `
  :host {
    display: inline-grid;
    place-items: center;
    position: relative;
    font-family: var(--vk-font-family);
    --vk-gauge-size: 72px;
    --vk-gauge-ring: 8px;
    --vk-gauge-color: var(--vk-color-primary);
    --vk-gauge-track: var(--vk-color-surface-sunken);
  }

  :host([size="sm"]) { --vk-gauge-size: 56px; --vk-gauge-ring: 6px; }
  :host([size="md"]) { --vk-gauge-size: 72px; --vk-gauge-ring: 8px; }
  :host([size="lg"]) { --vk-gauge-size: 96px; --vk-gauge-ring: 10px; }

  :host([variant="accent"])  { --vk-gauge-color: var(--vk-color-accent); }
  :host([variant="success"]) { --vk-gauge-color: var(--vk-color-success); }
  :host([variant="warning"]) { --vk-gauge-color: var(--vk-color-warning); }
  :host([variant="danger"])  { --vk-gauge-color: var(--vk-color-danger); }

  .ring {
    width: var(--vk-gauge-size);
    height: var(--vk-gauge-size);
    border-radius: var(--vk-radius-full);
    display: grid;
    place-items: center;
    background: conic-gradient(
      var(--vk-gauge-color) var(--vk-gauge-fill, 0%),
      var(--vk-gauge-track) 0
    );
    box-shadow: var(--vk-shadow-inner);
  }

  .inner {
    width: calc(var(--vk-gauge-size) - var(--vk-gauge-ring) * 2);
    height: calc(var(--vk-gauge-size) - var(--vk-gauge-ring) * 2);
    border-radius: var(--vk-radius-full);
    display: grid;
    place-items: center;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-bold);
    font-size: calc(var(--vk-gauge-size) * 0.22);
    font-variant-numeric: tabular-nums;
    color: var(--vk-color-text);
  }

  .label {
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-secondary);
    text-align: center;
  }
`;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function fillPercent(value, min, max) {
  const span = max - min;
  if (span <= 0) return 0;
  return clamp(((value - min) / span) * 100, 0, 100);
}

/**
 * @vk-component
 * Circular radial gauge for percentages and quotas.
 * @category feedback
 * @attr value number
 * @attr min number
 * @attr max number
 * @attr label string
 * @attr variant string values=primary|accent|success|warning|danger
 * @attr size string values=sm|md|lg
 * @example <vk-gauge value="68" min="0" max="100" variant="primary"></vk-gauge>
 */
export class VkGauge extends VkBase {
  static tag = 'vk-gauge';
  static observedAttributes = ['value', 'min', 'max', 'label', 'variant', 'size'];

  render() {
    const min = Number(this.getAttribute('min') ?? 0);
    const max = Number(this.getAttribute('max') ?? 100);
    const value = Number(this.getAttribute('value') ?? 0);
    const clamped = clamp(value, min, max);
    const pct = Math.round(fillPercent(clamped, min, max));
    const label = this.getAttribute('label') || '';
    const variant = this.getAttribute('variant') || 'primary';
    const customColor = this.getAttribute('color');

    if (customColor) {
      this.style.setProperty('--vk-gauge-color', customColor);
    } else if (VARIANT_COLORS[variant]) {
      this.style.removeProperty('--vk-gauge-color');
    }

    this.style.setProperty('--vk-gauge-fill', `${pct}%`);

    const labelHtml = label
      ? `<div class="label" part="label">${escapeHtml(label)}</div>`
      : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div
        class="ring"
        part="ring"
        role="meter"
        aria-valuenow="${clamped}"
        aria-valuemin="${min}"
        aria-valuemax="${max}"
        aria-label="${escapeHtml(label || 'Gauge')}"
      >
        <div class="inner" part="value">${pct}%</div>
      </div>
      ${labelHtml}
    `;
  }
}

VkGauge.define();
