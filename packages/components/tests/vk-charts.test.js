import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../charts/vk-chart.js';
import '../charts/vk-radar.js';

/**
 * Characterisation of the ECharts elements at their public seam: the ECharts
 * theme they register, the option they hand to `setOption`, the aria summary,
 * and the teardown on disconnect. jsdom has no layout, no observers and no
 * ECharts, so the three are stubbed and the element is given a size.
 */

class NoopObserver {
  observe() {}
  disconnect() {}
}

let echarts;
let chart;
let registered;

/** What the chart and the radar theme share. */
const baseTheme = {
  color: ['#5b5bd6', '#16a34a', '#d97706', '#e5484d', '#0a8acb', '#5151c9'],
  backgroundColor: 'transparent',
  textStyle: {
    fontFamily: 'system-ui, sans-serif',
    color: '#111827',
    textBorderWidth: 0,
    textBorderColor: 'transparent',
    textShadowBlur: 0,
    textShadowColor: 'transparent',
  },
  legend: {
    textStyle: {
      color: '#111827',
      textBorderWidth: 0,
      textBorderColor: 'transparent',
      textShadowBlur: 0,
      textShadowColor: 'transparent',
    },
  },
  tooltip: {
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    textStyle: {
      color: '#111827',
      textBorderWidth: 0,
      textBorderColor: 'transparent',
      textShadowBlur: 0,
      textShadowColor: 'transparent',
    },
    extraCssText: 'border-radius:8px;box-shadow:0 4px 12px rgba(15,23,42,0.12);',
  },
};

function mount(tag, attrs = {}) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.getBoundingClientRect = () => ({ width: 320, height: 200, top: 0, left: 0, right: 320, bottom: 200 });
  document.body.append(el);
  return el;
}

async function settle() {
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', NoopObserver);
  vi.stubGlobal('ResizeObserver', NoopObserver);
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal('requestAnimationFrame', (cb) => {
    cb(0);
    return 0;
  });
  chart = { setOption: vi.fn(), dispose: vi.fn(), resize: vi.fn() };
  registered = [];
  echarts = {
    registerTheme: vi.fn((name, theme) => registered.push([name, theme])),
    init: vi.fn(() => chart),
  };
  window.echarts = echarts;
});

afterEach(() => {
  document.body.innerHTML = '';
  delete window.echarts;
  vi.unstubAllGlobals();
});

describe('vk-chart', () => {
  const data = '{"labels":["A","B"],"datasets":[{"label":"Sales","values":[10,20]}]}';

  it('registers the token theme and draws the options', async () => {
    mount('vk-chart', { type: 'bar', data });
    await settle();

    expect(echarts.registerTheme).toHaveBeenCalledTimes(1);
    const [name, theme] = registered[0];
    expect(name).toBe('vk');
    expect(theme).toEqual({
      ...baseTheme,
      title: {
        textStyle: {
          color: '#111827',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
      },
      categoryAxis: {
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: {
          color: '#475569',
          fontFamily: 'system-ui, sans-serif',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
        splitLine: { show: false },
      },
      valueAxis: {
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: {
          color: '#475569',
          fontFamily: 'system-ui, sans-serif',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
      },
      timeAxis: {
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { lineStyle: { color: '#e2e8f0' } },
        axisLabel: {
          color: '#475569',
          fontFamily: 'system-ui, sans-serif',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
        splitLine: { show: false },
      },
      line: { lineStyle: { width: 2 }, symbolSize: 7 },
      pie: {
        label: {
          color: '#111827',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
      },
    });

    expect(chart.setOption).toHaveBeenCalledWith({
      animation: true,
      tooltip: { show: false },
      axisPointer: { show: false },
      legend: { show: false },
      grid: { left: 0, right: 0, top: 0, bottom: 0, containLabel: false },
      xAxis: { type: 'category', data: ['A', 'B'], boundaryGap: false, show: false },
      yAxis: { type: 'value', show: false },
      series: [
        {
          name: 'Sales',
          type: 'bar',
          data: [10, 20],
          smooth: false,
          showSymbol: false,
          emphasis: { disabled: true },
        },
      ],
    }, true);

    const container = el().shadowRoot.querySelector('.container');
    expect(container.getAttribute('role')).toBe('img');
    expect(container.getAttribute('aria-label')).toBe('bar chart showing Sales across 2 categories: A, B');
  });

  it('puts overrides, which may hold functions, over the JSON options', async () => {
    const formatter = (value) => `${value} s`;
    const el = mount('vk-chart', { type: 'bar', data, options: '{"yAxis":{"show":true},"useUTC":true}' });
    el.overrides = { yAxis: { axisLabel: { formatter } } };
    await settle();
    expect(chart.setOption.mock.lastCall[0]).toMatchObject({ useUTC: true, xAxis: { data: ['A', 'B'] } });
    expect(chart.setOption.mock.lastCall[0].yAxis).toEqual({ axisLabel: { formatter } });
    el.overrides = null;
    expect(chart.setOption.mock.lastCall[0].yAxis).toEqual({ show: true });
  });

  it('writes the axis labels in the font of the options, also when that changes', async () => {
    const el = mount('vk-chart', { data, options: '{"textStyle":{"fontFamily":"Georgia"}}' });
    await settle();
    const font = () => registered.at(-1)[1].valueAxis.axisLabel.fontFamily;
    expect(font()).toBe('Georgia');
    el.setAttribute('options', '{"textStyle":{"fontFamily":"Arial"}}');
    expect(font()).toBe('Arial');
    el.removeAttribute('options');
    expect(font()).toBe('system-ui, sans-serif');
    el.setAttribute('type', 'line');
    expect(registered).toHaveLength(3);
  });

  it('draws a list of fonts once', async () => {
    mount('vk-chart', { data, options: '{"textStyle":{"fontFamily":["Inter","serif"]}}' });
    await settle();
    expect(registered).toHaveLength(1);
  });

  it('tracks the height attribute in its own token', async () => {
    const el = mount('vk-chart', { data });
    await settle();
    el.setAttribute('height', '260');
    expect(el.style.getPropertyValue('--vk-chart-height')).toBe('260px');
  });

  it('disposes the chart and its observers on disconnect', async () => {
    const el = mount('vk-chart', { data });
    await settle();
    el.remove();
    expect(chart.dispose).toHaveBeenCalled();
  });
});

function el() {
  return document.querySelector('vk-chart');
}

describe('vk-radar', () => {
  const data = '{"axes":["Safety","Coverage"],"series":[{"label":"protector","values":[90,72]}]}';

  it('registers the token theme and draws the options', async () => {
    mount('vk-radar', { data });
    await settle();

    expect(echarts.registerTheme).toHaveBeenCalledTimes(1);
    const [name, theme] = registered[0];
    expect(name).toBe('vk');
    expect(theme).toEqual({
      ...baseTheme,
      radar: {
        axisName: {
          color: '#475569',
          textBorderWidth: 0,
          textBorderColor: 'transparent',
          textShadowBlur: 0,
          textShadowColor: 'transparent',
        },
        splitLine: { lineStyle: { color: '#e2e8f0' } },
        splitArea: { show: false },
        axisLine: { lineStyle: { color: '#e2e8f0' } },
      },
    });

    expect(chart.setOption).toHaveBeenCalledWith({
      animation: true,
      tooltip: { show: false },
      legend: { show: false },
      radar: {
        indicator: [
          { name: 'Safety', max: 90 },
          { name: 'Coverage', max: 72 },
        ],
      },
      series: [
        {
          type: 'radar',
          symbolSize: 6,
          emphasis: { disabled: true },
          data: [{ name: 'protector', value: [90, 72] }],
        },
      ],
    }, true);

    const container = document.querySelector('vk-radar').shadowRoot.querySelector('.container');
    expect(container.getAttribute('role')).toBe('img');
    expect(container.getAttribute('aria-label')).toBe('radar chart comparing protector across 2 axes: Safety, Coverage');
  });

  it('tracks the height attribute in its own token', async () => {
    const el = mount('vk-radar', { data });
    await settle();
    el.setAttribute('height', '260');
    expect(el.style.getPropertyValue('--vk-radar-height')).toBe('260px');
  });
});
