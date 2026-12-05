import { VkBase } from '@slopkit/core/vk-base.js';
import { loadECharts } from '@slopkit/core/vk-echarts-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

const MAPS_CDN = 'https://echarts-maps.github.io/echarts-countries-js/echarts-countries-js';

/** @type {Map<string, string>} script URL → registered map name */
const loadedMaps = new Map();

/** @type {Map<string, Promise<string>>} */
const loadingMaps = new Map();

/**
 * Load an echarts-maps country bundle and return its registered map name.
 * @param {string} regionFile e.g. France, United_Kingdom
 */
async function loadCountryMap(regionFile) {
  const file = regionFile.trim();
  if (!file) throw new Error('region is required');

  const url = `${MAPS_CDN}/${file}.js`;
  if (loadedMaps.has(url)) return loadedMaps.get(url);
  if (loadingMaps.has(url)) return loadingMaps.get(url);

  const promise = (async () => {
    await loadECharts();

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Map not found: ${file}`);
    const source = await res.text();
    const mapName = source.match(/registerMap\s*\(\s*['"]([^'"]+)['"]/)?.[1];
    if (!mapName) throw new Error(`Invalid map bundle: ${file}`);

    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load map: ${file}`));
      document.head.append(script);
    });

    loadedMaps.set(url, mapName);
    return mapName;
  })();

  loadingMaps.set(url, promise);
  try {
    return await promise;
  } finally {
    loadingMaps.delete(url);
  }
}

const styles = `
  :host {
    display: block;
    width: 100%;
    min-height: var(--vk-chart-map-height, 300px);
    font-family: var(--vk-font-family);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
    border: 1px solid var(--vk-color-border);
    box-shadow: var(--vk-shadow-xs);
  }

  .container {
    width: 100%;
    height: 100%;
    min-height: inherit;
    background: transparent;
  }

  .loading,
  .error {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: inherit;
    padding: var(--vk-spacing-md);
    text-align: center;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }

  .error { color: var(--vk-color-danger); }
`;

/**
 * @vk-component
 * Country/region choropleth map with optional markers, powered by ECharts and echarts-maps.
 * @category charts
 * @attr region string default=France - Country bundle name from echarts-maps/echarts-countries-js (e.g. France, United_Kingdom)
 * @attr height number default=300
 * @attr data string - JSON array of {name, value} for region coloring
 * @attr markers string - JSON array of {lng, lat, label?, value?} scatter points
 * @attr roam boolean default=true - Enable pan and zoom
 * @event vk-chart-map-click - Fired with { name, value, seriesType } when a region is clicked
 * @example <vk-chart-map region="France" height="280" markers='[{"lng":2.3522,"lat":48.8566,"label":"Paris"}]'></vk-chart-map>
 */
export class VkChartMap extends VkBase {
  static tag = 'vk-chart-map';
  static observedAttributes = ['region', 'height', 'data', 'markers', 'roam'];

  /** @type {import('echarts').ECharts|null} */
  _chart = null;

  /** @type {ResizeObserver|null} */
  _ro = null;

  /** @type {boolean} */
  _ready = false;

  /** @type {string|null} */
  _mapName = null;

  /** @type {Promise<void>|null} */
  _initJob = null;

  /** @type {(() => void)|null} */
  _unwatchVisible = null;

  get region() { return this.getAttribute('region') || 'France'; }
  set region(v) { this.setAttribute('region', v); }

  get height() { return this.getAttribute('height') || '300'; }
  set height(v) { this.setAttribute('height', v); }

  get data() { return this.getAttribute('data') || '[]'; }
  set data(v) { this.setAttribute('data', v); }

  get markers() { return this.getAttribute('markers') || '[]'; }
  set markers(v) { this.setAttribute('markers', v); }

  get roam() { return !this.hasAttribute('roam') || this.getAttribute('roam') !== 'false'; }
  set roam(v) { this.toggleAttribute('roam', v !== false); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'height' && newVal) {
      this.style.setProperty('--vk-chart-map-height', `${newVal}px`);
    }
    if (name === 'region') {
      this._mapName = null;
      if (this.isConnected) this._init();
      return;
    }
    if (this._ready && this._chart) {
      this._updateChart();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.height) {
      this.style.setProperty('--vk-chart-map-height', `${this.height}px`);
    }
    this._unwatchVisible?.();
    this._unwatchVisible = watchWhenVisible(this, () => this._onVisible());
    this._onVisible();
  }

  disconnectedCallback() {
    this._unwatchVisible?.();
    this._unwatchVisible = null;
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    if (this._chart) {
      this._chart.dispose();
      this._chart = null;
    }
    this._ready = false;
    this._mapName = null;
    this._initJob = null;
  }

  _onVisible() {
    if (!this.isConnected || !hasVisibleSize(this)) return;
    if (this._ready) {
      requestAnimationFrame(() => {
        this._chart?.resize();
        requestAnimationFrame(() => this._chart?.resize());
      });
      return;
    }
    this._init();
  }

  _init() {
    if (this._ready || this._initJob) return this._initJob;
    this._initJob = this._doInit().finally(() => {
      this._initJob = null;
    });
    return this._initJob;
  }

  async _doInit() {
    const container = this.$('.container');
    if (!container) return;

    container.innerHTML = '<div class="loading" role="status">Loading map\u2026</div>';

    try {
      const mapName = await loadCountryMap(this.region);
      if (!this.isConnected || !hasVisibleSize(this)) return;

      this._mapName = mapName;
      this._ready = true;
      container.innerHTML = '';

      window.echarts.registerTheme('vk', this._buildThemeFromTokens());
      this._chart = window.echarts.init(container, 'vk', { renderer: 'canvas' });

      this._updateChart();

      this._chart.on('click', (params) => {
        if (params?.componentType === 'series') {
          this.emit('vk-chart-map-click', {
            name: params.name,
            value: params.value,
            seriesType: params.seriesType,
          });
        }
      });

      this._ro = new ResizeObserver(() => {
        this._chart?.resize();
      });
      this._ro.observe(this);
    } catch {
      this._showError();
    }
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
      title: { textStyle: { color: text, ...noGlow } },
      legend: { textStyle: { color: text, ...noGlow } },
      tooltip: {
        backgroundColor: surface,
        borderColor: border,
        borderWidth: 1,
        textStyle: { color: text, ...noGlow },
      },
      visualMap: {
        textStyle: { color: secondary, ...noGlow },
        inRange: { color: [palette[4], palette[0]] },
      },
      geo: {
        label: { color: secondary, ...noGlow },
        itemStyle: {
          areaColor: this._cssVar('--vk-color-surface-sunken', '#f1f5f9'),
          borderColor: border,
        },
        emphasis: {
          label: { color: text, ...noGlow },
          itemStyle: { areaColor: this._cssVar('--vk-color-primary-light', palette[0]) },
        },
      },
    };
  }

  _parseJson(attr, fallback) {
    try {
      const parsed = JSON.parse(attr);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  _updateChart() {
    if (!this._chart || !this._mapName) return;

    const mapData = this._parseJson(this.data, []);
    const markers = this._parseJson(this.markers, []);
    const scatter = markers
      .filter((m) => Number.isFinite(Number(m.lng)) && Number.isFinite(Number(m.lat)))
      .map((m) => ({
        name: m.label || '',
        value: [Number(m.lng), Number(m.lat), m.value ?? 1],
      }));

    const hasValues = mapData.some((d) => d?.value != null);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** @type {import('echarts').EChartsOption} */
    const option = {
      animation: !reduceMotion,
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item' },
      geo: {
        map: this._mapName,
        roam: this.roam,
        emphasis: { focus: 'self' },
      },
      series: [
        {
          type: 'map',
          map: this._mapName,
          geoIndex: 0,
          data: mapData,
          emphasis: { focus: 'self' },
        },
        ...(scatter.length ? [{
          type: 'scatter',
          coordinateSystem: 'geo',
          data: scatter,
          symbolSize: 10,
          itemStyle: {
            color: this._cssVar('--vk-color-primary', '#5b5bd6'),
            borderColor: this._cssVar('--vk-color-surface', '#fff'),
            borderWidth: 2,
          },
          emphasis: { scale: 1.2 },
        }] : []),
      ],
    };

    if (hasValues) {
      option.visualMap = {
        min: 0,
        max: Math.max(...mapData.map((d) => Number(d.value) || 0), 1),
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 8,
      };
    }

    this._chart.setOption(option, true);
    this._applyAria(mapData.length, scatter.length);
  }

  _showError() {
    const container = this.$('.container');
    if (container) {
      container.innerHTML = '<div class="error" role="alert">Unable to load map</div>';
    }
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', 'Map unavailable');
  }

  _applyAria(dataCount, markerCount) {
    const parts = [`Map of ${this.region}`];
    if (dataCount) parts.push(`${dataCount} region${dataCount === 1 ? '' : 's'} with data`);
    if (markerCount) parts.push(`${markerCount} marker${markerCount === 1 ? '' : 's'}`);
    this.setAttribute('role', 'application');
    this.setAttribute('aria-label', parts.join(', '));
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="container" part="container">
        <div class="loading" role="status">Loading map\u2026</div>
      </div>
    `;
  }
}

VkChartMap.define();
