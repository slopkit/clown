import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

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
  /* Typical widths, so that empty lines wrap where the finished ones do. */
  .row[aria-busy] .value { width: 6rem; }
  .row[aria-busy] .change { width: 11rem; }
  .row[aria-busy] .source { width: 12rem; }
  .card.chart { min-height: 20rem; }
  .chart .trend, vk-chart { display: block; height: 200px; margin: 0; }
  .marks { display: flex; flex-wrap: wrap; font-size: var(--vk-font-size-xs); color: var(--vk-color-text-secondary); }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  :host([hidden]) { display: none; }
`;

const MINUTE = 60_000;
const DAY = 86_400_000;
const STEPS = { minute: 'minute', '5min': '5 minutes', hour: 'hour', day: 'day', week: 'week' };
const FORMS = ['tile', 'row', 'number', 'chart'];
/** After this time an answer counts as old, and the card says from when it is. */
const OLD = 3_600_000;
const SHORTEST_REFRESH = 5;
/** Where the chart goes. */
const PLACE = '<div class="place"></div>';
/** In px. ECharts guesses it from the width of a Chinese character, which is too little in fonts without one, and cuts the dates off. */
const LABEL_HEIGHT = 16;
/** setTimeout fires at once when it is asked to wait longer. */
const LONGEST_WAIT = 2 ** 31 - 1;

/** Whether a step is a whole day or more. Such a step is counted in UTC, a shorter one in the reader's time. */
const inDays = (step) => step === 'day' || step === 'week';

/** Round to `most` decimals, or to one digit that says something where that would leave a zero. */
const rounding = (n, most) => (n && Math.abs(n) < 10 ** -most ? { maximumSignificantDigits: 1 } : { maximumFractionDigits: most });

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
 * A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already, until an answer from `src` replaces it; the property `marks`, `[{ at, label, href }]`, draws lines in the chart; `load()` asks again at once. An address that answers 404 has no data yet, and after any other failure a button offers another try; an older answer stays in both cases. Style it with `::part()`: `card`, `title`, `value`, `change`, `chart`, `marks` and `source`.
 * @category data-display
 * @attr src string - Address of the card, for example /metrics/visitors
 * @attr as string values=tile|row|number|chart default=tile
 * @attr refresh number default=60 - Seconds between two requests, 0 for never
 * @event vk-load - { data: object }
 * @event vk-metric-error - { error: Error }, also for 404; it does not bubble
 * @example <vk-metric src="/demo/visitors.json"></vk-metric>
 */
export class VkMetric extends VkBase {
  static tag = 'vk-metric';
  static observedAttributes = ['src', 'as', 'refresh'];

  constructor() {
    super();
    this._data = null;
    /** The last data that could be drawn, and since when. */
    this._good = null;
    this._goodAt = null;
    this._marks = [];
    /** false, true, or 404 when the address has nothing to show. */
    this._failed = false;
    /** Whether it is in the page and set up. `isConnected` is true earlier, while the attributes of an element from HTML arrive. */
    this._live = false;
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
    if (this._live) this.render();
  }

  /** `[{ at, label, href }]`: what happened when, as lines in `as="chart"`. */
  get marks() { return this._marks; }
  set marks(v) {
    // A mark without a readable time has no place.
    this._marks = (Array.isArray(v) ? v : [])
      .filter((mark) => mark?.at != null && this._date(mark.at))
      .map(({ at, label, href }) => ({ at, label, href }));
    if (this._live) this.render();
  }

  connectedCallback() {
    // A page may set these before this file has loaded.
    for (const name of ['data', 'marks']) {
      if (!Object.hasOwn(this, name)) continue;
      const value = this[name];
      delete this[name];
      this[name] = value;
    }
    this._live = true;
    super.connectedCallback();
    document.addEventListener('visibilitychange', this._onVisibility);
    if (this.src) this.load();
  }

  disconnectedCallback() {
    this._live = false;
    document.removeEventListener('visibilitychange', this._onVisibility);
    this._stop();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'src') {
      this._stop();
      this._failed = false;
      // Without an old address the data is from the page.
      if (oldVal) this._data = this._good = null;
    }
    if (!this._live) return;
    if (name === 'src') {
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

  /** Ask for the card now. The answer replaces `data`. */
  async load() {
    this._stop();
    if (!this.src) return;
    const request = new AbortController();
    this._request = request;
    let data;
    let error;
    try {
      const response = await fetch(this.src, { signal: request.signal, headers: { accept: 'application/json' } });
      if (!response.ok) throw Object.assign(new Error(`${this.src} answered ${response.status}`), { status: response.status });
      data = await response.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(`${this.src} answered no card`);
    } catch (e) {
      error = e;
    }
    if (this._request !== request) return;
    this._request = null;
    this._loadedAt = Date.now();
    this._schedule();
    this._failed = error?.status === 404 ? 404 : Boolean(error);
    if (!error) this._data = data;
    const drawn = this.render();
    // Last, because a listener may set another address.
    if (error) this._tell(error);
    else if (drawn) this.emit('vk-load', { data });
  }

  /** Say that it failed. Not through `emit`: a form around it must not take this for its own. */
  _tell(error) {
    this.dispatchEvent(new CustomEvent('vk-metric-error', { detail: { error } }));
  }

  /** Ask because the reader wants it, and show that it happens. */
  _again() {
    this.load();
    this._retry = this._request;
    this.render();
  }

  /** Plan the next request. A hidden page asks nothing; shown again, it asks at once if it is due. */
  _schedule() {
    clearTimeout(this._timer);
    if (!this.src || !this.refresh || document.hidden || !this._live || this._request) return;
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

  /** A value with its unit, in the page's language. A `precise` one tells the steps of a chart apart. */
  _amount(value, unit, precise) {
    const digits = (n) => (Math.abs(n) >= 100 ? rounding(n, 0) : precise ? { maximumSignificantDigits: 3 } : rounding(n, 1));
    const number = (n, options) => this._format(Intl.NumberFormat, { ...digits(n), ...options }, n);
    const measure = (name, n) => number(n, { style: 'unit', unit: name, unitDisplay: 'short' });
    if (unit === 'percent') return this._format(Intl.NumberFormat, { ...digits(value), style: 'percent' }, value / 100);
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

  /** A date on an axis: the day, or the hour when steps are shorter. Midnight tells which day begins, 1 January which year. */
  _tick(time, step) {
    const date = new Date(time);
    const days = inDays(step);
    if (!days && (date.getHours() || date.getMinutes())) return this._format(Intl.DateTimeFormat, { timeStyle: 'short' }, date);
    const [month, day] = days ? [date.getUTCMonth(), date.getUTCDate()] : [date.getMonth(), date.getDate()];
    return this._format(Intl.DateTimeFormat, {
      ...(month === 0 && day === 1 ? { year: 'numeric' } : { month: 'short', day: 'numeric' }),
      timeZone: days ? 'UTC' : undefined,
    }, date);
  }

  _changeHtml({ value, previous, unit, better, step }) {
    if (value == null || previous == null) return '';
    const before = `the ${STEPS[step] ?? 'step'} before`;
    const change = value - previous;
    // Fractions are rarely equal to the last digit.
    if (Math.abs(change) <= Math.abs(previous) * 1e-9) return `<div class="change" part="change">Same as ${before}</div>`;
    const share = Math.abs(change / previous);
    const size = unit === 'percent'
      ? `${this._format(Intl.NumberFormat, rounding(change, 1), Math.abs(change))} points`
      : previous === 0
        ? this._amount(Math.abs(change), unit)
        : this._format(Intl.NumberFormat, { ...rounding(share * 100, 0), style: 'percent' }, share);
    const up = change > 0;
    const mood = better === 'higher' || better === 'lower' ? (up === (better === 'higher') ? 'good' : 'bad') : '';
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

  /** What to say about an answer that is no longer fresh, else ''. */
  _oldText(asOf) {
    const time = Date.parse(asOf);
    if (!this._failed && !(Date.now() - time > OLD)) return '';
    return `Not updated since ${this._date(Number.isNaN(time) ? this._goodAt : time)}`;
  }

  _sourceHtml({ source, more, at, asOf, step }) {
    const time = at ?? asOf;
    // A list has no step: its date is enough.
    const words = [source, time && this._date(time, step ?? 'day')].filter(Boolean).join(', ');
    const url = more ? webUrl(more) : '';
    const oldText = this._oldText(asOf);
    const old = oldText ? ` <span class="old">${escapeHtml(oldText)}</span>` : '';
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

  /** Where the time axis ends: at the last step, or at a newer mark. One in the future would leave the numbers little room. */
  _axisEnd() {
    const marks = this._marks.map(({ at }) => Number(new Date(at))).filter((time) => time <= Date.now());
    return Math.max(Date.parse(this._data.series.at(-1)[0]), ...marks) || undefined;
  }

  /** Only this form needs the chart library. Without it the trend line has to do. */
  _chartElement(data, end) {
    import('@slopkit/charts/vk-chart.js').catch(() => {
      this._noChart = true;
      this.render();
    });
    const chart = document.createElement('vk-chart');
    chart.setAttribute('part', 'chart');
    chart.setAttribute('type', 'line');
    chart.setAttribute('height', '200');
    chart.setAttribute('data', JSON.stringify({
      labels: data.series.map(([at]) => this._date(at, data.step)),
      datasets: [{ label: data.title }],
    }));
    const last = new Date(data.series.at(-1)[0]);
    chart.setAttribute('options', JSON.stringify({
      // ECharts keeps no room for the half of a date that hangs over the ends of its axis.
      grid: { left: 18, right: 30, top: 24, bottom: 0, containLabel: true },
      useUTC: inDays(data.step),
      series: [{
        type: 'line',
        name: data.title,
        data: data.series,
        showSymbol: data.series.length === 1,
        markLine: {
          symbol: 'none',
          silent: true,
          label: { formatter: '{b}', position: 'end', color: 'inherit', textBorderWidth: 0, lineHeight: LABEL_HEIGHT },
          data: this._marks.map(({ at, label }) => ({
            // ECharts reads a date without a time as local; here it is UTC, as everywhere.
            xAxis: Number(new Date(at)),
            name: String(label),
            // The chart ends here, and has no room for half a name.
            ...(new Date(at) > last && { label: { align: 'right' } }),
          })),
        },
      }],
    }));
    const amount = (value) => this._amount(value, data.unit, true);
    const date = (time) => this._date(time, data.step);
    // ECharts escapes what these return. A `formatter` of the tooltip itself would be taken as HTML.
    chart.overrides = {
      // vk-chart switches it off, and with it every tooltip of an axis.
      axisPointer: { show: 'auto' },
      tooltip: { show: true, trigger: 'axis', valueFormatter: amount },
      xAxis: {
        type: 'time',
        max: end,
        minInterval: inDays(data.step) ? DAY : MINUTE,
        // The spaces keep neighbours apart: `hideOverlap` does not count a padding.
        axisLabel: { formatter: (time) => `\u00a0${this._tick(time, data.step)}\u00a0`, hideOverlap: true, lineHeight: LABEL_HEIGHT },
        axisPointer: { label: { formatter: ({ value }) => date(value) } },
      },
      yAxis: { type: 'value', axisLabel: { formatter: amount } },
    };
    return chart;
  }

  /** What the card shows, without the title and the source. */
  _bodyHtml(data) {
    if (data.kind === 'list') {
      return data.items?.length ? this._barsHtml(data) : '<div class="none" part="value">No data yet</div>';
    }
    if (data.value == null) return '<div class="none" part="value">No data yet</div>';
    const chart = this.as === 'chart' && !this._noChart && Array.isArray(data.series) && data.series.length;
    return `<div class="value" part="value">${escapeHtml(this._amount(data.value, data.unit))}</div>
      ${this._changeHtml(data)}
      ${chart ? PLACE : this._trendHtml(data.series)}`;
  }

  /** `as="number"`: text that runs along with the sentence around it. */
  _numberHtml(data) {
    const first = data.kind === 'list' ? data.items?.[0] : data;
    const label = data.kind === 'list' ? `${first?.label} ` : '';
    const words = first?.value == null ? 'No data yet' : label + this._amount(first.value, data.unit);
    const old = escapeHtml(this._oldText(data.asOf));
    return `<span part="value"${old && ` title="${old}"`}>${escapeHtml(words)}</span>${old && `<span class="sr-only"> (${old})</span>`}`;
  }

  /** Empty lines as high as those of a whole card, so that the page does not move when it arrives. */
  _emptyLines() {
    const marks = this.as === 'chart' && this._marks.length ? ['marks'] : [];
    return ['title', 'value', 'change', 'trend', ...marks, 'source']
      .map((line) => `<div class="${line}">${line === 'trend' ? '' : '&nbsp;'}</div>`).join('');
  }

  _html() {
    const data = this._data;
    const inline = this.as === 'number';
    if (!data && this._failed) {
      if (this._failed === 404) {
        return inline ? '<span part="value">No data yet</span>' : `<div class="card ${this.as}" part="card"><div class="none" part="value">No data yet</div></div>`;
      }
      const again = this._request && this._request === this._retry;
      return inline
        ? '<span part="value">Not available</span>'
        : `<div class="card ${this.as}" part="card"${again ? ' aria-busy="true"' : ''}><div class="none" role="status">${again ? 'Loading…' : 'Not available'}</div>${this.src ? '<button type="button">Try again</button>' : ''}</div>`;
    }
    if (!data) {
      return inline
        ? '<span part="value" aria-busy="true">…</span>'
        : `<div class="card ${this.as}" part="card" aria-busy="true">${this._emptyLines()}</div>`;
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

  /** Draw what is known. Data that cannot be drawn counts as a failed request: `vk-metric-error`, and the earlier data stays. */
  render() {
    let html;
    let drawn;
    let chart;
    try {
      html = this._html();
      const end = html.includes(PLACE) && this._axisEnd();
      drawn = JSON.stringify([html, this._data?.series, this._marks, end]);
      if (drawn !== this._drawn && html.includes(PLACE)) chart = this._chartElement(this._data, end);
    } catch (error) {
      if (!this._data) throw error;
      this._data = this._data === this._good ? null : this._good;
      this._failed = true;
      this.render();
      this._tell(error);
      return false;
    }
    if (this._data !== this._good) {
      this._good = this._data;
      this._goodAt = Date.now();
    }
    // Most refreshes bring the same card. Leave it alone then, so that the
    // chart does not flicker and a link keeps the focus.
    if (drawn === this._drawn) return true;
    this._drawn = drawn;
    const focus = [...this.$$('a, button')].indexOf(this._shadow.activeElement);
    this._shadow.innerHTML = `<style>${styles}</style>${html}`;
    this.$('button')?.addEventListener('click', () => this._again());
    if (chart) this.$('.place').replaceWith(chart);
    if (focus >= 0) this.$$('a, button')[focus]?.focus();
    return true;
  }
}

VkMetric.define();
