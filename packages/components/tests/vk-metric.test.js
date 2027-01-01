import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../data-display/vk-metric.js';

const NOW = Date.parse('2027-01-01T14:10:00Z');
const visitors = {
  version: 1, name: 'visitors', project: 'pile', kind: 'number',
  title: 'Visitors', description: 'People per day', unit: 'people', better: 'higher', step: 'day',
  at: '2026-12-31T00:00:00Z', value: 1840, previous: 1710, usual: [1200, 2100],
  series: [['2026-12-29T00:00:00Z', 900], ['2026-12-30T00:00:00Z', 1710], ['2026-12-31T00:00:00Z', 1840]],
  asOf: '2027-01-01T14:02:00Z', source: 'analytics.slopkit.dev', more: 'https://analytics.slopkit.dev/p/traffic',
};
const countries = {
  version: 1, name: 'countries', kind: 'list', title: 'Countries', unit: null, asOf: visitors.asOf, source: null, more: null,
  items: [{ label: 'France', value: 7, href: 'https://example.com/fr' }, { label: '<b>Poland</b>', value: 3, href: 'javascript:alert(1)' }],
};

let el;
let answer;
const text = (part) => el.shadowRoot.querySelector(`[part="${part}"]`)?.textContent.replace(/\s+/g, ' ').trim();
const settle = () => vi.advanceTimersByTimeAsync(0);

async function show({ data, marks, ...attrs } = {}) {
  document.body.replaceChildren();
  el = document.createElement('vk-metric');
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  if (data) el.data = data;
  if (marks) el.marks = marks;
  document.body.append(el);
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.stubEnv('TZ', 'UTC');
  document.documentElement.lang = 'en';
  answer = () => Response.json(visitors);
  vi.stubGlobal('fetch', vi.fn(async () => answer()));
  // vk-chart needs these two, and jsdom has neither.
  class NoopObserver { observe() {} disconnect() {} }
  vi.stubGlobal('IntersectionObserver', NoopObserver);
  vi.stubGlobal('ResizeObserver', NoopObserver);
});
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('vk-metric', () => {
  it('shows a card from its address with the value, the change, the trend and the source', async () => {
    await show({ src: '/metrics/visitors' });
    expect(fetch.mock.calls[0][0]).toBe('/metrics/visitors');
    expect(text('title')).toBe('Visitors');
    expect(text('value')).toBe('1,840 people');
    expect(text('change')).toBe('↑ 8% more than the day before');
    expect(el.shadowRoot.querySelector('.change').classList).toContain('good');
    expect(el.shadowRoot.querySelector('svg path').getAttribute('d')).toMatch(/^M0\.00 .*L100\.00 1\.00$/);
    expect(text('source')).toBe('analytics.slopkit.dev, Dec 31, 2026');
    expect(el.shadowRoot.querySelector('[part="source"] a').href).toBe(visitors.more);
    expect(el.shadowRoot.querySelector('[role="group"]').getAttribute('aria-labelledby')).toBe('title');
  });

  it.each([
    ['ms', 184, '184 ms'], ['ms', 1840, '1.8 sec'], ['percent', 3.42, '3.4%'], ['bytes', 2_500_000, '2.5 MB'],
    ['s', 90, '90 sec'], [null, 12.34, '12.3'],
  ])('writes %s %d as %s', async (unit, value, says) => {
    await show({ data: { ...visitors, unit, value } });
    expect(text('value')).toBe(says);
  });

  it('follows the language of the page', async () => {
    document.documentElement.lang = 'de';
    await show({ data: visitors });
    expect(text('value')).toBe('1.840 people');
    document.documentElement.lang = 'not a language';
    await show({ data: visitors });
    expect(text('value')).toContain('people');
  });

  it('colours a change only when the card says which way is better', async () => {
    const mood = () => el.shadowRoot.querySelector('.change').className;
    await show({ data: { ...visitors, better: 'lower' } });
    expect(mood()).toBe('change bad');
    await show({ data: { ...visitors, better: null } });
    expect(mood()).toBe('change ');
    await show({ data: { ...visitors, previous: 1840 } });
    expect(text('change')).toBe('Same as the day before');
    await show({ data: { ...visitors, previous: 0 } });
    expect(text('change')).toBe('↑ 1,840 people more than the day before');
    await show({ data: { ...visitors, unit: 'percent', value: 3, previous: 3.4 } });
    expect(text('change')).toBe('↓ 0.4 points less than the day before');
    await show({ data: { ...visitors, previous: null } });
    expect(text('change')).toBeUndefined();
  });

  it('draws a list as bars, with its text as text and only safe links', async () => {
    await show({ data: countries });
    const bars = [...el.shadowRoot.querySelectorAll('.bar')];
    expect(bars.map((bar) => bar.querySelector('.label').textContent)).toEqual(['France', '<b>Poland</b>']);
    expect(bars.map((bar) => bar.querySelectorAll('a').length)).toEqual([1, 0]);
    expect(bars[0].querySelector('.fill').style.width).toBe('100%');
  });

  it('as a number is only the value, or the first entry of a list', async () => {
    await show({ as: 'number', data: visitors });
    expect(el.shadowRoot.querySelector('.card')).toBeNull();
    expect(text('value')).toBe('1,840 people');
    await show({ as: 'number', data: countries });
    expect(text('value')).toBe('France 7');
  });

  it('as a chart hands the series and the marks to vk-chart, and lists the marks as links', async () => {
    await show({ as: 'chart', data: visitors, marks: [{ at: '2026-12-30T12:00:00Z', label: 'Deploy 12', href: '/deploys/12' }] });
    const options = JSON.parse(el.shadowRoot.querySelector('vk-chart').getAttribute('options'));
    expect(options.series[0].data).toEqual(visitors.series);
    expect(options.series[0].markLine.data).toEqual([{ xAxis: Date.parse('2026-12-30T12:00:00Z'), name: 'Deploy 12' }]);
    expect(el.shadowRoot.querySelector('[part="marks"] a').getAttribute('href')).toBe('/deploys/12');
  });

  it('keeps its place while loading, and says when there is nothing yet', async () => {
    answer = () => new Promise(() => {});
    await show({ src: '/x' });
    expect(el.shadowRoot.querySelector('.card').getAttribute('aria-busy')).toBe('true');
    await show({ data: { ...visitors, value: null, previous: null, at: null, series: [] } });
    expect(text('value')).toBe('No data yet');
    await show({ data: { ...countries, items: [] } });
    expect(text('value')).toBe('No data yet');
  });

  it('offers another try when it has nothing to show', async () => {
    answer = () => new Response('', { status: 500 });
    await show({ src: '/x' });
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Not available');
    answer = () => Response.json(visitors);
    el.shadowRoot.querySelector('button').click();
    await settle();
    expect(text('value')).toBe('1,840 people');
  });

  it('keeps the last answer when a later request fails, and says how old it is', async () => {
    await show({ src: '/x' });
    answer = () => { throw new TypeError('offline'); };
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(text('value')).toBe('1,840 people');
    expect(text('source')).toContain('Not updated since Jan 1, 2027');
  });

  it('says so when the source stopped updating', async () => {
    await show({ data: { ...visitors, asOf: '2027-01-01T09:00:00Z' } });
    expect(text('source')).toContain('Not updated since');
  });

  it('leaves the drawing alone when nothing changed', async () => {
    await show({ src: '/x' });
    const link = el.shadowRoot.querySelector('a');
    link.focus();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(el.shadowRoot.activeElement).toBe(link);
    answer = () => Response.json({ ...visitors, value: 5 });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('5 people');
    expect(el.shadowRoot.activeElement.getAttribute('href')).toBe(visitors.more);
  });

  it('asks nothing while hidden, after it is gone, or with refresh 0', async () => {
    await show({ src: '/x' });
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(600_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();
    expect(fetch).toHaveBeenCalledTimes(2);
    el.remove();
    await vi.advanceTimersByTimeAsync(600_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    await show({ src: '/x', refresh: '0' });
    await vi.advanceTimersByTimeAsync(600_000);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('takes data that was set before the element was defined', async () => {
    el = document.createElement('vk-metric');
    Object.defineProperty(el, 'data', { value: visitors, configurable: true, writable: true });
    document.body.append(el);
    expect(text('value')).toBe('1,840 people');
  });

  it('shows the last address when it changes while loading', async () => {
    const answers = {};
    vi.stubGlobal('fetch', vi.fn((url) => new Promise((resolve) => { answers[url] = (data) => resolve(Response.json(data)); })));
    await show({ src: '/a' });
    el.src = '/b';
    answers['/b']({ ...visitors, title: 'B' });
    answers['/a']({ ...visitors, title: 'A' });
    await settle();
    expect(text('title')).toBe('B');
  });

  it('forgets the old address when src changes or goes, and asks nothing without one', async () => {
    const answers = [];
    vi.stubGlobal('fetch', vi.fn((url, { signal }) => new Promise((resolve) => { answers.push({ signal, give: (data) => resolve(Response.json(data)) }); })));
    await show({ src: '/a' });
    el.removeAttribute('src');
    expect(answers[0].signal.aborted).toBe(true);
    answers[0].give(visitors);
    await settle();
    expect(text('value')).toBeUndefined();
    el.src = '/b';
    answers[1].give(visitors);
    await settle();
    expect(text('value')).toBe('1,840 people');
    el.removeAttribute('src');
    el.data = { ...visitors, value: 5 };
    await vi.advanceTimersByTimeAsync(600_000);
    await el.load();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(text('value')).toBe('5 people');
    expect(text('source')).not.toContain('Not updated');
  });

  it('shows another address that a listener sets when the first one fails', async () => {
    await show();
    vi.stubGlobal('fetch', vi.fn(async (url) => (url === '/a' ? new Response('', { status: 500 }) : Response.json(visitors))));
    el.addEventListener('vk-metric-error', () => { el.src = '/b'; });
    el.src = '/a';
    await settle();
    expect(text('value')).toBe('1,840 people');
  });

  it.each(['99999999', 'Infinity'])('waits with refresh %s instead of asking without a pause', async (refresh) => {
    await show({ src: '/x', refresh });
    await vi.advanceTimersByTimeAsync(1000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['day', 'America/New_York', true, 'Dec 31, 2026: Deploy'],
    ['week', 'America/New_York', true, 'Dec 31, 2026: Deploy'],
    ['hour', 'America/New_York', false, 'Dec 30, 2026, 7:00 PM: Deploy'],
  ])('with step %s the chart and its marks agree on the time', async (step, zone, utc, says) => {
    vi.stubEnv('TZ', zone);
    const at = '2026-12-31T00:00:00Z';
    await show({ as: 'chart', data: { ...visitors, step }, marks: [{ at, label: 'Deploy' }] });
    const chart = el.shadowRoot.querySelector('vk-chart');
    expect(JSON.parse(chart.getAttribute('options')).useUTC).toBe(utc);
    expect(text('marks')).toBe(says);
    expect(`${JSON.parse(chart.getAttribute('data')).labels.at(-1)}: Deploy`).toBe(says);
  });

  it.each([[null], [[visitors]], ['text']])('counts the answer %j as a failed request', async (body) => {
    answer = () => Response.json(body);
    await show({ src: '/x' });
    expect(el.shadowRoot.querySelector('[role="status"]')?.textContent).toBe('Not available');
    answer = () => Response.json(visitors);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('1,840 people');
    answer = () => Response.json(body);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('1,840 people');
    expect(text('source')).toContain('Not updated since');
  });

  it('shows no date when a time of the card cannot be read', async () => {
    answer = () => Response.json({ ...visitors, at: 'soon', asOf: 'soon' });
    await show({ src: '/x' });
    expect(text('source')).toBe('analytics.slopkit.dev');
    answer = () => new Response('', { status: 500 });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(text('source')).toBe('analytics.slopkit.dev Not updated since Jan 1, 2027, 2:10 PM');
  });

  it.each([
    ['tile', { ...visitors, series: [null, null] }],
    ['chart', { ...visitors, series: [null] }],
    ['tile', { ...countries, items: 'many' }],
  ])('counts a %s that cannot be drawn as a failed request', async (as, broken) => {
    const events = [];
    await show({ as });
    for (const name of ['vk-load', 'vk-metric-error']) el.addEventListener(name, () => events.push(name));
    answer = () => Response.json(broken);
    el.src = '/x';
    await settle();
    expect(el.shadowRoot.querySelector('[role="status"]')?.textContent).toBe('Not available');
    answer = () => Response.json(visitors);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('1,840 people');
    answer = () => Response.json(broken);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('1,840 people');
    expect(text('source')).toContain('Not updated since');
    expect(events).toEqual(['vk-metric-error', 'vk-load', 'vk-metric-error']);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it('takes data that cannot be drawn without throwing', async () => {
    await show();
    const failed = vi.fn();
    el.addEventListener('vk-metric-error', failed);
    expect(() => { el.data = { ...visitors, series: [null, null] }; }).not.toThrow();
    expect(failed).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot.querySelector('.card').textContent).toBe('Not available');
    el.data = visitors;
    el.data = { ...visitors, series: [null, null] };
    expect(text('value')).toBe('1,840 people');
  });

  it('as a chart without a series shows the rest of the card', async () => {
    await show({ as: 'chart', data: { ...visitors, series: undefined } });
    expect(text('value')).toBe('1,840 people');
    expect(el.shadowRoot.querySelector('vk-chart')).toBeNull();
  });

  it('writes the axes and the tooltip of the chart like the card', async () => {
    document.documentElement.lang = 'de';
    await show({ as: 'chart', data: { ...visitors, unit: 'ms' } });
    const { xAxis, yAxis, tooltip, axisPointer } = el.shadowRoot.querySelector('vk-chart').overrides;
    const time = Date.parse(visitors.at);
    // vk-chart switches it off, and with it every tooltip of an axis.
    expect(axisPointer.show).toBe('auto');
    expect(yAxis.axisLabel.formatter(1500)).toBe('1,5 Sek.');
    expect(tooltip.valueFormatter(1840)).toBe('1,84 Sek.');
    expect(xAxis.axisLabel.formatter(time).trim()).toBe('31. Dez.');
    expect(xAxis.axisPointer.label.formatter({ value: time })).toBe('31.12.2026');
  });

  it.each([
    ['percent', 0.27, [0, 0.05, 0.1, 0.15, 0.2, 0.25], ['0%', '0.05%', '0.1%', '0.15%', '0.2%', '0.25%']],
    ['s', 0.07, [0, 0.01, 0.02, 0.03], ['0 sec', '0.01 sec', '0.02 sec', '0.03 sec']],
    ['ms', 1400, [750, 1000, 1250], ['750 ms', '1 sec', '1.25 sec']],
    ['people', 12_345, [10_000, 12_345], ['10,000 people', '12,345 people']],
  ])('tells the steps of an axis in %s up to %d apart', async (unit, value, ticks, says) => {
    await show({ as: 'chart', data: { ...visitors, unit, value } });
    const { yAxis, tooltip } = el.shadowRoot.querySelector('vk-chart').overrides;
    expect(ticks.map((tick) => yAxis.axisLabel.formatter(tick))).toEqual(says);
    expect(ticks.map((tick) => tooltip.valueFormatter(tick))).toEqual(says);
  });

  it('keeps the dates on the axis short: the day, or the hour and the day or the year where it changes', async () => {
    vi.stubEnv('TZ', 'America/New_York');
    const ticks = async (step, ...times) => {
      await show({ as: 'chart', data: { ...visitors, step } });
      const { formatter } = el.shadowRoot.querySelector('vk-chart').overrides.xAxis.axisLabel;
      return times.map((time) => formatter(Date.parse(time)).trim());
    };
    expect(await ticks('day', '2026-12-31T00:00:00Z')).toEqual(['Dec 31']);
    expect(await ticks('week', '2026-12-28T00:00:00Z')).toEqual(['Dec 28']);
    expect(await ticks('hour', '2026-12-31T00:00:00Z', '2026-12-31T05:00:00Z')).toEqual(['7:00 PM', 'Dec 31']);
    expect(await ticks('week', '2026-01-01T00:00:00Z', '2026-02-01T00:00:00Z')).toEqual(['2026', 'Feb 1']);
    expect(await ticks('hour', '2027-01-01T00:00:00Z', '2027-01-01T05:00:00Z', '2027-01-01T06:00:00Z')).toEqual(['7:00 PM', '2027', '1:00 AM']);
    document.documentElement.lang = 'de';
    expect(await ticks('hour', '2026-12-31T00:00:00Z')).toEqual(['19:00']);
  });

  it.each([['percent', 0.04, '0.04%'], ['s', 0.0123, '0.01 sec'], ['people', -0.002, '-0.002 people'], ['ms', 0, '0 ms']])(
    'never writes a small value as zero: %s %d', async (unit, value, says) => {
      await show({ data: { ...visitors, unit, value } });
      expect(text('value')).toBe(says);
    },
  );

  it('shows the trend line when the chart cannot be loaded', async () => {
    vi.resetModules();
    vi.doMock('../charts/vk-chart.js', () => { throw new Error('offline'); });
    await show({ as: 'chart', data: visitors });
    await vi.waitFor(() => expect(el.shadowRoot.querySelector('svg.trend')).not.toBeNull());
    expect(el.shadowRoot.querySelector('vk-chart')).toBeNull();
    vi.doUnmock('../charts/vk-chart.js');
  });

  it('as a number says when it is old, to the pointer and to screen readers', async () => {
    const says = 'Not updated since Jan 1, 2027, 9:00 AM';
    await show({ as: 'number', data: { ...visitors, asOf: '2027-01-01T09:00:00Z' } });
    expect(text('value')).toBe('1,840 people');
    expect(el.shadowRoot.querySelector('[part="value"]').title).toBe(says);
    expect(el.shadowRoot.querySelector('.sr-only').textContent).toContain(says);
    await show({ as: 'number', data: visitors });
    expect(el.shadowRoot.querySelector('[part="value"]').hasAttribute('title')).toBe(false);
    expect(el.shadowRoot.querySelector('.sr-only')).toBeNull();
  });

  it('leaves a change uncoloured when it does not know the word for better', async () => {
    await show({ data: { ...visitors, better: 'sideways' } });
    expect(el.shadowRoot.querySelector('.change').className).toBe('change ');
  });

  it.each([
    [{ value: 1004, previous: 1000 }, '↑ 0.4% more than the day before'],
    [{ value: 99_996, previous: 100_000 }, '↓ 0.004% less than the day before'],
    [{ value: 3.44, previous: 3.4, unit: 'percent' }, '↑ 0.04 points more than the day before'],
    [{ value: 0.3, previous: 0.1 + 0.2 }, 'Same as the day before'],
    [{ value: 0.002, previous: 0, unit: 's' }, '↑ 0.002 sec more than the day before'],
  ])('writes the small change %j as %s', async (change, says) => {
    await show({ data: { ...visitors, ...change } });
    expect(text('change')).toBe(says);
  });

  it('leaves out a mark without a readable time', async () => {
    const good = { at: '2026-12-30T12:00:00Z', label: 'Good' };
    await show({ as: 'chart', data: visitors, marks: [{ at: 'soon', label: 'Bad' }, { label: 'None' }, null, good] });
    expect(text('marks')).toBe('Dec 30, 2026: Good');
    const { series } = JSON.parse(el.shadowRoot.querySelector('vk-chart').getAttribute('options'));
    expect(series[0].markLine.data).toEqual([{ xAxis: Date.parse(good.at), name: 'Good' }]);
  });

  it('forgets the old address when src changes while it is out of the page', async () => {
    await show({ src: '/a' });
    el.remove();
    answer = () => new Response('', { status: 500 });
    el.src = '/b';
    expect(el.data).toBeNull();
    document.body.append(el);
    expect(el.shadowRoot.querySelector('.card').getAttribute('aria-busy')).toBe('true');
    expect(text('value')).toBeUndefined();
    await settle();
    expect(el.shadowRoot.querySelector('.card').textContent).toContain('Not available');
  });

  it('keeps data that the page gave before the first address until the answer comes', async () => {
    el = document.createElement('vk-metric');
    el.data = { ...visitors, value: 5 };
    el.src = '/a';
    document.body.append(el);
    expect(text('value')).toBe('5 people');
    await settle();
    expect(text('value')).toBe('1,840 people');
  });

  it('asks once when it is written in HTML', async () => {
    document.body.innerHTML = '<vk-metric src="/a" as="row" refresh="0"></vk-metric>';
    el = document.querySelector('vk-metric');
    await settle();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(text('value')).toBe('1,840 people');
  });

  it('sends its failure only from itself', async () => {
    const seen = [];
    const hear = (event) => seen.push([event.type, event.detail.error.message]);
    document.addEventListener('vk-metric-error', hear);
    document.addEventListener('vk-error', hear);
    await show();
    el.addEventListener('vk-metric-error', hear);
    answer = () => new Response('', { status: 500 });
    el.src = '/x';
    await settle();
    document.removeEventListener('vk-metric-error', hear);
    document.removeEventListener('vk-error', hear);
    expect(seen).toEqual([['vk-metric-error', '/x answered 500']]);
  });

  it('lets the axis reach the newest mark that is not in the future', async () => {
    const axisEnd = async (...times) => {
      await show({ as: 'chart', data: visitors, marks: times.map((at) => ({ at, label: 'Deploy' })) });
      return el.shadowRoot.querySelector('vk-chart').overrides.xAxis.max;
    };
    expect(await axisEnd('2026-12-30T12:00:00Z')).toBe(Date.parse(visitors.at));
    expect(await axisEnd('2026-12-31T12:00:00Z')).toBe(Date.parse('2026-12-31T12:00:00Z'));
    expect(await axisEnd('2027-01-01T12:00:00Z', '2026-12-31T12:00:00Z', '2027-01-02T00:00:00Z')).toBe(Date.parse('2027-01-01T12:00:00Z'));
    // A clock that runs a little late gets there with the next request.
    await show({ as: 'chart', src: '/x', marks: [{ at: '2027-01-01T14:10:30Z', label: 'Deploy' }] });
    const end = () => el.shadowRoot.querySelector('vk-chart').overrides.xAxis.max;
    expect(end()).toBe(Date.parse(visitors.at));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(end()).toBe(Date.parse('2027-01-01T14:10:30Z'));
  });

  it('writes the name of a mark after the last step before its line, where there is room', async () => {
    const marks = ['2026-12-30T12:00:00Z', '2027-01-01T12:00:00Z'].map((at) => ({ at, label: 'Deploy' }));
    await show({ as: 'chart', data: visitors, marks });
    const { series } = JSON.parse(el.shadowRoot.querySelector('vk-chart').getAttribute('options'));
    expect(series[0].markLine.data.map(({ label }) => label)).toEqual([undefined, { align: 'right' }]);
  });

  it('takes 404 for no data, and keeps an older answer', async () => {
    const failed = vi.fn();
    await show();
    el.addEventListener('vk-metric-error', failed);
    answer = () => new Response('', { status: 404 });
    el.src = '/x';
    await settle();
    expect(text('value')).toBe('No data yet');
    expect(el.shadowRoot.querySelector('button')).toBeNull();
    expect(failed).toHaveBeenCalledTimes(1);
    el.as = 'number';
    expect(text('value')).toBe('No data yet');
    answer = () => Response.json(visitors);
    await vi.advanceTimersByTimeAsync(60_000);
    el.as = 'tile';
    answer = () => new Response('', { status: 404 });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(text('value')).toBe('1,840 people');
    expect(text('source')).toContain('Not updated since');
  });

  it('shows that it tries again, and keeps the focus on the button', async () => {
    answer = () => new Response('', { status: 500 });
    await show({ src: '/x' });
    const card = () => el.shadowRoot.querySelector('.card');
    const button = () => el.shadowRoot.querySelector('button');
    expect(card().hasAttribute('aria-busy')).toBe(false);
    button().focus();
    button().click();
    expect(card().getAttribute('aria-busy')).toBe('true');
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Loading…');
    expect(el.shadowRoot.activeElement).toBe(button());
    await settle();
    expect(card().hasAttribute('aria-busy')).toBe(false);
    expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Not available');
    expect(el.shadowRoot.activeElement).toBe(button());
  });

  it('keeps of a mark only what it shows', async () => {
    const extra = {};
    extra.self = extra;
    await show({ as: 'chart', data: visitors, marks: [{ at: '2026-12-30T12:00:00Z', label: 'Deploy', href: '/d', extra, size: 1n }] });
    expect(text('value')).toBe('1,840 people');
    expect(el.marks).toEqual([{ at: '2026-12-30T12:00:00Z', label: 'Deploy', href: '/d' }]);
  });
});
