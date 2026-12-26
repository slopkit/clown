import { VkBase } from '@slopkit/core/vk-base.js';
import { loadECharts } from '@slopkit/core/vk-echarts-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

/**
 * One ECharts element: lazy library load, mounting only while visible, resize
 * and theme-change redraws, and teardown on disconnect. ECharts components
 * (`vk-chart`, `vk-radar`) subclass it and supply their options, their theme
 * nodes, and their accessible summary; the lifecycle lives here once.
 */

/** Read one design token off an element, falling back when it is unset. */
export function cssVar(el, name, fallback) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || fallback;
}

/**
 * The active SlopKit UI design tokens a chart theme is built from: text and
 * surface colours, the series palette, and the `noGlow` label settings that
 * keep ECharts' default text halo off labels in dark mode.
 */
export function echartsThemeTokens(host) {
  const text = cssVar(host, '--vk-color-text', '#111827');
  const secondary = cssVar(host, '--vk-color-text-secondary', '#475569');
  const border = cssVar(host, '--vk-color-border', '#e2e8f0');
  const surface = cssVar(host, '--vk-color-surface', '#ffffff');
  const fontFamily = cssVar(host, '--vk-font-family', 'system-ui, sans-serif');

  // Series colors: a theme may set --vk-chart-1…6; otherwise fall back to
  // the brand and status tokens.
  const palette = [
    ['--vk-color-primary', '#5b5bd6'],
    ['--vk-color-success', '#16a34a'],
    ['--vk-color-warning', '#d97706'],
    ['--vk-color-danger', '#e5484d'],
    ['--vk-color-info', '#0a8acb'],
    ['--vk-color-primary-hover', '#5151c9'],
  ].map(([token, fallback], i) =>
    cssVar(host, `--vk-chart-${i + 1}`, cssVar(host, token, fallback)));

  // Disable ECharts' default text stroke/shadow so labels render crisp
  // (no "glow" halo) and stay readable in dark mode.
  const noGlow = {
    textBorderWidth: 0,
    textBorderColor: 'transparent',
    textShadowBlur: 0,
    textShadowColor: 'transparent',
  };

  return { text, secondary, border, surface, fontFamily, palette, noGlow };
}

/**
 * An ECharts theme built entirely from the active SlopKit UI design tokens,
 * so charts inherit the template's colors and have a transparent background.
 * `extra` carries the nodes the chart kind adds (axes, radar, …); a key in
 * `extra` replaces the base key of the same name.
 */
export function echartsTheme(host, extra = {}) {
  const { text, border, surface, fontFamily, palette, noGlow } = echartsThemeTokens(host);
  return {
    color: palette,
    backgroundColor: 'transparent',
    textStyle: { fontFamily, color: text, ...noGlow },
    legend: { textStyle: { color: text, ...noGlow } },
    tooltip: {
      backgroundColor: surface,
      borderColor: border,
      borderWidth: 1,
      textStyle: { color: text, ...noGlow },
      extraCssText: 'border-radius:8px;box-shadow:0 4px 12px rgba(15,23,42,0.12);',
    },
    ...extra,
  };
}

export class VkEchartsElement extends VkBase {
  /** CSS custom property the `height` attribute drives. */
  static heightToken = '--vk-chart-height';
  /** Noun in the "unavailable" aria label when the library fails to load. */
  static unavailableLabel = 'Chart';

  constructor() {
    super();
    this._chart = null;
    this._ro = null;
    this._themeObserver = null;
    this._loaded = false;
    this._mounted = false;
    /** @type {Promise<void>|null} */
    this._mountJob = null;
    /** @type {(() => void)|null} */
    this._unwatchVisible = null;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'height' && newVal) {
      this.style.setProperty(this.constructor.heightToken, newVal + 'px');
    }
    if (this._loaded && this._chart) {
      this._updateChart();
    } else if (this._loaded) {
      this._renderChart();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.height) {
      this.style.setProperty(this.constructor.heightToken, this.height + 'px');
    }
    this._unwatchVisible?.();
    this._unwatchVisible = watchWhenVisible(this, () => this._onVisible());
    this._onVisible();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unwatchVisible?.();
    this._unwatchVisible = null;
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._themeObserver) { this._themeObserver.disconnect(); this._themeObserver = null; }
    if (this._chart) {
      this._chart.dispose();
      this._chart = null;
    }
    this._mounted = false;
    this._mountJob = null;
  }

  _onVisible() {
    if (!this.isConnected || !hasVisibleSize(this)) return;
    if (this._mounted && this._chart) {
      requestAnimationFrame(() => {
        this._chart?.resize();
        requestAnimationFrame(() => this._chart?.resize());
      });
      return;
    }
    this._mount();
  }

  _mount() {
    if (this._mountJob) return this._mountJob;
    this._mountJob = this._doMount().finally(() => {
      this._mountJob = null;
    });
    return this._mountJob;
  }

  async _doMount() {
    await this._ensureECharts();
    if (!this.isConnected || !this._loaded) return;
    if (!hasVisibleSize(this)) return;

    this._renderChart();

    if (!this._ro) {
      this._ro = new ResizeObserver(() => {
        if (this._chart) this._chart.resize();
      });
      this._ro.observe(this);
    }

    if (!this._themeObserver) {
      this._themeObserver = new MutationObserver(() => {
        if (this._chart) this._renderChart();
      });
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-vk-theme'],
      });
    }

    this._mounted = true;
  }

  async _ensureECharts() {
    if (window.echarts) {
      this._loaded = true;
      return;
    }
    const container = this._shadow.querySelector('.container');
    if (container) {
      container.innerHTML = '<div class="loading" role="status">Loading chart\u2026</div>';
    }
    try {
      await loadECharts();
      this._loaded = true;
    } catch {
      this._loaded = false;
      this._renderError();
    }
  }

  _renderError() {
    const container = this._shadow.querySelector('.container');
    if (container) {
      container.removeAttribute('role');
      container.removeAttribute('aria-label');
      container.innerHTML = '<div class="loading" role="alert">Unable to load chart</div>';
    }
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', `${this.constructor.unavailableLabel} unavailable: the charting library failed to load`);
  }

  _renderChart() {
    if (!window.echarts) return;
    const container = this._shadow.querySelector('.container');
    if (!container) return;

    if (this._chart) this._chart.dispose();
    container.innerHTML = '';

    window.echarts.registerTheme('vk', this._buildThemeFromTokens());

    this._chart = window.echarts.init(container, 'vk', {
      renderer: 'canvas'
    });

    this._updateChart();
  }

  _updateChart() {
    if (!this._chart) return;

    const parsed = this._parseData();
    const chartOptions = this._buildOptions(parsed);
    const extraOptions = this._parseExtraOptions();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._chart.setOption({ animation: !reduceMotion, ...chartOptions, ...extraOptions }, true);
    this._applyAria(parsed);
  }

  /**
   * Expose an accessible summary of the (canvas-rendered) chart. The canvas has
   * no inherent semantics, so we label the container as an image with a text
   * description derived from the data. Values are set via setAttribute, which
   * escapes them, so labels cannot break out into markup.
   */
  _applyAria(data) {
    const container = this._shadow.querySelector('.container');
    if (!container) return;
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', this._ariaSummary(data));
  }

  _parseData() {
    try {
      return JSON.parse(this.data);
    } catch {
      return {};
    }
  }

  _parseExtraOptions() {
    if (!this.options) return {};
    try {
      return JSON.parse(this.options);
    } catch {
      return {};
    }
  }
}
