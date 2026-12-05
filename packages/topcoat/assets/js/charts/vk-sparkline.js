import { VkBase } from '@slopkit/core/vk-base.js';
import {
  HISTORY_SIZE,
  PEAK_FLOOR,
  SCROLL_DURATION_MS,
  TICK_MS,
  createDualSeriesHistory,
  drawDualSeriesSparkline,
  scaleSample,
} from '@slopkit/charts/sparkline-engine.js';

const VARIANT_COLORS = {
  primary: { cssVar: '--vk-color-primary', fallback: '#3daee9' },
  success: { cssVar: '--vk-color-success', fallback: '#27ae60' },
  warning: { cssVar: '--vk-color-warning', fallback: '#f39c12' },
  danger: { cssVar: '--vk-color-danger', fallback: '#e74c3c' },
  accent: { cssVar: '--vk-color-accent', fallback: '#9b59b6' },
  info: { cssVar: '--vk-color-info', fallback: '#3daee9' },
};

const DEFAULT_FILL = {
  primary: { top: 0.58, bottom: 0.08 },
  secondary: { top: 0.48, bottom: 0.06 },
};

const styles = `
  :host {
    display: block;
    width: 100%;
    height: 100%;
    min-height: var(--vk-sparkline-min-height, 3.5rem);
    box-sizing: border-box;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
`;

function seriesPeak(values, incomingValue) {
  return Math.max(...values, incomingValue, PEAK_FLOOR);
}

function seriesPeakPair(history, incoming) {
  return Math.max(
    seriesPeak(history.primary, incoming.primary),
    seriesPeak(history.secondary, incoming.secondary),
  );
}

/**
 * @vk-component
 * Dual-series scrolling canvas sparkline for live metrics.
 * @category charts
 * @attr primary-value number - Current primary series sample (scaled)
 * @attr secondary-value number - Current secondary series sample (scaled)
 * @attr scale string values=megabits|megabytes|raw - Divisor applied by seed()
 * @attr primary-variant string values=primary|success|warning|danger|accent|info
 * @attr secondary-variant string values=primary|success|warning|danger|accent|info
 * @attr running boolean - Enable scroll animation
 * @example <vk-sparkline scale="megabits" primary-variant="primary" secondary-variant="success" running></vk-sparkline>
 */
export class VkSparkline extends VkBase {
  static tag = 'vk-sparkline';
  static observedAttributes = [
    'primary-value',
    'secondary-value',
    'scale',
    'primary-variant',
    'secondary-variant',
    'running',
  ];

  constructor() {
    super();
    this._history = { primary: [], secondary: [] };
    this._incoming = { primary: 0, secondary: 0 };
    this._scrollProgress = 0;
    this._displayPeak = PEAK_FLOOR;
    this._tickId = null;
    this._resizeObserver = null;
    this._intersectionObserver = null;
    this._seeded = false;
    this._isIntersecting = true;
    this._paintPending = false;
    this._onVisibilityChange = () => this._onActivityChange();
  }

  get seeded() { return this._seeded; }

  get primaryValue() { return this._incoming.primary; }
  set primaryValue(value) {
    this._incoming.primary = Number(value) || 0;
    this._paint();
  }

  get secondaryValue() { return this._incoming.secondary; }
  set secondaryValue(value) {
    this._incoming.secondary = Number(value) || 0;
    this._paint();
  }

  get running() { return this.hasAttribute('running'); }
  set running(value) {
    if (value) {
      this.setAttribute('running', '');
    } else {
      this.removeAttribute('running');
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this._syncIncomingFromAttributes();
    this._observeResize();
    this._observeActivity();
    this._syncRunning();
  }

  disconnectedCallback() {
    this._stopAnimation();
    this._teardownActivity();
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;
    super.disconnectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'primary-value') {
      this._incoming.primary = Number(newVal) || 0;
      this._paint();
      return;
    }
    if (name === 'secondary-value') {
      this._incoming.secondary = Number(newVal) || 0;
      this._paint();
      return;
    }
    if (name === 'running') {
      this._syncRunning();
      return;
    }
    if (name === 'primary-variant' || name === 'secondary-variant' || name === 'scale') {
      this._paint();
    }
  }

  _syncIncomingFromAttributes() {
    if (this.hasAttribute('primary-value')) {
      this._incoming.primary = Number(this.getAttribute('primary-value')) || 0;
    }
    if (this.hasAttribute('secondary-value')) {
      this._incoming.secondary = Number(this.getAttribute('secondary-value')) || 0;
    }
  }

  _scaleName() {
    return this.getAttribute('scale') || 'raw';
  }

  _seriesConfig() {
    const primaryVariant = VARIANT_COLORS[this.getAttribute('primary-variant') || 'primary'] || VARIANT_COLORS.primary;
    const secondaryVariant = VARIANT_COLORS[this.getAttribute('secondary-variant') || 'success'] || VARIANT_COLORS.success;

    return [
      {
        key: 'primary',
        cssVar: primaryVariant.cssVar,
        fallback: primaryVariant.fallback,
        fillTopAlpha: DEFAULT_FILL.primary.top,
        fillBottomAlpha: DEFAULT_FILL.primary.bottom,
      },
      {
        key: 'secondary',
        cssVar: secondaryVariant.cssVar,
        fallback: secondaryVariant.fallback,
        fillTopAlpha: DEFAULT_FILL.secondary.top,
        fillBottomAlpha: DEFAULT_FILL.secondary.bottom,
      },
    ];
  }

  seed(primaryRaw, secondaryRaw) {
    const scale = this._scaleName();
    this._history = createDualSeriesHistory(primaryRaw, secondaryRaw, scale);
    this._incoming.primary = scaleSample(primaryRaw, scale);
    this._incoming.secondary = scaleSample(secondaryRaw, scale);
    this._scrollProgress = 0;
    this._displayPeak = seriesPeakPair(this._history, this._incoming);
    this._seeded = true;
    this._paint();
    this._syncRunning();
  }

  reset() {
    this._history = { primary: [], secondary: [] };
    this._incoming = { primary: 0, secondary: 0 };
    this._scrollProgress = 0;
    this._displayPeak = PEAK_FLOOR;
    this._seeded = false;
    this._paintPending = false;
    this._stopAnimation();
    this._paint();
  }

  _isActive() {
    return !document.hidden && this._isIntersecting;
  }

  _observeActivity() {
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (typeof IntersectionObserver === 'undefined') {
      this._isIntersecting = true;
      return;
    }

    this._intersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      this._isIntersecting = Boolean(entry?.isIntersecting);
      this._onActivityChange();
    }, { threshold: 0 });
    this._intersectionObserver.observe(this);
  }

  _teardownActivity() {
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this._intersectionObserver?.disconnect();
    this._intersectionObserver = null;
  }

  _onActivityChange() {
    if (this._isActive() && this._paintPending) {
      this._paintPending = false;
      this._paint();
    }
    this._syncRunning();
  }

  _paint() {
    if (!this._isActive()) {
      this._paintPending = true;
      return;
    }

    const canvas = this._shadow.querySelector('canvas');
    if (!canvas) {
      return;
    }
    this._paintPending = false;
    drawDualSeriesSparkline(
      canvas,
      this,
      this._history,
      this._incoming,
      this._scrollProgress,
      this._displayPeak,
      this._seriesConfig(),
    );
  }

  _commitScroll() {
    this._history.primary.push(this._incoming.primary);
    this._history.secondary.push(this._incoming.secondary);

    if (this._history.primary.length > HISTORY_SIZE) {
      this._history.primary.shift();
      this._history.secondary.shift();
    }
  }

  _tick() {
    if (!this._isActive()) {
      this._stopAnimation();
      this._paintPending = true;
      return;
    }

    this._scrollProgress += TICK_MS / SCROLL_DURATION_MS;

    while (this._scrollProgress >= 1) {
      this._scrollProgress -= 1;
      this._commitScroll();
    }

    const targetPeak = seriesPeakPair(this._history, this._incoming);
    this._displayPeak += (targetPeak - this._displayPeak) * 0.18;
    this._paint();
  }

  _startAnimation() {
    if (this._tickId !== null) {
      return;
    }
    this._tickId = window.setInterval(() => this._tick(), TICK_MS);
  }

  _stopAnimation() {
    if (this._tickId !== null) {
      window.clearInterval(this._tickId);
      this._tickId = null;
    }
  }

  _syncRunning() {
    if (this.running && this._seeded && this._isActive()) {
      this._startAnimation();
    } else {
      this._stopAnimation();
    }
  }

  _observeResize() {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    this._resizeObserver = new ResizeObserver(() => this._paint());
    this._resizeObserver.observe(this);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <canvas part="canvas" aria-hidden="true"></canvas>
    `;
    this._paint();
  }
}

VkSparkline.define();
