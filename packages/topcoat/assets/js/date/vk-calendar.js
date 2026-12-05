import { VkBase } from '@slopkit/core/vk-base.js';

const CHEVRON_LEFT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHEVRON_RIGHT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const styles = `
  :host {
    display: inline-block;
    font-family: var(--vk-font-family);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-sm);
    overflow: hidden;
    user-select: none;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    background: var(--vk-color-surface);
    border-bottom: 1px solid var(--vk-color-border);
  }

  .nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 2rem;
    height: 2rem;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: var(--vk-radius-md);
    cursor: pointer;
    color: var(--vk-color-text-secondary);
    transition:
      background var(--vk-transition-fast),
      color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  .nav-btn:hover {
    background: var(--vk-color-surface-hover);
    color: var(--vk-color-text);
  }
  .nav-btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .month-year {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-base);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    line-height: var(--vk-line-height-tight);
  }

  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    font-weight: var(--vk-font-weight-medium);
    text-transform: uppercase;
    letter-spacing: var(--vk-tracking-wide);
    padding: var(--vk-spacing-sm) var(--vk-spacing-md) var(--vk-spacing-xs);
    border-bottom: 1px solid var(--vk-color-border);
  }

  .weekdays abbr {
    text-decoration: none;
    cursor: inherit;
  }

  .days {
    display: flex;
    flex-direction: column;
    text-align: center;
    padding: var(--vk-spacing-sm) var(--vk-spacing-md) var(--vk-spacing-md);
    gap: var(--vk-spacing-2xs);
  }

  .week {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: var(--vk-spacing-2xs);
  }

  .day {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 2.25rem;
    min-height: 2.25rem;
    border-radius: var(--vk-radius-md);
    cursor: pointer;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
    transition:
      background var(--vk-transition-fast),
      color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  .day:hover { background: var(--vk-color-surface-hover); }
  .day:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .day.other { color: var(--vk-color-text-muted); cursor: default; }
  .day.other:hover { background: transparent; }

  .day[aria-disabled="true"] {
    color: var(--vk-color-text-muted);
    opacity: 0.4;
    cursor: not-allowed;
  }
  .day[aria-disabled="true"]:hover { background: transparent; }

  .day.today {
    color: var(--vk-color-primary);
    font-weight: var(--vk-font-weight-semibold);
    box-shadow: inset 0 0 0 1.5px var(--vk-color-primary);
  }
  .day.today.selected,
  .day.today.range-start,
  .day.today.range-end {
    box-shadow: none;
  }

  .day.selected {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    font-weight: var(--vk-font-weight-semibold);
    box-shadow: var(--vk-shadow-xs);
  }
  .day.selected:hover { background: var(--vk-color-primary-hover); }

  :host([range]) .day.in-range {
    background: var(--vk-color-primary-light);
    border-radius: 0;
    color: var(--vk-color-primary);
  }
  :host([range]) .day.range-start {
    border-radius: var(--vk-radius-md) 0 0 var(--vk-radius-md);
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs);
  }
  :host([range]) .day.range-end {
    border-radius: 0 var(--vk-radius-md) var(--vk-radius-md) 0;
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs);
  }
  :host([range]) .day.range-start.range-end {
    border-radius: var(--vk-radius-md);
  }
`;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

/** @param {Date} d */
function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * @vk-component
 * Date picker calendar with keyboard navigation.
 * @category date
 * @attr value string - ISO date YYYY-MM-DD
 * @attr min string
 * @attr max string
 * @attr range boolean - Range selection mode
 * @slot default - Main content
 * @event vk-change - { value: string }
 * @example <vk-calendar value="2026-06-20"></vk-calendar>
 */
export class VkCalendar extends VkBase {
  static tag = 'vk-calendar';
  static observedAttributes = ['value', 'range', 'min', 'max'];
  _viewYear = 0;
  _viewMonth = 0;
  _focusDate = null;
  _shouldFocusCell = false;

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); this.render(); }

  get range() { return this.hasAttribute('range'); }
  set range(v) { this.toggleAttribute('range', v); }

  get min() { return this.getAttribute('min') || ''; }
  set min(v) { this.setAttribute('min', v); }

  get max() { return this.getAttribute('max') || ''; }
  set max(v) { this.setAttribute('max', v); }

  connectedCallback() {
    const now = new Date();
    this._viewYear = now.getFullYear();
    this._viewMonth = now.getMonth();
    this._initFocusDate();
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
  }

  _initFocusDate() {
    const first = this.value.split(',').map(v => v.trim()).filter(Boolean)[0];
    const parsed = first ? new Date(`${first}T00:00:00`) : null;
    if (parsed && !isNaN(parsed)) {
      this._focusDate = parsed;
      this._viewYear = parsed.getFullYear();
      this._viewMonth = parsed.getMonth();
    } else {
      this._focusDate = new Date(this._viewYear, this._viewMonth, 1);
    }
  }

  _prevMonth() {
    this._viewMonth--;
    if (this._viewMonth < 0) { this._viewMonth = 11; this._viewYear--; }
  }

  _nextMonth() {
    this._viewMonth++;
    if (this._viewMonth > 11) { this._viewMonth = 0; this._viewYear++; }
  }

  handleEvent(e) {
    if (e.type === 'keydown') { this._onKeydown(e); return; }

    if (e.target.closest('.prev')) {
      this._prevMonth();
      this.render();
      const btn = this._shadow.querySelector('.prev');
      if (btn) btn.focus();
      return;
    }
    if (e.target.closest('.next')) {
      this._nextMonth();
      this.render();
      const btn = this._shadow.querySelector('.next');
      if (btn) btn.focus();
      return;
    }

    const dayEl = e.target.closest('.day:not(.other)');
    if (!dayEl || dayEl.getAttribute('aria-disabled') === 'true') return;
    const day = parseInt(dayEl.dataset.day, 10);
    this._selectDay(day);
  }

  _onKeydown(e) {
    const focused = this._shadow.activeElement;
    if (!focused || !focused.classList || !focused.classList.contains('day')) return;
    if (focused.classList.contains('other')) return;

    const base = this._focusDate || new Date(this._viewYear, this._viewMonth, 1);
    let next = null;

    switch (e.key) {
      case 'ArrowLeft': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 1); break;
      case 'ArrowRight': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1); break;
      case 'ArrowUp': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() - 7); break;
      case 'ArrowDown': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 7); break;
      case 'Home': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() - base.getDay()); break;
      case 'End': next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + (6 - base.getDay())); break;
      case 'PageUp':
        next = e.shiftKey
          ? new Date(base.getFullYear() - 1, base.getMonth(), base.getDate())
          : new Date(base.getFullYear(), base.getMonth() - 1, base.getDate());
        break;
      case 'PageDown':
        next = e.shiftKey
          ? new Date(base.getFullYear() + 1, base.getMonth(), base.getDate())
          : new Date(base.getFullYear(), base.getMonth() + 1, base.getDate());
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this._selectDay(base.getDate(), base.getMonth(), base.getFullYear());
        return;
      default:
        return;
    }

    if (next) {
      e.preventDefault();
      this._moveFocus(next);
    }
  }

  _moveFocus(date) {
    this._focusDate = date;
    this._viewYear = date.getFullYear();
    this._viewMonth = date.getMonth();
    this._shouldFocusCell = true;
    this.render();
  }

  _selectDay(day, month = this._viewMonth, year = this._viewYear) {
    const selected = new Date(year, month, day);
    const iso = toISO(selected);

    if (this.min && iso < this.min) return;
    if (this.max && iso > this.max) return;

    this._focusDate = selected;
    this._viewYear = year;
    this._viewMonth = month;
    this._shouldFocusCell = true;

    if (this.range) {
      const current = this.value.split(',').filter(Boolean);
      if (current.length === 0 || current.length === 2) {
        this.value = iso;
      } else {
        const start = current[0];
        const end = iso > start ? iso : start;
        const newStart = iso < start ? iso : start;
        this.value = `${newStart},${end}`;
      }
    } else {
      this.value = iso;
    }
    this.emit('vk-change', { value: this.value });
  }

  _focusActiveCell() {
    if (!this._shouldFocusCell) return;
    this._shouldFocusCell = false;
    const cell = this._shadow.querySelector('.day[tabindex="0"]');
    if (cell) cell.focus();
  }

  render() {
    const year = this._viewYear;
    const month = this._viewMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const todayStr = toISO(new Date());
    const value = this.value;
    const vals = value ? value.split(',').map(v => v.trim()) : [];
    const rangeStart = vals[0] || null;
    const rangeEnd = vals[1] || null;
    const min = this.min;
    const max = this.max;
    const focusISO = this._focusDate ? toISO(this._focusDate) : null;
    const isRange = this.range;

    // Determine which in-month day should be the single tab stop. Prefer the
    // tracked focus date, otherwise today, otherwise the first of the month.
    const todayLocal = new Date();
    let tabStop = 1;
    if (focusISO && this._focusDate.getMonth() === month && this._focusDate.getFullYear() === year) {
      tabStop = this._focusDate.getDate();
    } else if (todayLocal.getFullYear() === year && todayLocal.getMonth() === month) {
      tabStop = todayLocal.getDate();
    }

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push(`<span class="day other" role="gridcell" aria-disabled="true">${daysInPrev - i}</span>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISO(new Date(year, month, d));
      const isToday = iso === todayStr;
      const isSelected = vals.includes(iso);
      const isStart = rangeStart === iso;
      const isEnd = rangeEnd === iso;
      const inRange = rangeStart && rangeEnd && iso >= rangeStart && iso <= rangeEnd;
      const disabled = (min && iso < min) || (max && iso > max);

      let cls = 'day';
      if (isToday) cls += ' today';
      if (isSelected && !inRange) cls += ' selected';
      if (isStart) cls += ' selected range-start';
      if (isEnd) cls += ' selected range-end';
      if (inRange && !isStart && !isEnd) cls += ' in-range';

      const tabindex = (d === tabStop) ? 0 : -1;
      const label = `${MONTHS[month]} ${d}, ${year}`;
      const attrs = [
        `class="${cls}"`,
        `part="day${isSelected || isStart || isEnd ? ' day-selected' : ''}"`,
        'role="gridcell"',
        `data-day="${d}"`,
        `tabindex="${tabindex}"`,
        `aria-label="${label}"`,
        `aria-selected="${isSelected ? 'true' : 'false'}"`,
      ];
      if (isToday) attrs.push('aria-current="date"');
      if (disabled) attrs.push('aria-disabled="true"');
      cells.push(`<span ${attrs.join(' ')}>${d}</span>`);
    }
    const totalCells = firstDay + daysInMonth;
    const remaining = (7 - (totalCells % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      cells.push(`<span class="day other" role="gridcell" aria-disabled="true">${i}</span>`);
    }

    // Group cells into week rows for valid grid semantics.
    let weeks = '';
    for (let i = 0; i < cells.length; i += 7) {
      weeks += `<div class="week" role="row">${cells.slice(i, i + 7).join('')}</div>`;
    }

    const weekdayCells = WEEKDAYS.map((d, i) =>
      `<span role="columnheader" aria-label="${WEEKDAYS_FULL[i]}"><abbr title="${WEEKDAYS_FULL[i]}">${d}</abbr></span>`
    ).join('');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header">
        <button class="nav-btn prev" type="button" aria-label="Previous month">${CHEVRON_LEFT}</button>
        <span class="month-year" id="vk-cal-label" aria-live="polite" part="label">${MONTHS[month]} ${year}</span>
        <button class="nav-btn next" type="button" aria-label="Next month">${CHEVRON_RIGHT}</button>
      </div>
      <div class="grid" role="grid" aria-labelledby="vk-cal-label"${isRange ? ' aria-multiselectable="true"' : ''}>
        <div class="weekdays" role="row" part="weekdays">${weekdayCells}</div>
        <div class="days" part="days">${weeks}</div>
      </div>
    `;

    this._focusActiveCell();
  }
}

VkCalendar.define();
