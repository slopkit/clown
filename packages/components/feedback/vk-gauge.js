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
  @property --vk-gauge-fill {
    syntax: '<percentage>';
    inherits: false;
    initial-value: 0%;
  }

  @property --vk-gauge-value {
    syntax: '<number>';
    inherits: false;
    initial-value: 0;
  }

  :host {
    display: inline-grid;
    place-items: center;
    position: relative;
    font-family: var(--vk-font-family);
    --vk-gauge-size: 72px;
    --vk-gauge-ring: 8px;
    --vk-gauge-color: var(--vk-color-primary);
    --vk-gauge-track: var(--vk-color-surface-sunken);
    --vk-gauge-fill: 0%;
    --vk-gauge-value: 0;
    --vk-gauge-duration: 0ms;
    transition:
      --vk-gauge-fill var(--vk-gauge-duration) var(--vk-ease-out, ease-out),
      --vk-gauge-value var(--vk-gauge-duration) var(--vk-ease-out, ease-out);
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
      var(--vk-gauge-color) var(--vk-gauge-fill),
      var(--vk-gauge-track) 0
    );
    box-shadow: var(--vk-shadow-inner);
  }

  @media (prefers-reduced-motion: reduce) {
    :host { transition: none; }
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

  .inner::after {
    content: round(var(--vk-gauge-value, 0), 1) '%';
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
 * @attr duration number - CSS transition duration in milliseconds (0 = instant)
 * @example <vk-gauge value="68" min="0" max="100" duration="1000" variant="primary"></vk-gauge>
 */
export class VkGauge extends VkBase {
  static tag = 'vk-gauge';
  static observedAttributes = ['value', 'min', 'max', 'label', 'variant', 'size', 'duration', 'color'];

  connectedCallback() {
    if (!this.$('.ring')) {
      this._renderStatic();
    }
    this._applyDuration();
    this._applyChrome();
    this._applyValue(false);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;

    if (!this.$('.ring')) {
      this.connectedCallback();
      return;
    }

    if (name === 'duration') {
      this._applyDuration();
      return;
    }

    if (name === 'value' || name === 'min' || name === 'max') {
      this._applyValue(true);
      return;
    }

    this._applyChrome();
    if (name === 'label') {
      this._updateLabel();
    }
  }

  _durationMs() {
    const duration = Number(this.getAttribute('duration') ?? 0);
    return Number.isFinite(duration) && duration > 0 ? duration : 0;
  }

  _bounds() {
    const min = Number(this.getAttribute('min') ?? 0);
    const max = Number(this.getAttribute('max') ?? 100);
    return { min, max };
  }

  _applyDuration() {
    this.style.setProperty('--vk-gauge-duration', `${this._durationMs()}ms`);
  }

  _applyValue(animate) {
    const { min, max } = this._bounds();
    const raw = Number(this.getAttribute('value') ?? 0);
    const clamped = clamp(raw, min, max);
    const pct = fillPercent(clamped, min, max);

    if (!animate) {
      this.style.setProperty('--vk-gauge-duration', '0ms');
    }

    this.style.setProperty('--vk-gauge-fill', `${pct}%`);
    this.style.setProperty('--vk-gauge-value', String(pct));

    const ring = this.$('.ring');
    if (ring) {
      ring.setAttribute('aria-valuenow', String(clamped));
    }

    if (!animate) {
      this._applyDuration();
    }
  }

  _applyChrome() {
    const variant = this.getAttribute('variant') || 'primary';
    const customColor = this.getAttribute('color');

    if (customColor) {
      this.style.setProperty('--vk-gauge-color', customColor);
    } else if (VARIANT_COLORS[variant]) {
      this.style.removeProperty('--vk-gauge-color');
    }

    this._updateLabel();
    this._updateMeterMeta();
  }

  _updateLabel() {
    const label = this.getAttribute('label') || '';
    const labelEl = this.$('.label');
    if (!labelEl) {
      return;
    }

    if (label) {
      labelEl.hidden = false;
      labelEl.textContent = label;
    } else {
      labelEl.hidden = true;
      labelEl.textContent = '';
    }
  }

  _updateMeterMeta() {
    const { min, max } = this._bounds();
    const label = this.getAttribute('label') || 'Gauge';
    const ring = this.$('.ring');
    if (!ring) {
      return;
    }

    ring.setAttribute('aria-valuemin', String(min));
    ring.setAttribute('aria-valuemax', String(max));
    ring.setAttribute('aria-label', label);
  }

  _renderStatic() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="ring" part="ring" role="meter">
        <div class="inner" part="value" aria-hidden="true"></div>
      </div>
      <div class="label" part="label" hidden></div>
    `;
  }

  render() {
    this.connectedCallback();
  }
}

VkGauge.define();
