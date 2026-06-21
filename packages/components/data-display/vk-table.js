import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const STACK_ATTRS = [
  'data-vk-bp-xs',
  'data-vk-bp-sm',
  'data-vk-bp-md',
  'data-vk-bp-sidebar',
];

const styles = `
  :host {
    display: block;
    width: 100%;
    overflow-x: auto;
    color: var(--vk-color-text);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    box-shadow: var(--vk-shadow-xs);
    --vk-table-stack-bp: var(--vk-breakpoint-sm, 640px);
    --vk-table-stack-label-width: minmax(5.25rem, 36%);
    --vk-table-row-stripe: color-mix(in srgb, var(--vk-color-surface-alt) 38%, var(--vk-color-surface));
    --vk-table-col-stripe: color-mix(in srgb, var(--vk-color-surface-alt) 30%, var(--vk-color-surface));
  }

  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: var(--vk-table-layout, auto);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  :host(:not([data-stacked])) th:first-child,
  :host(:not([data-stacked])) td:first-child {
    width: var(--vk-table-first-col-width);
    min-width: var(--vk-table-first-col-width);
    word-break: break-word;
  }

  :host(:not([data-stacked])) th:not(:first-child),
  :host(:not([data-stacked])) td:not(:first-child) {
    width: auto;
    white-space: normal;
  }

  caption {
    text-align: left;
    padding: 0.75rem var(--vk-spacing-md);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-secondary);
    border-bottom: 1px solid var(--vk-color-border);
  }

  th {
    background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-xs);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    text-align: left;
    padding: 0.8rem var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border-strong);
    white-space: nowrap;
  }

  :host([sortable]) th {
    padding: 0;
  }

  .sort-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    width: 100%;
    padding: 0.75rem var(--vk-spacing-md);
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    color: inherit;
    background: transparent;
    border: none;
    text-align: left;
    cursor: pointer;
    user-select: none;
    transition: color var(--vk-transition-fast);
  }
  .sort-btn:hover { color: var(--vk-color-primary); }
  .sort-btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
    border-radius: var(--vk-radius-xs);
  }
  .sort {
    color: var(--vk-color-text-muted);
    font-size: 0.7em;
    opacity: 0;
    transition: opacity var(--vk-transition-fast);
  }
  .sort-btn:hover .sort { opacity: 0.5; }
  th[aria-sort="ascending"] .sort,
  th[aria-sort="descending"] .sort { opacity: 1; color: var(--vk-color-primary); }

  td {
    padding: 0.75rem var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
    color: var(--vk-color-text);
    transition: background var(--vk-transition-fast);
  }
  tbody tr:last-child td { border-bottom: none; }

  :host([striped]) tbody tr:nth-child(even) td {
    background: var(--vk-table-row-stripe);
  }

  :host([striped-cols]) thead th:nth-child(even) {
    background: color-mix(in srgb, var(--vk-color-surface-alt) 50%, var(--vk-color-surface-sunken));
  }

  :host([striped-cols]) tbody td:nth-child(even) {
    background: var(--vk-table-col-stripe);
  }

  :host([striped][striped-cols]) tbody tr:nth-child(even) td:nth-child(even) {
    background: color-mix(in srgb, var(--vk-color-surface-alt) 46%, var(--vk-color-surface));
  }

  :host([hover]) tbody tr:hover td {
    background: var(--vk-color-surface-hover);
  }

  :host([stack-sm][data-stacked]) {
    overflow-x: visible;
    border: none;
    box-shadow: none;
    border-radius: 0;
  }

  :host([stack-sm][data-stacked]) thead {
    display: none;
  }

  :host([stack-sm][data-stacked]) tbody tr {
    display: block;
    margin-bottom: var(--vk-spacing-md);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface);
    overflow: hidden;
  }

  :host([stack-sm][data-stacked]) tbody tr:last-child {
    margin-bottom: 0;
  }

  :host([stack-sm][data-stacked]) td {
    display: grid;
    grid-template-columns: var(--vk-table-stack-label-width) 1fr;
    gap: 0.25rem 0.65rem;
    padding: 0.5rem var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
    white-space: normal;
    background: transparent;
  }

  :host([stack-sm][data-stacked]) tbody tr td:last-child {
    border-bottom: none;
  }

  :host([stack-sm][data-stacked]) td::before {
    content: attr(data-label);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-xs);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    color: var(--vk-color-text-muted);
  }

  :host([stack-sm][data-stacked]) td:first-child {
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-xs);
  }

  :host([stack-sm][data-stacked][hover]) tbody tr:hover td {
    background: var(--vk-color-surface-hover);
  }
`;

/**
 * @vk-component
 * Data table from JSON columns and rows.
 * @category data-display
 * @attr columns string - Comma-separated column names
 * @attr rows string - JSON array of row objects
 * @attr caption string
 * @attr striped boolean - Alternate row background stripes
 * @attr striped-cols boolean - Alternate column background stripes
 * @attr hover boolean
 * @attr sortable boolean - Clickable column headers with sort affordance
 * @attr stack-sm boolean - Stack rows as labeled cards when narrower than --vk-table-stack-bp
 * @slot default - Main content
 * @event vk-sort - { key: string, dir: "asc"|"desc" }
 * @example <vk-table striped striped-cols hover stack-sm columns="Name,Role" rows='[{"Name":"Ada","Role":"Engineer"}]'> </vk-table>
 */
export class VkTable extends VkBase {
  static tag = 'vk-table';
  static observedAttributes = ['striped', 'striped-cols', 'hover', 'sortable', 'stack-sm', 'columns', 'rows', 'caption'];

  get striped() { return this.hasAttribute('striped'); }
  set striped(v) { this.toggleAttribute('striped', v); }

  get stripedCols() { return this.hasAttribute('striped-cols'); }
  set stripedCols(v) { this.toggleAttribute('striped-cols', v); }

  get hover() { return this.hasAttribute('hover'); }
  set hover(v) { this.toggleAttribute('hover', v); }

  get sortable() { return this.hasAttribute('sortable'); }
  set sortable(v) { this.toggleAttribute('sortable', v); }

  get stackSm() { return this.hasAttribute('stack-sm'); }
  set stackSm(v) { this.toggleAttribute('stack-sm', v); }

  constructor() {
    super();
    this._sortDir = {};
    this._stackSync = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._bindStackWatch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._teardownStackWatch();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'stack-sm') {
      this._bindStackWatch();
      return;
    }
    this.render();
    if (name === 'columns' || name === 'rows') this._bindStackWatch();
  }

  handleEvent(e) {
    if (!this.sortable) return;
    const btn = e.target.closest('.sort-btn');
    if (!btn) return;
    const key = btn.dataset.key;
    const dir = this._sortDir[key] === 'asc' ? 'desc' : 'asc';
    this._sortDir[key] = dir;
    this._applySortIndicators(key);
    this.emit('vk-sort', { key, dir });
  }

  _stackBreakpointPx() {
    const raw = getComputedStyle(this).getPropertyValue('--vk-table-stack-bp').trim();
    if (raw) {
      const px = parseFloat(raw);
      if (!Number.isNaN(px)) return px;
    }
    const sm = getComputedStyle(document.documentElement).getPropertyValue('--vk-breakpoint-sm').trim();
    return parseFloat(sm) || 640;
  }

  _bindStackWatch() {
    this._teardownStackWatch();
    if (!this.stackSm) {
      this.removeAttribute('data-stacked');
      return;
    }

    this._stackSync = () => {
      const bp = this._stackBreakpointPx();
      this.toggleAttribute('data-stacked', this.clientWidth <= bp);
    };

    this._stackRo = new ResizeObserver(this._stackSync);
    this._stackRo.observe(this);
    this._stackMo = new MutationObserver(this._stackSync);
    this._stackMo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: STACK_ATTRS,
    });
    window.addEventListener('resize', this._stackSync, { passive: true });
    requestAnimationFrame(this._stackSync);
  }

  _teardownStackWatch() {
    this._stackRo?.disconnect();
    this._stackRo = null;
    this._stackMo?.disconnect();
    this._stackMo = null;
    if (this._stackSync) {
      window.removeEventListener('resize', this._stackSync);
      this._stackSync = null;
    }
  }

  _applySortIndicators(activeKey) {
    this.$$('th[scope="col"]').forEach(th => {
      const btn = th.querySelector('.sort-btn');
      if (!btn) return;
      const key = btn.dataset.key;
      const arrow = th.querySelector('.sort');
      if (key === activeKey) {
        const asc = this._sortDir[key] === 'asc';
        th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
        if (arrow) arrow.textContent = asc ? '\u25B2' : '\u25BC';
      } else {
        th.setAttribute('aria-sort', 'none');
        if (arrow) arrow.textContent = '\u25B2';
      }
    });
  }

  render() {
    const columns = this.getAttribute('columns') || '';
    const colList = columns.split(',').map(c => c.trim()).filter(Boolean);
    const rows = this.getAttribute('rows') || '';
    const caption = this.getAttribute('caption') || '';
    let rowData;
    try { rowData = JSON.parse(rows); } catch { rowData = []; }
    if (!Array.isArray(rowData)) rowData = [];

    let html = `<style>${styles}</style><table>`;

    if (caption) {
      html += `<caption>${escapeHtml(caption)}</caption>`;
    }

    if (colList.length) {
      html += '<thead><tr>';
      colList.forEach(col => {
        if (this.sortable) {
          const sortVal = this._sortDir[col] === 'asc' ? 'ascending'
            : this._sortDir[col] === 'desc' ? 'descending' : 'none';
          const arrow = this._sortDir[col] === 'desc' ? '\u25BC' : '\u25B2';
          html += `<th scope="col" aria-sort="${sortVal}">` +
            `<button class="sort-btn" type="button" data-key="${escapeHtml(col)}">` +
            `<span>${escapeHtml(col)}</span>` +
            `<span class="sort" aria-hidden="true">${arrow}</span>` +
            `</button></th>`;
        } else {
          html += `<th scope="col">${escapeHtml(col)}</th>`;
        }
      });
      html += '</tr></thead>';
    }

    if (rowData.length) {
      html += '<tbody>';
      rowData.forEach(row => {
        html += '<tr>';
        colList.forEach(col => {
          html += `<td data-label="${escapeHtml(col)}">${escapeHtml(row[col] ?? '')}</td>`;
        });
        html += '</tr>';
      });
      html += '</tbody>';
    } else {
      const span = colList.length || 1;
      html += `<tbody><tr><td colspan="${span}"><slot></slot></td></tr></tbody>`;
    }

    html += '</table>';
    this._shadow.innerHTML = html;
  }
}

VkTable.define();
