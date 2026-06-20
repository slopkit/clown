const ECHARTS_SRC = 'https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js';

/** @type {Promise<typeof import('echarts')>|null} */
let echartsPromise = null;

/** Load ECharts once; shared by vk-chart and vk-chart-map. */
export function loadECharts() {
  if (window.echarts) return Promise.resolve(window.echarts);
  if (echartsPromise) return echartsPromise;

  echartsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = ECHARTS_SRC;
    script.async = true;
    script.onload = () => resolve(window.echarts);
    script.onerror = () => {
      echartsPromise = null;
      reject(new Error('Failed to load ECharts'));
    };
    document.head.append(script);
  });

  return echartsPromise;
}
