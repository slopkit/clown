import { VkBase } from '@slopkit/core/vk-base.js';
import { loadLeaflet } from '@slopkit/core/vk-leaflet-loader.js';
import { watchWhenVisible, hasVisibleSize } from '@slopkit/core/vk-visible-resize.js';

/** @type {Record<string, { url: string, attribution: string, maxZoom: number, subdomains?: string }>} */
const TILE_STYLES = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 20,
    subdomains: 'abcd',
  },
  voyager: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 20,
    subdomains: 'abcd',
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
    maxZoom: 17,
  },
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-height: var(--vk-map-height, 300px);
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
    background: var(--vk-color-surface-sunken);
  }

  .map-root,
  .leaflet-container {
    width: 100%;
    height: 100%;
    min-height: inherit;
    font-family: var(--vk-font-family);
    background: var(--vk-color-surface-sunken);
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
 * Interactive tile map with pan and zoom, powered by Leaflet.
 * @category media
 * @attr lat number default=48.8566
 * @attr lng number default=2.3522
 * @attr zoom number default=12
 * @attr tiles string values=osm|dark|voyager|topo default=osm - Basemap tile style
 * @attr height number default=300
 * @attr markers string - JSON array of {lat, lng, label?}
 * @event vk-map-click - Fired with { lat, lng } when the map is clicked
 * @example <vk-map lat="48.8566" lng="2.3522" zoom="12" height="280" tiles="dark" markers='[{"lat":48.8566,"lng":2.3522,"label":"Paris"}]'></vk-map>
 */
export class VkMap extends VkBase {
  static tag = 'vk-map';
  static observedAttributes = ['lat', 'lng', 'zoom', 'height', 'markers', 'tiles'];

  /** @type {import('leaflet').Map|null} */
  _map = null;

  /** @type {import('leaflet').TileLayer|null} */
  _tileLayer = null;

  /** @type {import('leaflet').LayerGroup|null} */
  _markerLayer = null;

  /** @type {ResizeObserver|null} */
  _ro = null;

  /** @type {boolean} */
  _ready = false;

  /** @type {Promise<void>|null} */
  _initJob = null;

  /** @type {(() => void)|null} */
  _unwatchVisible = null;

  get lat() { return Number(this.getAttribute('lat') || '48.8566'); }
  set lat(v) { this.setAttribute('lat', String(v)); }

  get lng() { return Number(this.getAttribute('lng') || '2.3522'); }
  set lng(v) { this.setAttribute('lng', String(v)); }

  get zoom() { return Number(this.getAttribute('zoom') || '12'); }
  set zoom(v) { this.setAttribute('zoom', String(v)); }

  get height() { return this.getAttribute('height') || '300'; }
  set height(v) { this.setAttribute('height', v); }

  get markers() { return this.getAttribute('markers') || '[]'; }
  set markers(v) { this.setAttribute('markers', v); }

  get tiles() { return this.getAttribute('tiles') || 'osm'; }
  set tiles(v) { this.setAttribute('tiles', v); }

  _tileConfig() {
    return TILE_STYLES[this.tiles] || TILE_STYLES.osm;
  }

  _applyTileLayer(L) {
    if (!this._map) return;

    if (this._tileLayer) {
      this._map.removeLayer(this._tileLayer);
      this._tileLayer = null;
    }

    const cfg = this._tileConfig();
    this._tileLayer = L.tileLayer(cfg.url, {
      maxZoom: cfg.maxZoom,
      attribution: cfg.attribution,
      ...(cfg.subdomains ? { subdomains: cfg.subdomains } : {}),
    }).addTo(this._map);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'height' && newVal) {
      this.style.setProperty('--vk-map-height', `${newVal}px`);
    }
    if (!this._ready || !this._map) return;

    if (name === 'lat' || name === 'lng' || name === 'zoom') {
      this._map.setView([this.lat, this.lng], this.zoom, { animate: false });
      return;
    }
    if (name === 'tiles' && window.L) {
      this._applyTileLayer(window.L);
      this._applyAria();
      return;
    }
    if (name === 'markers') {
      this._syncMarkers();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.height) {
      this.style.setProperty('--vk-map-height', `${this.height}px`);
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
    if (this._map) {
      this._map.remove();
      this._map = null;
    }
    this._tileLayer = null;
    this._markerLayer = null;
    this._ready = false;
    this._initJob = null;
  }

  _onVisible() {
    if (!this.isConnected || !hasVisibleSize(this)) return;
    if (this._ready) {
      requestAnimationFrame(() => {
        this._map?.invalidateSize();
        requestAnimationFrame(() => this._map?.invalidateSize());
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
    const mount = this.$('.container');
    if (!mount) return;

    mount.innerHTML = '<div class="loading" role="status">Loading map\u2026</div>';

    try {
      const L = await loadLeaflet(this._shadow);
      if (!this.isConnected || !hasVisibleSize(this)) return;

      mount.innerHTML = '';
      const mapEl = document.createElement('div');
      mapEl.className = 'map-root';
      mapEl.style.width = '100%';
      mapEl.style.height = '100%';
      mapEl.style.minHeight = 'inherit';
      mount.appendChild(mapEl);

      this._map = L.map(mapEl, {
        center: [this.lat, this.lng],
        zoom: this.zoom,
        zoomControl: true,
        attributionControl: true,
      });

      this._applyTileLayer(L);

      this._map.on('click', (e) => {
        this.emit('vk-map-click', { lat: e.latlng.lat, lng: e.latlng.lng });
      });

      this._syncMarkers();
      this._ready = true;

      this._ro = new ResizeObserver(() => {
        this._map?.invalidateSize();
      });
      this._ro.observe(this);

      requestAnimationFrame(() => this._map?.invalidateSize());
      this._applyAria();
    } catch {
      this._showError();
    }
  }

  _parseMarkers() {
    try {
      const parsed = JSON.parse(this.markers);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _syncMarkers() {
    if (!this._map || !window.L) return;

    const L = window.L;
    if (this._markerLayer) {
      this._markerLayer.clearLayers();
    } else {
      this._markerLayer = L.layerGroup().addTo(this._map);
    }

    const primary = getComputedStyle(this).getPropertyValue('--vk-color-primary').trim() || '#5b5bd6';

    for (const m of this._parseMarkers()) {
      const lat = Number(m.lat);
      const lng = Number(m.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const marker = L.circleMarker([lat, lng], {
        radius: 7,
        color: primary,
        fillColor: primary,
        fillOpacity: 0.85,
        weight: 2,
      });

      if (m.label) marker.bindPopup(m.label);
      this._markerLayer.addLayer(marker);
    }

    this._applyAria();
  }

  _showError() {
    const mount = this.$('.container');
    if (mount) {
      mount.innerHTML = '<div class="error" role="alert">Unable to load map</div>';
    }
    this.setAttribute('role', 'img');
    this.setAttribute('aria-label', 'Map unavailable');
  }

  _applyAria() {
    const count = this._parseMarkers().length;
    const parts = [`Map (${this.tiles}) centered at ${this.lat}, ${this.lng}`];
    if (count) parts.push(`${count} marker${count === 1 ? '' : 's'}`);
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

VkMap.define();
