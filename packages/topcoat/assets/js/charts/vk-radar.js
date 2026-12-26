import { VkEchartsElement, echartsTheme, echartsThemeTokens } from '@slopkit/core/vk-echarts.js';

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
export class VkRadar extends VkEchartsElement {
  static tag = 'vk-radar';
  static observedAttributes = ['data', 'options', 'theme', 'height'];
  static heightToken = '--vk-radar-height';
  static unavailableLabel = 'Radar';

  get data() { return this.getAttribute('data') || '{}'; }
  set data(v) { this.setAttribute('data', v); }

  get options() { return this.getAttribute('options') || ''; }
  set options(v) { this.setAttribute('options', v); }

  get theme() { return this.getAttribute('theme') || 'auto'; }
  set theme(v) { this.setAttribute('theme', v); }

  get height() { return this.getAttribute('height') || ''; }
  set height(v) { this.setAttribute('height', v); }

  _buildThemeFromTokens() {
    const { secondary, border, noGlow } = echartsThemeTokens(this);

    return echartsTheme(this, {
      radar: {
        axisName: { color: secondary, ...noGlow },
        splitLine: { lineStyle: { color: border } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: border } },
      },
    });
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
