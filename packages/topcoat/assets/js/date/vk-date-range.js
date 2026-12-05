import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/date/vk-calendar.js';

const styles = `
  :host {
    display: inline-block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  label {
    display: block;
    margin-bottom: var(--vk-spacing-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
  }

  .summary {
    margin-bottom: var(--vk-spacing-sm);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
    min-height: 1.25em;
  }

  .summary:empty {
    display: none;
  }

  vk-calendar {
    display: block;
  }
`;

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function calendarValue(start, end) {
  if (start && end) return `${start},${end}`;
  if (start) return start;
  return '';
}

function summaryText(start, end) {
  if (!start) return '';
  if (!end) return `${formatDate(start)} — select end date`;
  return `${formatDate(start)} → ${formatDate(end)}`;
}

/**
 * @vk-component
 * Range picker built on vk-calendar — click start, then end.
 * @category date
 * @attr start string - ISO start date (YYYY-MM-DD)
 * @attr end string - ISO end date (YYYY-MM-DD)
 * @attr label string
 * @attr min string - Earliest selectable date
 * @attr max string - Latest selectable date
 * @slot default - Main content
 * @event vk-change - { start: string, end: string }
 * @example <vk-date-range label="Period" start="2026-01-01" end="2026-06-30"></vk-date-range>
 */
export class VkDateRange extends VkBase {
  static tag = 'vk-date-range';
  static observedAttributes = ['start', 'end', 'label', 'min', 'max'];

  constructor() {
    super();
    this._onCalendarChange = (e) => this._handleCalendarChange(e);
  }

  get start() { return this.getAttribute('start') || ''; }
  set start(v) { v ? this.setAttribute('start', v) : this.removeAttribute('start'); }

  get end() { return this.getAttribute('end') || ''; }
  set end(v) { v ? this.setAttribute('end', v) : this.removeAttribute('end'); }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.$('vk-calendar')?.removeEventListener('vk-change', this._onCalendarChange);
  }

  _handleCalendarChange(e) {
    const raw = e.detail?.value || '';
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    const start = parts[0] || '';
    const end = parts[1] || '';

    if (start !== this.start) this.start = start;
    if (end !== this.end) this.end = end;
    if (!end && this.hasAttribute('end')) this.removeAttribute('end');

    this._updateSummary(start, end);
    this.emit('vk-change', { start, end });
  }

  _updateSummary(start = this.start, end = this.end) {
    const el = this.$('.summary');
    if (el) el.textContent = summaryText(start, end);
  }

  render() {
    const label = this.getAttribute('label') || '';
    const start = this.start;
    const end = this.end;
    const min = this.getAttribute('min') || '';
    const max = this.getAttribute('max') || '';
    const value = calendarValue(start, end);

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${label ? `<label part="label">${escapeHtml(label)}</label>` : ''}
      <div class="summary" part="summary" aria-live="polite">${escapeHtml(summaryText(start, end))}</div>
      <vk-calendar
        part="calendar"
        range
        value="${escapeHtml(value)}"
        ${min ? `min="${escapeHtml(min)}"` : ''}
        ${max ? `max="${escapeHtml(max)}"` : ''}
      ></vk-calendar>
    `;

    this.$('vk-calendar')?.addEventListener('vk-change', this._onCalendarChange);
  }
}

VkDateRange.define();
