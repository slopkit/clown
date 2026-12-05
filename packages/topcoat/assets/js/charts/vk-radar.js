import { VkBase } from '@slopkit/core/vk-base.js';
import { loadECharts } from '@slopkit/core/vk-echarts-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    min-height: var(--vk-radar-height, 320px);
    font-family: var(--vk-font-family);
  }

  .container {
    width: 100%;
    height: 100%;
    min-height: inherit;
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: inherit;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }
`;

/**
 * @vk-component
 * Radar chart for comparing one or more series across shared axes.
 * @category charts
 * @attr data string - JSON `{ "axes": [...], "series": [{ "label", "values" }] }`; an axis may be a string or `{ "name", "max" }`
 * @attr options string - Additional ECharts option overrides (JSON)
 * @attr theme string - ECharts theme override
 * @attr height number default=320
 * @slot default - Main content
 * @example <vk-radar height="320" data='{"axes":["Safety","Coverage"],"series":[{"label":"protector","values":[90,72]}]}'></vk-radar>
 */
export class VkRadar extends VkBase {
  static tag = 'vk-radar';
  static observedAttributes = ['data', 'options', 'theme', 'height'];

  get data() { return this.getAttribute('data') || '{}'; }
  set data(v) { this.setAttribute('data', v); }

  get options() { return this.getAttribute('options') || ''; }
  set options(v) { this.setAttribute('options', v); }

  get theme() { return this.getAttribute('theme') || 'auto'; }
  set theme(v) { this.setAttribute('theme', v); }

  get height() { return this.getAttribute('height') || ''; }
  set height(v) { this.setAttribute('height', v); }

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
      this.style.setProperty('--vk-radar-height', newVal + 'px');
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
      this.style.setProperty('--vk-radar-height', this.height + 'px');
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
    this.setAttribute('aria-label', 'Radar unavailable: the charting library failed to load');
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

  _cssVar(name, fallback) {
    const v = getComputedStyle(this).getPropertyValue(name).trim();
    return v || fallback;
  }

  _buildThemeFromTokens() {
    const text = this._cssVar('--vk-color-text', '#111827');
    const secondary = this._cssVar('--vk-color-text-secondary', '#475569');
    const border = this._cssVar('--vk-color-border', '#e2e8f0');
    const surface = this._cssVar('--vk-color-surface', '#ffffff');
    const fontFamily = this._cssVar('--vk-font-family', 'system-ui, sans-serif');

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
      this._cssVar(`--vk-chart-${i + 1}`, this._cssVar(token, fallback)));

    const noGlow = {
      textBorderWidth: 0,
      textBorderColor: 'transparent',
      textShadowBlur: 0,
      textShadowColor: 'transparent',
    };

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
      radar: {
        axisName: { color: secondary, ...noGlow },
        splitLine: { lineStyle: { color: border } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: border } },
      },
    };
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

  _applyAria(data) {
    const container = this._shadow.querySelector('.container');
    if (!container) return;
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', this._ariaSummary(data));
  }

  _ariaSummary(data) {
    const axes = this._axes(data);
    const series = Array.isArray(data.series) ? data.series : [];
    const names = series.map((s) => s && (s.label || s.name)).filter(Boolean);
    let summary = 'radar chart';
    if (names.length) summary += ` comparing ${names.join(', ')}`;
    if (axes.length) summary += ` across ${axes.length} axes: ${axes.map((a) => a.name).join(', ')}`;
    return summary;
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

  _axes(data) {
    const raw = Array.isArray(data.axes) ? data.axes : [];
    return raw.map((axis) => {
      if (typeof axis === 'string') return { name: axis };
      const name = axis && (axis.name || axis.label);
      return { name: name == null ? '' : String(name), max: axis ? axis.max : undefined };
    });
  }

  _series(data) {
    const raw = Array.isArray(data.series) ? data.series : [];
    return raw.map((s) => ({
      name: s && (s.label || s.name) ? String(s.label || s.name) : '',
      value: Array.isArray(s && s.values) ? s.values.map(Number) : [],
    }));
  }

  _buildOptions(data) {
    const axes = this._axes(data);
    const series = this._series(data);
    const indicators = axes.map((axis, index) => {
      if (typeof axis.max === 'number') {
        return { name: axis.name, max: axis.max };
      }
      const values = series
        .map((s) => s.value[index])
        .filter((v) => typeof v === 'number' && Number.isFinite(v));
      const max = values.length ? Math.max(...values) : 0;
      return { name: axis.name, max: max > 0 ? max : 1 };
    });

    return {
      tooltip: { show: false },
      legend: { show: false },
      radar: { indicator: indicators },
      series: [{
        type: 'radar',
        symbolSize: 6,
        emphasis: { disabled: true },
        data: series,
      }],
    };
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="container" part="container"><div class="loading" role="status">Loading chart\u2026</div></div>
    `;
  }
}

VkRadar.define();
