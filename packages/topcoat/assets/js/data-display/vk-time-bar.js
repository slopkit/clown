import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { whoHtml } from '@slopkit/core/vk-face.js';
import { CHEVRON_DOWN, CHEVRON_UP, FIT, MARKS, MINUS, PLUS, lineIcon } from '@slopkit/core/vk-line-icons.js';
import { clampRange, packRows, panRange, span, ticks, zoomRange } from '@slopkit/core/vk-time-range.js';

const THIN = 36;
const TALL = 110;
const HEAD = 48;
const GUTTER = 104;
/** What a letter of the 12px text takes, to see whether a label fits. */
const LETTER = 6.6;
const MINUTE = 60_000;

const styles = `
  :host {
    --_line: var(--vk-color-border);
    --_bg: var(--vk-color-surface-alt);
    --_active: var(--vk-state-active, var(--vk-color-text-secondary));
    --_active-text: var(--vk-state-active-text, var(--vk-color-surface));
    --_queued: var(--vk-state-queued, var(--vk-color-warning));
    --_queued-soft: var(--vk-state-queued-soft, var(--vk-color-warning-light));
    --_waiting: var(--vk-state-waiting, var(--vk-color-primary));
    --_waiting-text: var(--vk-state-waiting-text, var(--vk-color-on-primary));
    display: block; position: relative; box-sizing: border-box; height: ${THIN}px; container-type: inline-size;
    background: var(--_bg); border-block: 1px solid var(--_line); color: var(--vk-color-text);
    font-family: var(--vk-font-family); font-size: 0.8125rem; line-height: 1.5; font-variant-numeric: tabular-nums;
    user-select: none; -webkit-user-select: none;
  }
  :host([hidden]) { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  button { font: inherit; color: inherit; border: 0; padding: 0; background: none; cursor: pointer; }
  svg { display: block; flex: none; }
  :focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .wrap { display: flex; height: 100%; }
  .track { position: relative; flex: 1; min-width: 0; overflow: hidden; touch-action: none; cursor: col-resize; }
  .ruler { position: absolute; inset: 0 0 auto; height: 24px; border-bottom: 1px solid var(--_line); background: var(--_bg); z-index: 3; }
  .tick { position: absolute; top: 0; bottom: 0; border-left: 1px solid var(--_line); padding-left: 4px; font-size: 12px; line-height: 24px; white-space: nowrap; color: var(--vk-color-text-muted); }
  .grid { position: absolute; top: 24px; bottom: 0; border-left: 1px solid color-mix(in srgb, var(--_line) 55%, transparent); }
  .lanes { position: absolute; inset: ${HEAD}px 0 14px; border-top: 1px solid var(--_line); overflow: hidden; }
  .lane { position: absolute; left: 0; right: 0; border-bottom: 1px solid color-mix(in srgb, var(--_line) 60%, transparent); }
  .name { position: absolute; left: 0; top: 0; bottom: 0; width: ${GUTTER}px; padding: 0 8px; display: flex; align-items: center; background: var(--_bg); border-right: 1px solid var(--_line); z-index: 2; font-weight: 500; line-height: 1.2; overflow: hidden; }
  .corner { position: absolute; left: 0; top: 0; width: ${GUTTER}px; height: ${HEAD}px; background: var(--_bg); border-right: 1px solid var(--_line); z-index: 4; }
  .bar { position: absolute; display: flex; align-items: center; gap: 6px; overflow: hidden; white-space: nowrap; font-size: 12px; line-height: 1; font-weight: 500; padding: 0 5px; border-radius: var(--vk-radius-xs); }
  .active { background: var(--_active); color: var(--_active-text); }
  .waiting { background: var(--_waiting); color: var(--_waiting-text); }
  .queued { background: repeating-linear-gradient(135deg, var(--_queued) 0 3px, var(--_queued-soft) 3px 7px); }
  .queued span { background: var(--_queued-soft); color: var(--vk-color-text); padding: 2px 4px; }
  /* After the playhead, while it is not at the end. */
  .bar.later { color: var(--vk-color-text-secondary); background: color-mix(in srgb, var(--_active) 22%, transparent); }
  .bar.later.waiting { background: color-mix(in srgb, var(--_waiting) 20%, transparent); }
  .bar.later.queued { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--_queued) 35%, transparent) 0 3px, transparent 3px 7px); }
  .bar.later.queued span { color: inherit; background: var(--_bg); }
  .later :is(svg, img) { opacity: 0.4; }
  .mark { position: absolute; top: 27px; width: 18px; height: 18px; margin-left: -9px; display: grid; place-items: center; background: var(--vk-color-surface); color: var(--vk-color-text-secondary); border: 1px solid var(--_line); border-radius: var(--vk-radius-xs); z-index: 1; }
  .mark::after { content: ''; position: absolute; inset: -4px; }
  .mark:hover { color: var(--vk-color-text); border-color: var(--vk-color-border-strong); }
  .head { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: var(--vk-color-text); z-index: 5; pointer-events: none; }
  .head::before { content: ''; position: absolute; top: 0; left: -4px; border: 5px solid transparent; border-top-color: var(--vk-color-text); }
  .hover { position: absolute; z-index: 6; bottom: 2px; padding: 2px 6px; font-size: 12px; white-space: nowrap; background: var(--vk-color-text); color: var(--vk-color-surface); pointer-events: none; transform: translateX(6px); border-radius: var(--vk-radius-xs); }
  .hover.flip { transform: translateX(calc(-100% - 6px)); }
  .tools { display: flex; align-items: flex-start; flex: none; border-left: 1px solid var(--_line); }
  .tools button { height: ${THIN - 2}px; }
  .tool { display: inline-grid; place-items: center; width: 32px; color: var(--vk-color-text-secondary); transition: background-color var(--vk-transition-fast); }
  .tool:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .now { padding: 0 10px; border-right: 1px solid var(--_line); font-weight: 500; }
  .now.past { background: var(--vk-color-text); color: var(--vk-color-surface); }
  .zoom { position: absolute; left: ${GUTTER}px; right: 0; bottom: 0; height: 14px; z-index: 6; background: var(--_bg); border-top: 1px solid var(--_line); touch-action: none; }
  .thumb { position: absolute; top: 2px; bottom: 2px; background: var(--vk-color-border-strong); cursor: grab; }
  .thumb i { position: absolute; top: 0; bottom: 0; width: 8px; background: var(--vk-color-text-secondary); cursor: ew-resize; }
  .thumb i:first-child { left: 0; }
  .thumb i:last-child { right: 0; }
  .size { position: absolute; left: 0; right: 0; bottom: -5px; height: 9px; cursor: row-resize; z-index: 7; touch-action: none; }
  .size::after { content: ''; position: absolute; inset: 4px 0 auto; height: 2px; transition: background-color var(--vk-transition-fast); }
  .size:focus-visible { outline: none; }
  .size:hover::after, .size:focus-visible::after { background: var(--vk-color-primary); }
  .sr-only { position: absolute; width: 1px; height: 1px; margin: 0; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  [hidden] { display: none !important; }
  @media (pointer: coarse) { .tool { width: 40px; } }
  @container (max-width: 45rem) { .opt { display: none; } }
`;

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const json = (text) => { try { return JSON.parse(text || '[]'); } catch { return []; } };
/** Milliseconds, from a number, a Date or an ISO string. */
const toMs = (v) => (v == null || v === '' ? null : typeof v === 'number' ? v : Number.isFinite(Number(v)) ? Number(v) : new Date(v).getTime());
const STATES = ['active', 'queued', 'waiting'];

/**
 * @vk-component
 * What happened over time, with a playhead: one thin strip, or a lane for each worker or step when it is dragged taller. The reader moves the playhead to look at an earlier moment, zooms with ctrl or cmd and the wheel or a pinch, and moves sideways with shift and the wheel. `lanes`, `spans`, `marks`, `start`, `end` and `at` are also properties that take arrays and milliseconds; set `formatClock(ms, seconds)` and `formatDay(ms)` to write times your own way.
 * @category data-display
 * @attr lanes string - JSON [{ id, name }], top to bottom; a lane without spans is left out
 * @attr spans string - JSON [{ lane, from, to, state: active|queued|waiting, label, laneLabel, info, who: { name, face, picture } }]. No `to` means it still goes on. `label` can be a list from long to short, and the first that fits is drawn; `laneLabel` replaces it in the lanes. `info` is the sentence for the pointer and for screen readers. `face` is a seed for a generated agent face
 * @attr marks string - JSON [{ at, label, icon: branch|file|image|list|message|terminal|video }]
 * @attr start string - Beginning, as milliseconds or an ISO date; by default the first span
 * @attr end string - End, by default the end of the last span; move it on for something that still runs
 * @attr at string - Where the playhead is; without it, at the end
 * @attr step number default=60000 - Milliseconds that an arrow key moves; ten steps are the closest zoom
 * @attr height number default=36 - From 110 there are lanes
 * @attr max-height number default=420
 * @attr label string default=Time - Accessible name
 * @attr now-label string default=Now - What the end is called
 * @event vk-seek - { at: number|null } null means the end
 * @event vk-resize - { height: number }
 * @example <vk-time-bar start="2026-01-05T09:00Z" end="2026-01-05T10:00Z" lanes='[{"id":"build","name":"Build"}]' spans='[{"lane":"build","from":"2026-01-05T09:05Z","to":"2026-01-05T09:40Z","state":"active","label":"Build","info":"Build ran 35 min"}]'></vk-time-bar>
 */
export class VkTimeBar extends VkBase {
  static tag = 'vk-time-bar';
  static observedAttributes = ['lanes', 'spans', 'marks', 'start', 'end', 'at', 'step', 'height', 'max-height', 'label', 'now-label'];

  constructor() {
    super();
    /** @type {{ id: string, name: string }[]} */
    this._lanes = [];
    this._spans = [];
    this._marks = [];
    this._start = null;
    this._end = null;
    this._at = null;
    this._height = THIN;
    this._maxHeight = 420;
    /** What is zoomed to, or null for all of it. */
    this._range = null;
    this._laneHeight = 34;
    this._scroll = 0;
    this._width = 0;
    this._queued = false;
    this._touches = new Map();
    this._drawn = new WeakMap();
    this._observer = null;
    /** Writes a time of day. @type {((ms: number, seconds: boolean) => string) | null} */
    this.formatClock = null;
    /** Writes a date. @type {((ms: number) => string) | null} */
    this.formatDay = null;
  }

  get lanes() { return this._lanes; }
  set lanes(v) { this._lanes = v ?? []; this._later(); }

  /** @returns {{ lane: string, from: number, to: number|null, state: string, label?: string|string[], laneLabel?: string|string[], info?: string, who?: { name: string, face?: string, picture?: string } }[]} */
  get spans() { return this._spans; }
  set spans(v) {
    this._spans = (v ?? []).map((s) => ({ ...s, from: toMs(s.from), to: toMs(s.to), state: STATES.includes(s.state) ? s.state : 'active' }));
    this._later();
  }

  /** @returns {{ at: number, label: string, icon?: string }[]} */
  get marks() { return this._marks; }
  set marks(v) {
    this._marks = (v ?? []).map((m) => ({ ...m, at: toMs(m.at) })).sort((a, b) => a.at - b.at);
    this._later();
  }

  /** @returns {number} */
  get start() { return this._start ?? this._spans.reduce((least, s) => Math.min(least, s.from), this.end); }
  set start(v) { this._start = toMs(v); this._later(); }

  /** @returns {number} */
  get end() {
    if (this._end !== null) return this._end;
    const times = this._spans.flatMap((s) => [s.from, s.to ?? s.from]);
    return times.length ? Math.max(...times) : this._start ?? 0;
  }
  set end(v) { this._end = toMs(v); this._later(); }

  /** Where the playhead is, or null at the end. @returns {number|null} */
  get at() { return this._at; }
  set at(v) { this._at = toMs(v); this._later(); }

  get step() { return Number(this.getAttribute('step')) || MINUTE; }
  set step(v) { this.setAttribute('step', String(v)); }

  get height() { return this._height; }
  set height(v) { this._height = Number(v) || THIN; this._later(); }

  get maxHeight() { return this._maxHeight; }
  set maxHeight(v) { this._maxHeight = Number(v) || 420; this._later(); }

  /** Show all of it again. */
  reset() {
    this._range = null;
    this._scroll = 0;
    this._later();
  }

  /** Focus goes to the playhead, which the arrow keys move. */
  focus(options) { this.$('.head')?.focus(options); }

  connectedCallback() {
    super.connectedCallback();
    this._observer = new ResizeObserver(([e]) => {
      this._width = e.contentRect.width;
      this._later();
    });
    this._observer.observe(this.$('.track'));
    this._draw();
  }

  disconnectedCallback() {
    this._observer?.disconnect();
    this._touches.clear();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'lanes' || name === 'spans' || name === 'marks') this[name] = json(newVal);
    else if (name === 'max-height') this.maxHeight = newVal;
    else if (name === 'start' || name === 'end' || name === 'at' || name === 'height') this[name] = newVal;
    else this._later();
  }

  /** Several properties set at once are one drawing. */
  _later() {
    if (this._queued || !this.isConnected) return;
    this._queued = true;
    queueMicrotask(() => { this._queued = false; if (this.isConnected) this._draw(); });
  }

  get _tall() { return this._height >= TALL; }
  get _least() { return this.step * 10; }
  /** A little more than there is, so that the playhead at the end is not on the edge. */
  get _full() { return { from: this.start, to: this.end + Math.max(this.step * 2, (this.end - this.start) * 0.02) }; }
  get _view() { return clampRange(this._range ?? this._full, this._full, this._least); }
  get _left() { return this._tall ? GUTTER : 0; }
  get _room() { return Math.max(0, this._width - this._left); }
  get _used() { const with_ = new Set(this._spans.map((s) => s.lane)); return this._lanes.filter((l) => with_.has(l.id)); }
  get _maxScroll() { return this._tall ? Math.max(0, this._used.length * this._laneHeight - (this._height - HEAD - 16)) : 0; }

  /** Never taller than its lanes, nor than `max-height`. */
  _fit(height) { return Math.max(TALL, Math.min(height, this._maxHeight, HEAD + 16 + this._used.length * this._laneHeight)); }
  _x(time) { const v = this._view; return this._left + ((time - v.from) / span(v)) * this._room; }
  _time(x) { const v = this._view; return v.from + ((x - this._left) / Math.max(1, this._room)) * span(v); }
  _local(clientX) { return clientX - this.$('.track').getBoundingClientRect().left; }

  _write(time, options) {
    const lang = this.closest('[lang]')?.getAttribute('lang') || undefined;
    try { return new Intl.DateTimeFormat(lang, options).format(time); } catch { return new Intl.DateTimeFormat(undefined, options).format(time); }
  }
  _clock(time) {
    const seconds = span(this._view) < 10 * MINUTE;
    if (this.formatClock) return this.formatClock(time, seconds);
    return this._write(time, { hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: 'h23' });
  }
  _day(time) { return this.formatDay ? this.formatDay(time) : this._write(time, { day: 'numeric', month: 'short' }); }
  /** Time of day, with the date when it is not the day of the end. */
  _moment(time) {
    const same = new Date(time).toDateString() === new Date(this.end).toDateString();
    return same ? this._clock(time) : `${this._day(time)}, ${this._clock(time)}`;
  }

  _seek(time) {
    const t = Math.max(this.start, Math.min(time, this.end));
    this._at = t >= this.end - this.step / 4 ? null : t;
    this._later();
    this.emit('vk-seek', { at: this._at });
  }
  _toEnd() {
    this._at = null;
    this._later();
    this.emit('vk-seek', { at: null });
  }
  _zoom(factor, anchor) {
    this._range = zoomRange(this._view, factor, anchor, this._full, this._least);
    this._later();
  }
  _pan(by) {
    this._range = panRange(this._view, by, this._full);
    this._later();
  }
  _scrollTo(y) {
    this._scroll = Math.max(0, Math.min(this._maxScroll, y));
    this._later();
  }
  _setHeight(height) {
    this._height = height < 60 ? THIN : this._fit(height);
    this._later();
    this.emit('vk-resize', { height: this._height });
  }
  _toggle() { this._setHeight(this._tall ? THIN : this._maxHeight); }

  _onWheel(e) {
    const unit = e.deltaMode === 1 ? 16 : 1;
    const dx = e.deltaX * unit;
    const dy = e.deltaY * unit;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      this._zoom(Math.exp(dy * 0.004), this._time(this._local(e.clientX)));
      return;
    }
    if (e.altKey) {
      if (!this._tall) return;
      e.preventDefault();
      this._laneHeight = Math.min(88, Math.max(22, this._laneHeight - (dy || dx) * 0.1));
      this._later();
      return;
    }
    const side = e.shiftKey ? dx || dy : Math.abs(dx) > Math.abs(dy) ? dx : 0;
    if (side) {
      e.preventDefault();
      this._pan((side / Math.max(1, this._room)) * span(this._view));
    } else if (this._maxScroll > 0) {
      e.preventDefault();
      this._scrollTo(this._scroll + dy);
    }
  }

  _onDown(e) {
    if (e.button !== 0 || e.target.closest('.mark, .zoom')) return;
    e.preventDefault();
    this.focus({ preventScroll: true });
    this.$('.track').setPointerCapture(e.pointerId);
    this._touches.set(e.pointerId, e.clientX);
    if (this._touches.size === 1) this._seek(this._time(this._local(e.clientX)));
  }

  _onMove(e) {
    this._hover(e);
    if (!this._touches.has(e.pointerId)) return;
    if (this._touches.size === 2) {
      const before = [...this._touches.values()];
      this._touches.set(e.pointerId, e.clientX);
      const after = [...this._touches.values()];
      const gap = (v) => Math.max(8, Math.abs(v[0] - v[1]));
      const middle = (v) => this._local((v[0] + v[1]) / 2);
      const next = zoomRange(this._view, gap(before) / gap(after), this._time(middle(before)), this._full, this._least);
      this._range = panRange(next, ((middle(before) - middle(after)) / Math.max(1, this._room)) * span(next), this._full);
      this._later();
      return;
    }
    this._touches.set(e.pointerId, e.clientX);
    this._seek(this._time(this._local(e.clientX)));
  }

  _onUp(e) {
    this._touches.delete(e.pointerId);
    if (e.pointerType === 'touch') this.$('.hover').hidden = true;
  }

  _hover(e) {
    const tip = this.$('.hover');
    const x = this._local(e.clientX);
    tip.hidden = (e.pointerType === 'touch' && !this._touches.has(e.pointerId)) || x < this._left;
    if (tip.hidden) return;
    const info = e.target.closest?.('.bar')?.dataset.info;
    tip.textContent = `${this._moment(this._time(x))}${info ? ` · ${info}` : ''}`;
    tip.style.left = `${x}px`;
    tip.classList.toggle('flip', x > this._width / 2);
  }

  _onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const at = this._at ?? this.end;
    const step = this.step * (e.shiftKey ? 10 : 1);
    const act = {
      ArrowLeft: () => this._seek(at - step),
      ArrowRight: () => this._seek(at + step),
      Home: () => this._seek(this.start),
      End: () => this._toEnd(),
      '+': () => this._zoom(0.7, at),
      '=': () => this._zoom(0.7, at),
      '-': () => this._zoom(1.4, at),
      0: () => { this._range = null; this._later(); },
      ArrowDown: () => this._scrollTo(this._scroll + this._laneHeight),
      ArrowUp: () => this._scrollTo(this._scroll - this._laneHeight),
    }[e.key];
    if (!act) return;
    e.preventDefault();
    act();
  }

  /** Runs `move` until the pointer that `e` put down is up again. */
  _drag(e, el, move) {
    e.preventDefault();
    e.stopPropagation();
    el.setPointerCapture(e.pointerId);
    const stop = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', stop);
      el.removeEventListener('pointercancel', stop);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
  }

  /** Drag the thumb to move, or one of its ends to zoom. */
  _onThumb(e) {
    const { side } = e.target.dataset;
    const bar = this.$('.zoom');
    const was = this._view;
    this._drag(e, bar, (m) => {
      const by = ((m.clientX - e.clientX) / bar.clientWidth) * span(this._full);
      const least = this._least;
      if (side === 'from') this._range = clampRange({ from: Math.min(was.from + by, was.to - least), to: was.to }, this._full, least);
      else if (side === 'to') this._range = clampRange({ from: was.from, to: Math.max(was.to + by, was.from + least) }, this._full, least);
      else this._range = panRange(was, by, this._full);
      this._later();
    });
  }

  _onSizeKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (e.key === 'ArrowDown') this._setHeight(this._tall ? this._height + 24 : TALL);
    else this._setHeight(this._height - 24 < TALL ? THIN : this._height - 24);
  }

  _barHtml(s, top, height) {
    const from = this._x(s.from);
    const to = this._x(s.to ?? this.end);
    if (to < this._left || from > this._width) return '';
    const a = Math.max(from, this._left - 4);
    const width = Math.max(2, Math.min(to, this._width + 4) - a - 1);
    const who = height >= 20 && s.who && s.state !== 'queued';
    const room = width - (who ? 28 : 10);
    const words = list(this._tall ? s.laneLabel ?? s.label : s.label);
    const text = height >= 13 ? words.find((w) => room >= w.length * LETTER) : '';
    return `<div class="bar ${s.state}${this._at !== null && s.from > this._at ? ' later' : ''}" part="bar ${s.state}" data-info="${escapeHtml(s.info ?? words[0])}" style="left:${a}px;width:${width}px;top:${top}px;height:${height}px">${who && width >= 26 ? whoHtml(s.who, 18) : ''}${text ? `<span>${escapeHtml(text)}</span>` : ''}</div>`;
  }

  _marksHtml() {
    let last = -Infinity;
    return this._marks.map((m, i) => {
      const x = this._x(m.at);
      if (x < this._left + 6 || x > this._width || x - last < 20) return '';
      last = x;
      const when = this._moment(m.at);
      return `<button type="button" class="mark" data-mark="${i}" style="left:${x}px" title="${escapeHtml(`${when} ${m.label}`)}" aria-label="${escapeHtml(`Go to ${when}: ${m.label}`)}">${lineIcon(MARKS[m.icon] ?? MARKS.file, 12)}</button>`;
    }).join('');
  }

  _lanesHtml() {
    return this._used.map((lane, i) => `<div class="lane" style="top:${i * this._laneHeight - this._scroll}px;height:${this._laneHeight}px"><div class="name">${escapeHtml(lane.name)}</div>${this._spans.filter((s) => s.lane === lane.id).map((s) => this._barHtml(s, 4, this._laneHeight - 9)).join('')}</div>`).join('');
  }

  _stripHtml() {
    const end = this.end;
    // What still goes on shares its time with what starts now.
    const { row, of } = packRows(this._spans.map((s) => ({ from: s.from, to: s.to ?? end + this.step })));
    return this._spans.map((s, i) => {
      const height = (this._height - 8 - (of[i] - 1) * 2) / of[i];
      return this._barHtml(s, 3 + row[i] * (height + 2), height);
    }).join('');
  }

  /** Only what changed is written, so that a button under the pointer or in focus stays. */
  _set(selector, html) {
    const el = this.$(selector);
    if (this._drawn.get(el) === html) return;
    const focused = this._shadow.activeElement?.dataset.mark;
    this._drawn.set(el, html);
    el.innerHTML = html;
    if (focused !== undefined && !this._shadow.activeElement) el.querySelector(`[data-mark="${focused}"]`)?.focus({ preventScroll: true });
  }

  _draw() {
    if (!this.$('.track')) return;
    if (this._tall) this._height = this._fit(this._height);
    this._scroll = Math.min(this._scroll, this._maxScroll);
    this.style.height = `${this._height}px`;
    const tall = this._tall;
    const view = this._view;
    const full = this._full;
    const at = this._at ?? this.end;
    const x = this._x(at);
    const now = this.getAttribute('now-label') || 'Now';

    for (const el of this.$$('.corner, .ruler, .grids, .marks, .lanes, .zoom')) el.hidden = !tall;
    this.$('.strip').hidden = tall;
    if (tall) {
      const times = ticks(view, this._room, span(view) < 10 * MINUTE ? 84 : 72, -new Date(this.end).getTimezoneOffset() * MINUTE).filter((t) => this._x(t) < this._width - 38);
      const midnight = (t) => { const d = new Date(t); return !d.getHours() && !d.getMinutes() && !d.getSeconds(); };
      this._set('.ruler', times.map((t) => `<span class="tick" style="left:${this._x(t)}px">${escapeHtml(midnight(t) ? this._day(t) : this._clock(t))}</span>`).join(''));
      this._set('.grids', times.map((t) => `<div class="grid" style="left:${this._x(t)}px"></div>`).join(''));
      this._set('.marks', this._marksHtml());
      this._set('.lanes', this._lanesHtml());
      const thumb = this.$('.thumb');
      thumb.style.left = `${((view.from - full.from) / span(full)) * 100}%`;
      thumb.style.width = `max(24px, ${(span(view) / span(full)) * 100}%)`;
    } else {
      this._set('.strip', this._stripHtml());
    }
    this._set('.list', this._spans.map((s) => `<li>${escapeHtml(`${this._moment(s.from)}: ${s.info ?? list(s.label)[0] ?? ''}`)}</li>`).join(''));

    const label = this.getAttribute('label') || 'Time';
    const head = this.$('.head');
    head.style.left = `${x}px`;
    head.style.opacity = x >= this._left - 1 && x <= this._width + 1 ? '1' : '0';
    head.setAttribute('aria-label', `${label}. Arrow keys move, plus and minus zoom`);
    head.setAttribute('aria-valuemin', String(Math.floor(this.start)));
    head.setAttribute('aria-valuemax', String(Math.floor(this.end)));
    head.setAttribute('aria-valuenow', String(Math.floor(at)));
    head.setAttribute('aria-valuetext', this._at === null ? now : this._moment(at));

    const back = this.$('.now');
    back.classList.toggle('past', this._at !== null);
    back.textContent = this._at === null ? now : this._clock(this._at);
    back.title = this._at === null ? '' : `Back to ${now.toLowerCase()}`;
    this.$('.all').hidden = !this._range;
    const lanes = this.$('.lanes-toggle');
    lanes.setAttribute('aria-expanded', String(tall));
    lanes.setAttribute('aria-label', tall ? 'Make it thin' : 'Show lanes');
    lanes.title = tall ? 'Make it thin' : 'Show lanes';
    this._set('.lanes-toggle', lineIcon(tall ? CHEVRON_UP : CHEVRON_DOWN));
  }

  render() {
    if (this.$('.track')) return;
    const tool = (name, label, key, icon) => `<button type="button" class="tool opt ${name}" aria-label="${label}" title="${label} (${key})">${lineIcon(icon)}</button>`;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="wrap" part="base">
        <div class="track" part="track">
          <div class="corner"></div><div class="ruler"></div><div class="grids"></div><div class="marks"></div><div class="lanes"></div><div class="strip"></div>
          <div class="zoom"><div class="thumb"><i data-side="from"></i><i data-side="to"></i></div></div>
          <div class="head" part="playhead" role="slider" tabindex="0"></div>
          <ul class="list sr-only" aria-label="What happened"></ul>
          <div class="hover" part="tooltip" hidden></div>
        </div>
        <div class="tools" part="tools"><button type="button" class="now"></button>${tool('out', 'Zoom out', '-', MINUS)}${tool('in', 'Zoom in', '+', PLUS)}${tool('all', 'Show all of it', '0', FIT)}<button type="button" class="tool lanes-toggle"></button></div>
      </div>
      <div class="size" role="separator" aria-orientation="horizontal" aria-label="Height" tabindex="0"></div>
    `;
    const track = this.$('.track');
    track.addEventListener('wheel', (e) => this._onWheel(e), { passive: false });
    track.addEventListener('pointerdown', (e) => this._onDown(e));
    track.addEventListener('pointermove', (e) => this._onMove(e));
    track.addEventListener('pointerup', (e) => this._onUp(e));
    track.addEventListener('pointercancel', (e) => this._onUp(e));
    track.addEventListener('pointerleave', () => { this.$('.hover').hidden = true; });
    track.addEventListener('keydown', (e) => this._onKey(e));
    this.$('.marks').addEventListener('click', (e) => {
      const mark = e.target.closest('.mark');
      if (mark) this._seek(this._marks[Number(mark.dataset.mark)].at);
    });
    this.$('.zoom').addEventListener('pointerdown', (e) => this._onThumb(e));
    this.$('.now').addEventListener('click', () => this._toEnd());
    this.$('.out').addEventListener('click', () => this._zoom(1.5, this._at ?? this.end));
    this.$('.in').addEventListener('click', () => this._zoom(0.66, this._at ?? this.end));
    this.$('.all').addEventListener('click', () => { this._range = null; this._later(); });
    this.$('.lanes-toggle').addEventListener('click', () => this._toggle());
    const size = this.$('.size');
    size.addEventListener('pointerdown', (e) => {
      const was = this._height;
      this._drag(e, size, (m) => this._setHeight(was + m.clientY - e.clientY));
    });
    size.addEventListener('dblclick', () => this._toggle());
    size.addEventListener('keydown', (e) => this._onSizeKey(e));
  }
}

VkTimeBar.define();
