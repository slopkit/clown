import { VkEchartsElement, echartsTheme, echartsThemeTokens } from '@slopkit/core/vk-echarts.js';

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
 * Bar, line, area, and pie charts powered by ECharts. The property `overrides` takes ECharts options that may hold functions, such as formatters; each of its top-level keys replaces the one of `options`.
 * @category charts
 * @attr type string values=bar|line|area|pie
 * @attr data string - JSON chart data
 * @attr height number default=300
 * @attr theme string - ECharts theme override
 * @attr options string
 * @slot default - Main content
 * @example <vk-chart type="bar" height="260" data='{"labels":["A","B"],"datasets":[{"label":"Sales","values":[10,20]}]}'> </vk-chart>
 */
export class VkChart extends VkEchartsElement {
  static tag = 'vk-chart';
  static observedAttributes = ['type', 'data', 'options', 'theme', 'height'];
  static heightToken = '--vk-chart-height';
  static unavailableLabel = 'Chart';

  constructor() {
    super();
    // A page may set it before this file has loaded.
    const early = this.overrides;
    delete this.overrides;
    this._overrides = early;
  }

  /** ECharts options over those of the attribute, which is JSON and cannot hold functions. */
  get overrides() { return this._overrides; }
  set overrides(v) {
    this._overrides = v;
    this._updateChart();
  }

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

  _parseExtraOptions() {
    return { ...super._parseExtraOptions(), ...this._overrides };
  }

  /** The font of the axis labels: that of the options, else that of the theme. */
  _labelFont() {
    return String(this._parseExtraOptions().textStyle?.fontFamily ?? echartsThemeTokens(this).fontFamily);
  }

  _updateChart() {
    // The font is part of the theme, which ECharts reads only when a chart starts.
    if (this._chart && this._font !== this._labelFont()) this._renderChart();
    else super._updateChart();
  }

  _buildThemeFromTokens() {
    const { text, secondary, border, noGlow } = echartsThemeTokens(this);
    this._font = this._labelFont();

    const axisCommon = {
      axisLine: { lineStyle: { color: border } },
      axisTick: { lineStyle: { color: border } },
      // ECharts keeps room for labels in this font; it does not look at textStyle for that.
      axisLabel: { color: secondary, fontFamily: this._font, ...noGlow },
      splitLine: { lineStyle: { color: border, type: 'dashed' } },
    };

    return echartsTheme(this, {
      title: { textStyle: { color: text, ...noGlow } },
      categoryAxis: { ...axisCommon, splitLine: { show: false } },
      timeAxis: { ...axisCommon, splitLine: { show: false } },
      valueAxis: axisCommon,
      line: { lineStyle: { width: 2 }, symbolSize: 7 },
      pie: { label: { color: text, ...noGlow } },
    });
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
