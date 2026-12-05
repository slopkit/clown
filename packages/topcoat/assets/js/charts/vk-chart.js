import { VkBase } from '@slopkit/core/vk-base.js';
import { loadECharts } from '@slopkit/core/vk-echarts-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    min-height: var(--vk-chart-height, 300px);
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
 * Bar, line, area, and pie charts powered by ECharts.
 * @category charts
 * @attr type string values=bar|line|area|pie
 * @attr data string - JSON chart data
 * @attr height number default=300
 * @attr theme string - ECharts theme override
 * @attr options string
 * @slot default - Main content
 * @example <vk-chart type="bar" height="260" data='{"labels":["A","B"],"datasets":[{"label":"Sales","values":[10,20]}]}'> </vk-chart>
 */
export class VkChart extends VkBase {
  static tag = 'vk-chart';
  static observedAttributes = ['type', 'data', 'options', 'theme', 'height'];

  get type() { return this.getAttribute('type') || 'bar'; }
  set type(v) { this.setAttribute('type', v); }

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
      this.style.setProperty('--vk-chart-height', newVal + 'px');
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
      this.style.setProperty('--vk-chart-height', this.height + 'px');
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
    this.setAttribute('aria-label', 'Chart unavailable: the charting library failed to load');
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

  /**
   * Build an ECharts theme entirely from the active SlopKit UI design tokens,
   * so charts inherit the template's colors and have a transparent background.
   */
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

    // Disable ECharts' default text stroke/shadow so labels render crisp
    // (no "glow" halo) and stay readable in dark mode.
    const noGlow = {
      textBorderWidth: 0,
      textBorderColor: 'transparent',
      textShadowBlur: 0,
      textShadowColor: 'transparent',
    };

    const axisCommon = {
      axisLine: { lineStyle: { color: border } },
      axisTick: { lineStyle: { color: border } },
      axisLabel: { color: secondary, ...noGlow },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    };

    return {
      color: palette,
      backgroundColor: 'transparent',
      textStyle: { fontFamily, color: text, ...noGlow },
      title: { textStyle: { color: text, ...noGlow } },
      legend: { textStyle: { color: text, ...noGlow } },
      tooltip: {
        backgroundColor: surface,
        borderColor: border,
        borderWidth: 1,
        textStyle: { color: text, ...noGlow },
        extraCssText: 'border-radius:8px;box-shadow:0 4px 12px rgba(15,23,42,0.12);',
      },
      categoryAxis: { ...axisCommon, splitLine: { show: false } },
      valueAxis: axisCommon,
      line: { lineStyle: { width: 2 }, symbolSize: 7 },
      pie: { label: { color: text, ...noGlow } },
    };
  }

  _updateChart() {
    if (!this._chart) return;

    const parsedData = this._parseData();
    const chartOptions = this._buildOptions(parsedData);
    const extraOptions = this._parseExtraOptions();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._chart.setOption({ animation: !reduceMotion, ...chartOptions, ...extraOptions }, true);
    this._applyAria(parsedData);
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

  _ariaSummary(data) {
    const labels = Array.isArray(data.labels) ? data.labels : [];
    const datasets = Array.isArray(data.datasets) ? data.datasets : [];
    const seriesNames = datasets
      .map(d => d && (d.label || d.name))
      .filter(Boolean);

    let summary = `${this.type} chart`;
    if (seriesNames.length) {
      summary += ` showing ${seriesNames.join(', ')}`;
    }
    if (labels.length) {
      const shown = labels.slice(0, 12).join(', ');
      summary += ` across ${labels.length} categories: ${shown}`;
      if (labels.length > 12) summary += ', and more';
    }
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

  _buildOptions(data) {
    const type = this.type;
    const labels = data.labels || [];
    const datasets = data.datasets || [];

    if (type === 'pie') {
      return {
        tooltip: { trigger: 'item' },
        legend: { bottom: 0 },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          data: labels.map((name, i) => ({
            name,
            value: datasets[0]?.values?.[i] || datasets[0]?.data?.[i] || 0
          })),
          emphasis: {
            itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' }
          }
        }]
      };
    }

    const series = datasets.map(ds => ({
      name: ds.label || ds.name || '',
      type: type === 'area' ? 'line' : type,
      areaStyle: type === 'area' ? { opacity: 0.22 } : undefined,
      stack: ds.stack || undefined,
      data: ds.values || ds.data || [],
      smooth: ds.smooth ?? (type === 'area'),
      showSymbol: ds.showSymbol ?? false,
      emphasis: { disabled: true },
      itemStyle: ds.color ? { color: ds.color } : undefined,
    }));

    return {
      tooltip: { show: false },
      axisPointer: { show: false },
      legend: { show: false },
      grid: { left: 0, right: 0, top: 0, bottom: 0, containLabel: false },
      xAxis: { type: 'category', data: labels, boundaryGap: false, show: false },
      yAxis: { type: 'value', show: false },
      series
    };
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="container" part="container"><div class="loading" role="status">Loading chart\u2026</div></div>
    `;
  }
}

VkChart.define();
