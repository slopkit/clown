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

  leafletPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => {
      leafletPromise = null;
      reject(new Error('Failed to load Leaflet'));
    };
    document.head.append(script);
  });

  return leafletPromise;
}
