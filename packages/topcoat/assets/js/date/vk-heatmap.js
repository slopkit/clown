import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const CHEVRON_LEFT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHEVRON_RIGHT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-sm);
    overflow: hidden;
    user-select: none;
    --vk-heatmap-0: var(--vk-color-surface-sunken);
    --vk-heatmap-1: color-mix(in srgb, var(--vk-color-success) 22%, var(--vk-color-surface-sunken));
    --vk-heatmap-2: color-mix(in srgb, var(--vk-color-success) 45%, var(--vk-color-surface-sunken));
    --vk-heatmap-3: color-mix(in srgb, var(--vk-color-success) 72%, var(--vk-color-surface-sunken));
    --vk-heatmap-4: var(--vk-color-success);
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

  .year-label {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-base);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    line-height: var(--vk-line-height-tight);
  }

  .months-scroll {
    overflow-x: auto;
    padding: var(--vk-spacing-md) var(--vk-spacing-lg) var(--vk-spacing-lg);
    -webkit-overflow-scrolling: touch;
  }

  .months-row {
    display: flex;
    gap: var(--vk-spacing-md);
    min-width: min-content;
  }

  .month {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-xs);
  }

  .month-label {
    display: block;
    width: 100%;
    padding: 0;
    margin: 0;
    background: transparent;
    border: none;
    border-radius: var(--vk-radius-sm);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-secondary);
    text-align: left;
    cursor: pointer;
    transition:
      background var(--vk-transition-fast),
      color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  .month-label:hover {
    color: var(--vk-color-text);
    background: var(--vk-color-surface-hover);
  }
  .month-label:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }
  .month-label.selected {
    color: var(--vk-color-primary);
    font-weight: var(--vk-font-weight-semibold);
  }

  .month-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }

  .cell {
    width: 11px;
    height: 11px;
    border-radius: 2px;
    border: 1px solid transparent;
    padding: 0;
    cursor: pointer;
    transition:
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      transform var(--vk-transition-fast);
  }
  .cell:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
    z-index: 1;
  }
  .cell:hover:not(.empty) {
    border-color: var(--vk-color-border-strong);
  }
  .cell.empty {
    visibility: hidden;
    pointer-events: none;
  }

  .cell.intensity-0 { background: var(--vk-heatmap-0); }
  .cell.intensity-1 { background: var(--vk-heatmap-1); }
  .cell.intensity-2 { background: var(--vk-heatmap-2); }
  .cell.intensity-3 { background: var(--vk-heatmap-3); }
  .cell.intensity-4 { background: var(--vk-heatmap-4); }

  .cell.selected {
    border-color: var(--vk-color-primary);
    box-shadow: inset 0 0 0 1px var(--vk-color-primary);
  }

  .month.selected-month .cell:not(.empty) {
    outline: 1px solid color-mix(in srgb, var(--vk-color-primary) 35%, transparent);
    outline-offset: -1px;
  }
`;

/** @param {number} count */
function intensityLevel(count) {
  if (!count || count <= 0) return 0;
  if (count <= 4) return 1;
  if (count <= 19) return 2;
  if (count <= 49) return 3;
  return 4;
}

/**
 * @vk-component
 * GitHub-style yearly activity heatmap with selectable days and months.
 * @category date
 * @attr year number default=current year
 * @attr data string - JSON array of { month: 1-12, day: 1-31, count }
 * @attr selected-month number - Highlighted month (1-12)
 * @attr selected-day number - Highlighted day (1-31)
 * @event vk-select - { year, month, day?, count? }
 * @event vk-year-change - { year }
 * @example <vk-heatmap year="2026" data='[{"month":6,"day":20,"count":12}]'></vk-heatmap>
 */
export class VkHeatmap extends VkBase {
  static tag = 'vk-heatmap';
  static observedAttributes = ['year', 'data', 'selected-month', 'selected-day'];

  get year() {
    const raw = this.getAttribute('year');
    if (raw == null || raw === '') return new Date().getFullYear();
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : new Date().getFullYear();
  }
  set year(v) { this.setAttribute('year', String(v)); }

  get selectedMonth() {
    const raw = this.getAttribute('selected-month');
    if (raw == null || raw === '') return null;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : null;
  }
  set selectedMonth(v) {
    if (v == null) this.removeAttribute('selected-month');
    else this.setAttribute('selected-month', String(v));
  }

  get selectedDay() {
    const raw = this.getAttribute('selected-day');
    if (raw == null || raw === '') return null;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : null;
  }
  set selectedDay(v) {
    if (v == null) this.removeAttribute('selected-day');
    else this.setAttribute('selected-day', String(v));
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    if (e.target.closest('.prev')) {
      this._changeYear(this.year - 1);
      return;
    }
    if (e.target.closest('.next')) {
      this._changeYear(this.year + 1);
      return;
    }

    const monthBtn = e.target.closest('.month-label');
    if (monthBtn) {
      const month = parseInt(monthBtn.dataset.month, 10);
      this.selectedMonth = month;
      this.removeAttribute('selected-day');
      this.emit('vk-select', { year: this.year, month });
      this.render();
      return;
    }

    const cell = e.target.closest('.cell:not(.empty)');
    if (!cell) return;

    const month = parseInt(cell.dataset.month, 10);
    const day = parseInt(cell.dataset.day, 10);
    const count = parseInt(cell.dataset.count, 10) || 0;

    this.selectedMonth = month;
    this.selectedDay = day;
    this.emit('vk-select', { year: this.year, month, day, count });
    this.render();
  }

  _changeYear(year) {
    this.year = year;
    this.emit('vk-year-change', { year });
  }

  _parseData() {
    try {
      const parsed = JSON.parse(this.getAttribute('data') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /** @returns {Map<string, number>} */
  _countMap() {
    const map = new Map();
    for (const entry of this._parseData()) {
      const month = entry?.month;
      const day = entry?.day;
      const count = entry?.count ?? 0;
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        map.set(`${month}-${day}`, count);
      }
    }
    return map;
  }

  _renderMonth(monthIndex, counts, selMonth, selDay, year) {
    const month = monthIndex + 1;
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthOnlySelected = selMonth === month && selDay == null;
    const cells = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push('<span class="cell empty" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const count = counts.get(`${month}-${day}`) ?? 0;
      const level = intensityLevel(count);
      const isSelected = selMonth === month && selDay === day;
      let cls = `cell intensity-${level}`;
      if (isSelected) cls += ' selected';

      const label = `${MONTHS_FULL[monthIndex]} ${day}, ${year}${count ? ` — ${count} activities` : ''}`;
      cells.push(
        `<button type="button" class="${cls}" part="cell"
          data-month="${month}" data-day="${day}" data-count="${count}"
          aria-label="${escapeHtml(label)}"
          title="${escapeHtml(label)}"></button>`
      );
    }

    const remainder = (7 - (cells.length % 7)) % 7;
    for (let i = 0; i < remainder; i++) {
      cells.push('<span class="cell empty" aria-hidden="true"></span>');
    }

    const labelCls = monthOnlySelected ? 'month-label selected' : 'month-label';

    return `
      <div class="month${monthOnlySelected ? ' selected-month' : ''}" part="month">
        <button type="button" class="${labelCls}" data-month="${month}"
          aria-label="Select ${escapeHtml(MONTHS_FULL[monthIndex])} ${year}">
          ${escapeHtml(MONTHS_SHORT[monthIndex])}
        </button>
        <div class="month-grid" role="grid" aria-label="${escapeHtml(MONTHS_FULL[monthIndex])} ${year}">
          ${cells.join('')}
        </div>
      </div>
    `;
  }

  render() {
    const year = this.year;
    const counts = this._countMap();
    const selMonth = this.selectedMonth;
    const selDay = this.selectedDay;

    const months = Array.from({ length: 12 }, (_, i) =>
      this._renderMonth(i, counts, selMonth, selDay, year)
    ).join('');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header">
        <button class="nav-btn prev" type="button" aria-label="Previous year">${CHEVRON_LEFT}</button>
        <span class="year-label" part="year">${year}</span>
        <button class="nav-btn next" type="button" aria-label="Next year">${CHEVRON_RIGHT}</button>
      </div>
      <div class="months-scroll" part="scroll">
        <div class="months-row" part="months">${months}</div>
      </div>
    `;
  }
}

VkHeatmap.define();
