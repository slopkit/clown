import { loadScript } from '@slopkit/core/vk-utils.js';

const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

/** @type {Promise<typeof import('leaflet')>|null} */
let leafletPromise = null;

/**
 * Load Leaflet once and inject its stylesheet into the given shadow root.
 * @param {ShadowRoot} shadowRoot
 */
export function loadLeaflet(shadowRoot) {
  if (!shadowRoot.querySelector('link[data-vk-leaflet]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = LEAFLET_CSS;
    link.dataset.vkLeaflet = '';
    shadowRoot.appendChild(link);
  }

  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;

  leafletPromise = loadScript(LEAFLET_JS, 'Failed to load Leaflet')
    .then(() => window.L)
    .catch((err) => {
      leafletPromise = null;
      throw err;
    });

  return leafletPromise;
}
