import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../charts/vk-chart-map.js';
import '../media/vk-map.js';

/**
 * The two map elements against stubbed ECharts and Leaflet: jsdom has no
 * layout, no observers and loads no scripts, so the elements get a size and
 * the libraries record what they are asked to draw.
 */

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function mount(tag, attrs = {}) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.getBoundingClientRect = () => ({ width: 320, height: 200, top: 0, left: 0, right: 320, bottom: 200 });
  document.body.append(el);
  return el;
}

async function settle() {
  for (let i = 0; i < 3; i += 1) await new Promise((resolve) => setTimeout(resolve));
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', NoopObserver);
  vi.stubGlobal('ResizeObserver', NoopObserver);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});

afterEach(() => {
  document.body.innerHTML = '';
  delete window.echarts;
  delete window.L;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('vk-chart-map', () => {
  /** Regions whose bundle does not arrive before `arrive(region)`. */
  let held;
  let live;

  const arrive = (region) => held.get(region)();
  const drawn = () => live.map((chart) => chart.setOption.mock.lastCall?.[0].geo.map);

  beforeEach(() => {
    held = new Map();
    live = [];
    window.echarts = {
      registerTheme() {},
      init: () => {
        const chart = {
          setOption: vi.fn(),
          on() {},
          resize() {},
          dispose: () => { live = live.filter((other) => other !== chart); },
        };
        live.push(chart);
        return chart;
      },
    };
    vi.stubGlobal('fetch', async (url) => {
      const region = url.match(/([^/]+)\.js$/)[1];
      if (held.has(region)) await new Promise((resolve) => held.set(region, resolve));
      return { ok: true, text: async () => `echarts.registerMap('${region} map', {})` };
    });
    vi.spyOn(document.head, 'append').mockImplementation((script) => script.onload());
  });

  it('draws the new region, and later data on it, when region changes', async () => {
    const el = mount('vk-chart-map', { region: 'France' });
    await settle();
    expect(drawn()).toEqual(['France map']);

    el.region = 'Spain';
    await settle();
    expect(drawn()).toEqual(['Spain map']);
    expect(el.getAttribute('aria-label')).toBe('Map of Spain');

    el.data = '[{"name":"Madrid","value":3}]';
    expect(live[0].setOption.mock.lastCall[0].series[0].data).toEqual([{ name: 'Madrid', value: 3 }]);
  });

  it('draws the last region when an earlier one arrives after it', async () => {
    held.set('Italy');
    const el = mount('vk-chart-map', { region: 'Italy' });
    await settle();
    el.region = 'Poland';
    await settle();
    arrive('Italy');
    await settle();
    expect(drawn()).toEqual(['Poland map']);
  });
});

describe('vk-map', () => {
  it('shows its markers again after it was taken out of the page and put back', async () => {
    let shown;
    const layer = () => {
      const self = {
        markers: [],
        addTo(map) { map.layers.push(self); return self; },
        addLayer(marker) { self.markers.push(marker); },
        clearLayers() { self.markers = []; },
      };
      return self;
    };
    window.L = {
      map: () => {
        shown = { layers: [], on() {}, invalidateSize() {}, remove() {} };
        return shown;
      },
      tileLayer: layer,
      layerGroup: layer,
      circleMarker: (position) => ({ position, bindPopup() {} }),
    };
    const positions = () => shown.layers.flatMap((l) => l.markers).map((m) => m.position);

    const el = mount('vk-map', { markers: '[{"lat":48.8,"lng":2.3}]' });
    await settle();
    expect(positions()).toEqual([[48.8, 2.3]]);

    el.remove();
    document.body.append(el);
    await settle();
    expect(positions()).toEqual([[48.8, 2.3]]);
  });
});
