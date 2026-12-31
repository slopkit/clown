import { loadScript } from '@slopkit/core/vk-utils.js';

const ECHARTS_SRC = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';

/** @type {Promise<typeof import('echarts')>|null} */
let echartsPromise = null;

/** Load ECharts once; shared by vk-chart and vk-chart-map. */
export function loadECharts() {
  if (window.echarts) return Promise.resolve(window.echarts);
  if (echartsPromise) return echartsPromise;

  echartsPromise = loadScript(ECHARTS_SRC, 'Failed to load ECharts')
    .then(() => window.echarts)
    .catch((err) => {
      echartsPromise = null;
      throw err;
    });

  return echartsPromise;
}
