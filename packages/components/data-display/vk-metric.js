import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const styles = `
  :host { display: block; font-family: var(--vk-font-family); color: var(--vk-color-text); }
  :host([as="number"]) { display: inline; font: inherit; color: inherit; }
  a { color: inherit; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .card {
    display: flex; flex-direction: column; gap: var(--vk-spacing-xs);
    min-height: 10.5rem; box-sizing: border-box; padding: var(--vk-spacing-lg);
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-lg);
    background: var(--vk-color-surface);
  }
  .title { font-size: var(--vk-font-size-sm); color: var(--vk-color-text-secondary); }
  .value {
    font-family: var(--vk-font-display); font-size: var(--vk-font-size-2xl);
    font-weight: var(--vk-font-weight-bold); line-height: 1.2;
  }
  .change { font-size: var(--vk-font-size-xs); color: var(--vk-color-text-secondary); }
  .change.good { color: var(--vk-color-success-text); }
  .change.bad { color: var(--vk-color-danger-text); }
  .trend { display: block; width: 100%; height: 2.5rem; margin-top: auto; }
  .trend path { fill: none; stroke: var(--vk-chart-1, var(--vk-color-primary)); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .source { margin-top: var(--vk-spacing-xs); font-size: var(--vk-font-size-xs); color: var(--vk-color-text-secondary); }
  .none { color: var(--vk-color-text-secondary); }
  button {
    font: inherit; font-size: var(--vk-font-size-sm); color: var(--vk-color-text);
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm); align-self: flex-start;
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md); background: transparent; cursor: pointer;
  }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--vk-spacing-sm); font-size: var(--vk-font-size-sm); }
  .bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 var(--vk-spacing-sm); }
  .bar .label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar .amount { font-variant-numeric: tabular-nums; }
  .bar .track { grid-column: 1 / -1; height: 4px; border-radius: 2px; background: var(--vk-color-border); }
  .bar .fill { height: 100%; border-radius: inherit; background: var(--vk-chart-1, var(--vk-color-primary)); }
  .card.row { flex-direction: row; flex-wrap: wrap; align-items: center; min-height: 2.5rem; padding: var(--vk-spacing-sm) 0; border: 0; background: none; gap: var(--vk-spacing-md); }
  .row .title { flex: 1 1 8rem; }
  .row .value { font-size: var(--vk-font-size-base); }
  .row .trend { width: 6rem; height: 1.5rem; margin: 0; }
  .card.chart { min-height: 20rem; }
  .marks { display: flex; flex-wrap: wrap; font-size: var(--vk-font-size-xs); color: var(--vk-color-text-secondary); }
`;

const STEPS = { minute: 'minute', '5min': '5 minutes', hour: 'hour', day: 'day', week: 'week' };
const FORMS = ['tile', 'row', 'number', 'chart'];
/** After this time an answer counts as old, and the card says from when it is. */
const OLD = 3_600_000;
const SHORTEST_REFRESH = 5;
/** setTimeout fires at once when it is asked to wait longer. */
const LONGEST_WAIT = 2 ** 31 - 1;

/** Whether a step is a whole day or more. Such a step is counted in UTC, a shorter one in the reader's time. */
const inDays = (step) => step === 'day' || step === 'week';

/** `value` when the browser would open it as a web page, else ''. A card comes from another product. */
function webUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value, document.baseURI).protocol) ? String(value) : '';
  } catch {
    return '';
  }
}

/**
 * @vk-component
 * A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already; the property `marks`, `[{ at, label, href }]`, draws lines in the chart.
 * @category data-display
 * @attr src string - Address of the card, for example /metrics/visitors
 * @attr as string values=tile|row|number|chart default=tile
 * @attr refresh number default=60 - Seconds between two requests, 0 for never
 * @event vk-load - { data: object }
 * @event vk-error - { error: Error }
 * @example <vk-metric src="/demo/visitors.json"></vk-metric>
 */
export class VkMetric extends VkBase {
  static tag = 'vk-metric';
  static observedAttributes = ['src', 'as', 'refresh'];

  constructor() {
    super();
    this._data = null;
    this._marks = [];
    this._failed = false;
    this._timer = null;
    this._request = null;
    this._onVisibility = () => this._schedule();
  }

  get src() { return this.getAttribute('src') || ''; }
  set src(v) { this.setAttribute('src', v); }

  get as() {
    const form = this.getAttribute('as');
    return FORMS.includes(form) ? form : 'tile';
  }
  set as(v) { this.setAttribute('as', v); }

  get refresh() {
    const seconds = Number(this.getAttribute('refresh') ?? 60);
    return seconds > 0 ? Math.max(seconds, SHORTEST_REFRESH) : 0;
  }
  set refresh(v) { this.setAttribute('refresh', v); }

  /** The answer of a card, for a page that has it already. */
  get data() { return this._data; }
  set data(v) {
    this._data = v ?? null;
    this._failed = false;
    if (this.isConnected) this.render();
  }

  /** `[{ at, label, href }]`: what happened when, as lines in `as="chart"`. */
  get marks() { return this._marks; }
  set marks(v) {
    this._marks = Array.isArray(v) ? v : [];
    if (this.isConnected) this.render();
  }

  connectedCallback() {
    // A page may set these before this file has loaded.
    for (const name of ['data', 'marks']) {
      if (!Object.hasOwn(this, name)) continue;
      const value = this[name];
      delete this[name];
      this[name] = value;
    }
    super.connectedCallback();
    document.addEventListener('visibilitychange', this._onVisibility);
    if (this.src) this.load();
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this._onVisibility);
    this._stop();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'src') {
      this._stop();
      this._data = null;
      this._failed = false;
      this.render();
      if (newVal) this.load();
    } else if (name === 'refresh') {
      this._schedule();
    } else {
      this.render();
    }
  }

  /** Forget the request that runs and the one that is planned. */
  _stop() {
    clearTimeout(this._timer);
    this._request?.abort();
    this._request = null;
  }

  /** Ask for the card now. */
  async load() {
    this._stop();
    if (!this.src) return;
    const request = new AbortController();
    this._request = request;
    let data;
    let error;
    try {
      const response = await fetch(this.src, { signal: request.signal, headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(`${this.src} answered ${response.status}`);
      data = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(`${this.src} answered no card`);
    } catch (e) {
      error = e;
    }
    if (this._request !== request) return;
    this._request = null;
    this._loadedAt = Date.now();
    this._failed = Boolean(error);
    if (!error) this._data = data;
    this.render();
    this._schedule();
    // Last, because a listener may set another address.
    if (error) this.emit('vk-error', { error });
    else this.emit('vk-load', { data });
  }

  /** Plan the next request. A hidden page asks nothing; shown again, it asks at once if it is due. */
  _schedule() {
    clearTimeout(this._timer);
    if (!this.src || !this.refresh || document.hidden || !this.isConnected || this._request) return;
    const due = (this._loadedAt ?? 0) + this.refresh * 1000 - Date.now();
    this._timer = setTimeout(() => this.load(), Math.min(Math.max(due, 0), LONGEST_WAIT));
  }

  get _lang() {
    return this.closest('[lang]')?.getAttribute('lang') || document.documentElement.lang || undefined;
  }

  _format(Kind, options, value) {
    try {
      return new Kind(this._lang, options).format(value);
    } catch {
      return new Kind(undefined, options).format(value);
    }
  }

  /** A value with its unit, in the page's language. */
  _amount(value, unit) {
    const number = (n, options = {}) => this._format(Intl.NumberFormat, { maximumFractionDigits: Math.abs(n) < 100 ? 1 : 0, ...options }, n);
    const measure = (name, n) => number(n, { style: 'unit', unit: name, unitDisplay: 'short' });
    if (unit === 'percent') return number(value / 100, { style: 'percent' });
    if (unit === 'ms') return Math.abs(value) < 1000 ? measure('millisecond', value) : measure('second', value / 1000);
    if (unit === 's') return measure('second', value);
    if (unit === 'bytes') {
      const names = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'];
      let i = 0;
      while (Math.abs(value) >= 1000 && i < names.length - 1) { value /= 1000; i += 1; }
      return measure(names[i], value);
    }
    return unit ? `${number(value)} ${unit}` : number(value);
  }

  /** The date of a step, with the hour when steps are shorter than a day. '' when `time` cannot be read. */
  _date(time, step) {
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return '';
    return this._format(Intl.DateTimeFormat, inDays(step)
      ? { dateStyle: 'medium', timeZone: 'UTC' }
      : { dateStyle: 'medium', timeStyle: 'short' }, date);
  }

  _changeHtml({ value, previous, unit, better, step }) {
    if (value == null || previous == null) return '';
    const before = `the ${STEPS[step] ?? 'step'} before`;
    const change = value - previous;
    if (change === 0) return `<div class="change" part="change">Same as ${before}</div>`;
    const size = unit === 'percent'
      ? `${this._format(Intl.NumberFormat, { maximumFractionDigits: 1 }, Math.abs(change))} points`
      : previous === 0
        ? this._amount(Math.abs(change), unit)
        : this._format(Intl.NumberFormat, { style: 'percent', maximumFractionDigits: 0 }, Math.abs(change / previous));
    const up = change > 0;
    const mood = better ? (up === (better === 'higher') ? 'good' : 'bad') : '';
    return `<div class="change ${mood}" part="change"><span aria-hidden="true">${up ? '↑' : '↓'}</span> ${escapeHtml(size)} ${up ? 'more' : 'less'} than ${before}</div>`;
  }

  /** A small line from zero. Words beside it say the same, so it is hidden from screen readers. */
  _trendHtml(series) {
    if (!Array.isArray(series) || series.length < 2) return '';
    const points = series.map(([at, value]) => [Date.parse(at), value]);
    const [first, last] = [points[0][0], points[points.length - 1][0]];
    const low = Math.min(0, ...points.map((p) => p[1]));
    const high = Math.max(0, ...points.map((p) => p[1]));
    const path = points.map(([at, value], i) => {
      const x = (100 * (at - first)) / (last - first || 1);
      const y = high > low ? 29 - (28 * (value - low)) / (high - low) : 29;
      return `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join('');
    return `<svg class="trend" part="chart" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>`;
  }

  _barsHtml({ items = [], unit }) {
    const most = Math.max(...items.map((item) => item.value), 0);
    return `<ul part="chart">${items.map(({ label, value, href }) => {
      const words = escapeHtml(label);
      const url = href ? webUrl(href) : '';
      return `<li class="bar">
        <span class="label" title="${words}">${url ? `<a href="${escapeHtml(url)}">${words}</a>` : words}</span>
        <span class="amount">${escapeHtml(this._amount(value, unit))}</span>
        <span class="track" aria-hidden="true"><div class="fill" style="width:${most > 0 ? Math.max(0, (100 * value) / most) : 0}%"></div></span>
      </li>`;
    }).join('')}</ul>`;
  }

  _sourceHtml({ source, more, at, asOf, step }) {
    const time = at ?? asOf;
    // A list has no step: its date is enough.
    const words = [source, time && this._date(time, step ?? 'day')].filter(Boolean).join(', ');
    const url = more ? webUrl(more) : '';
    const since = asOf && (this._failed || Date.now() - Date.parse(asOf) > OLD) ? this._date(asOf) : '';
    const old = since ? ` <span class="old">Not updated since ${escapeHtml(since)}</span>` : '';
    return `<div class="source" part="source">${url ? `<a href="${escapeHtml(url)}">${escapeHtml(words)}</a>` : escapeHtml(words)}${old}</div>`;
  }

  _marksHtml() {
    if (!this._marks.length) return '';
    return `<ul class="marks" part="marks">${this._marks.map(({ at, label, href }) => {
      const words = escapeHtml(label);
      const url = href ? webUrl(href) : '';
      return `<li>${escapeHtml(this._date(at, this._data.step))}: ${url ? `<a href="${escapeHtml(url)}">${words}</a>` : words}</li>`;
    }).join('')}</ul>`;
  }

  /** Only this form needs the chart library. */
  _chartElement(data) {
    import('../charts/vk-chart.js');
    const chart = document.createElement('vk-chart');
    chart.setAttribute('part', 'chart');
    chart.setAttribute('type', 'line');
    chart.setAttribute('height', '200');
    chart.setAttribute('data', JSON.stringify({
      labels: data.series.map(([at]) => this._date(at, data.step)),
      datasets: [{ label: data.title }],
    }));
    chart.setAttribute('options', JSON.stringify({
      grid: { left: 0, right: 8, top: 24, bottom: 0, containLabel: true },
      tooltip: { show: true, trigger: 'axis' },
      useUTC: inDays(data.step),
      xAxis: { type: 'time' },
      yAxis: { type: 'value' },
      series: [{
        type: 'line',
        name: ['ms', 's', 'bytes', 'percent'].includes(data.unit) ? `${data.title} (${data.unit})` : data.title,
        data: data.series,
        showSymbol: data.series.length === 1,
        markLine: {
          symbol: 'none',
          silent: true,
          label: { formatter: '{b}', position: 'end', color: 'inherit', textBorderWidth: 0 },
          data: this._marks.map(({ at, label }) => ({ xAxis: at, name: String(label) })),
        },
      }],
    }));
    return chart;
  }

  /** What the card shows, without the title and the source. */
  _bodyHtml(data) {
    if (data.kind === 'list') {
      return data.items?.length ? this._barsHtml(data) : '<div class="none" part="value">No data yet</div>';
    }
    if (data.value == null) return '<div class="none" part="value">No data yet</div>';
    return `<div class="value" part="value">${escapeHtml(this._amount(data.value, data.unit))}</div>
      ${this._changeHtml(data)}
      ${this.as === 'chart' ? '<div class="place"></div>' : this._trendHtml(data.series)}`;
  }

  /** `as="number"`: text that runs along with the sentence around it. */
  _numberHtml(data) {
    const first = data.kind === 'list' ? data.items?.[0] : data;
    if (first?.value == null) return '<span part="value">No data yet</span>';
    const label = data.kind === 'list' ? `${first.label} ` : '';
    return `<span part="value">${escapeHtml(label + this._amount(first.value, data.unit))}</span>`;
  }

  _html() {
    const data = this._data;
    const inline = this.as === 'number';
    if (!data && this._failed) {
      return inline
        ? '<span part="value">Not available</span>'
        : `<div class="card ${this.as}" part="card"><div class="none" role="status">Not available</div><button type="button">Try again</button></div>`;
    }
    if (!data) {
      return inline
        ? '<span part="value" aria-busy="true">…</span>'
        : `<div class="card ${this.as}" part="card" aria-busy="true"></div>`;
    }
    if (inline) return this._numberHtml(data);
    const about = data.description ? ` title="${escapeHtml(data.description)}"` : '';
    return `<div class="card ${this.as}" part="card" role="group" aria-labelledby="title">
      <div class="title" id="title" part="title"${about}>${escapeHtml(data.title ?? '')}</div>
      ${this._bodyHtml(data)}
      ${this.as === 'chart' ? this._marksHtml() : ''}
      ${this._sourceHtml(data)}
    </div>`;
  }

  render() {
    const html = this._html();
    // Most refreshes bring the same card. Leave it alone then, so that the
    // chart does not flicker and a link keeps the focus.
    const drawn = JSON.stringify([html, this._data?.series, this._marks]);
    if (drawn === this._drawn) return;
    this._drawn = drawn;
    const focus = [...this.$$('a, button')].indexOf(this._shadow.activeElement);
    this._shadow.innerHTML = `<style>${styles}</style>${html}`;
    this.$('button')?.addEventListener('click', () => this.load());
    this.$('.place')?.replaceWith(this._chartElement(this._data));
    if (focus >= 0) this.$$('a, button')[focus]?.focus();
  }
}

VkMetric.define();
