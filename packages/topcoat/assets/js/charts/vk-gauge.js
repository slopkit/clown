import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const VARIANT_COLORS = {
  primary: 'var(--vk-color-primary)',
  accent: 'var(--vk-color-accent)',
  success: 'var(--vk-color-success)',
  warning: 'var(--vk-color-warning)',
  danger: 'var(--vk-color-danger)',
};

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const styles = `
  :host {
    display: inline-grid;
    place-items: center;
    position: relative;
    font-family: var(--vk-font-family);
    --vk-gauge-size-auth: 72px;
    --vk-gauge-ring: max(4px, calc(var(--vk-gauge-size, var(--vk-gauge-size-auth)) * 0.11));
    --vk-gauge-color: var(--vk-color-primary);
    --vk-gauge-track: var(--vk-color-surface-sunken);
    --vk-gauge-duration: 0ms;
  }

  :host([size="sm"]) { --vk-gauge-size-auth: 56px; }
  :host([size="md"]) { --vk-gauge-size-auth: 72px; }
  :host([size="lg"]) { --vk-gauge-size-auth: 96px; }

  :host([fluid]) {
    container-type: size;
    width: 100%;
    height: 100%;
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: 1;
    --vk-gauge-size: min(100cqmin, 100%);
  }

  :host([variant="accent"])  { --vk-gauge-color: var(--vk-color-accent); }
  :host([variant="success"]) { --vk-gauge-color: var(--vk-color-success); }
  :host([variant="warning"]) { --vk-gauge-color: var(--vk-color-warning); }
  :host([variant="danger"])  { --vk-gauge-color: var(--vk-color-danger); }

  .ring {
    width: var(--vk-gauge-size, var(--vk-gauge-size-auth));
    height: var(--vk-gauge-size, var(--vk-gauge-size-auth));
    display: grid;
    place-items: center;
    position: relative;
  }

  .svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .track,
  .progress {
    fill: none;
    stroke-width: var(--vk-gauge-ring);
    stroke-linecap: round;
  }

  .track {
    stroke: var(--vk-gauge-track);
  }

  .progress {
    stroke: var(--vk-gauge-color);
    stroke-dasharray: ${CIRCUMFERENCE};
    stroke-dashoffset: ${CIRCUMFERENCE};
    transition: stroke-dashoffset var(--vk-gauge-duration) var(--vk-ease-out, ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    .progress { transition: none; }
  }

  .inner {
    position: absolute;
    inset: var(--vk-gauge-ring);
    border-radius: var(--vk-radius-full);
    display: grid;
    place-items: center;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    box-shadow: var(--vk-shadow-inner);
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-bold);
    font-size: calc(var(--vk-gauge-size, var(--vk-gauge-size-auth)) * var(--vk-gauge-value-scale, 0.28));
    font-variant-numeric: tabular-nums;
    color: var(--vk-gauge-value-color, var(--vk-color-text));
    pointer-events: none;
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
 * @category charts
 * @attr value number
 * @attr min number
 * @attr max number
 * @attr label string
 * @attr variant string values=primary|accent|success|warning|danger
 * @attr size string values=sm|md|lg
 * @attr fluid boolean - Fill the parent box and scale with available space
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

  _dashOffset(percent) {
    return CIRCUMFERENCE * (1 - percent / 100);
  }

  _applyValue(animate) {
    const { min, max } = this._bounds();
    const raw = Number(this.getAttribute('value') ?? 0);
    const clamped = clamp(raw, min, max);
    const pct = fillPercent(clamped, min, max);
    const rounded = Math.round(pct);
    const offset = this._dashOffset(pct);

    const progress = this.$('.progress');
    const inner = this.$('.inner');
    const ring = this.$('.ring');

    if (progress) {
      if (!animate) {
        progress.style.transition = 'none';
      }
      progress.style.strokeDashoffset = String(offset);
      if (!animate) {
        progress.getBoundingClientRect();
        progress.style.transition = '';
      }
    }

    if (inner) {
      inner.textContent = `${rounded}%`;
    }

    if (ring) {
      ring.setAttribute('aria-valuenow', String(clamped));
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
        <svg class="svg" part="svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="track" cx="50" cy="50" r="${RADIUS}"></circle>
          <circle class="progress" cx="50" cy="50" r="${RADIUS}"></circle>
        </svg>
        <div class="inner" part="value">0%</div>
      </div>
      <div class="label" part="label" hidden></div>
    `;
  }

  render() {
    this.connectedCallback();
  }
}

VkGauge.define();
