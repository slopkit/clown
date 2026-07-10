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
    --vk-gauge-duration: 0ms;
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
    transition: --vk-gauge-fill var(--vk-gauge-duration) var(--vk-ease-out, ease-out);
  }

  :host([data-animating="js"]) .ring {
    transition: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .ring { transition: none; }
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

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function prefersReducedMotion() {
  return typeof matchMedia === 'function'
    && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
 * @attr duration number - Fill animation duration in milliseconds (0 = instant)
 * @example <vk-gauge value="68" min="0" max="100" duration="1000" variant="primary"></vk-gauge>
 */
export class VkGauge extends VkBase {
  static tag = 'vk-gauge';
  static observedAttributes = ['value', 'min', 'max', 'label', 'variant', 'size', 'duration', 'color'];

  constructor() {
    super();
    this._displayPct = 0;
    this._animFrame = 0;
    this._animStart = 0;
    this._animFrom = 0;
    this._animTo = 0;
  }

  disconnectedCallback() {
    this._cancelAnimation();
    super.disconnectedCallback();
  }

  connectedCallback() {
    if (!this.$('.ring')) {
      this._renderStatic();
    }
    this._displayPct = this._targetPercent();
    this._applyChrome();
    this._updateFill(this._displayPct, false);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;

    if (!this.$('.ring')) {
      this.connectedCallback();
      return;
    }

    if (name === 'value') {
      this._animateTo(this._targetPercent());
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

  _targetPercent() {
    const { min, max } = this._bounds();
    const value = Number(this.getAttribute('value') ?? 0);
    return fillPercent(clamp(value, min, max), min, max);
  }

  _valueForPercent(pct) {
    const { min, max } = this._bounds();
    return min + ((max - min) * pct) / 100;
  }

  _cancelAnimation() {
    if (this._animFrame) {
      cancelAnimationFrame(this._animFrame);
      this._animFrame = 0;
    }
    this.removeAttribute('data-animating');
  }

  _animateTo(targetPct) {
    const duration = this._durationMs();

    if (duration <= 0 || prefersReducedMotion()) {
      this._cancelAnimation();
      this._displayPct = targetPct;
      this._updateFill(targetPct, false);
      return;
    }

    this._animFrom = this._displayPct;
    this._animTo = targetPct;
    if (Math.abs(this._animTo - this._animFrom) < 0.01) {
      return;
    }

    this._cancelAnimation();
    this.setAttribute('data-animating', 'js');
    this._animStart = performance.now();

    const step = (now) => {
      const elapsed = now - this._animStart;
      const t = Math.min(1, elapsed / duration);
      this._displayPct = this._animFrom + (this._animTo - this._animFrom) * easeOutCubic(t);
      this._updateFill(this._displayPct, true);

      if (t < 1) {
        this._animFrame = requestAnimationFrame(step);
        return;
      }

      this._displayPct = this._animTo;
      this._updateFill(this._displayPct, false);
      this._cancelAnimation();
    };

    this._animFrame = requestAnimationFrame(step);
  }

  _updateFill(pct, animating) {
    const rounded = Math.round(pct);
    this.style.setProperty('--vk-gauge-fill', `${pct}%`);
    this.style.setProperty('--vk-gauge-duration', animating ? '0ms' : `${this._durationMs()}ms`);

    const inner = this.$('.inner');
    if (inner) {
      inner.textContent = `${rounded}%`;
    }

    const ring = this.$('.ring');
    if (ring) {
      const valueNow = this._valueForPercent(pct);
      ring.setAttribute('aria-valuenow', String(Math.round(valueNow)));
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
