import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    overflow-x: auto;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-xs);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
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
    background: var(--vk-color-surface-alt);
    color: var(--vk-color-text-secondary);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-xs);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    text-align: left;
    padding: 0;
    border-bottom: 1px solid var(--vk-color-border);
    white-space: nowrap;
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
    background: var(--vk-color-surface-alt);
  }

  tbody tr:hover td {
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
 * @attr striped boolean
 * @attr hover boolean
 * @slot default - Main content
 * @event vk-sort - { key: string, dir: "asc"|"desc" }
 * @example <vk-table striped hover columns="Name,Role" rows='[{"Name":"Ada","Role":"Engineer"}]'> </vk-table>
 */
export class VkTable extends VkBase {
  static tag = 'vk-table';
  static observedAttributes = ['striped', 'hover', 'columns', 'rows', 'caption'];

  get striped() { return this.hasAttribute('striped'); }
  set striped(v) { this.toggleAttribute('striped', v); }

  get hover() { return this.hasAttribute('hover'); }
  set hover(v) { this.toggleAttribute('hover', v); }

  constructor() {
    super();
    this._sortDir = {};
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
    const btn = e.target.closest('.sort-btn');
    if (!btn) return;
    const key = btn.dataset.key;
    const dir = this._sortDir[key] === 'asc' ? 'desc' : 'asc';
    this._sortDir[key] = dir;
    this._applySortIndicators(key);
    this.emit('vk-sort', { key, dir });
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
        const sortVal = this._sortDir[col] === 'asc' ? 'ascending'
          : this._sortDir[col] === 'desc' ? 'descending' : 'none';
        const arrow = this._sortDir[col] === 'desc' ? '\u25BC' : '\u25B2';
        html += `<th scope="col" aria-sort="${sortVal}">` +
          `<button class="sort-btn" type="button" data-key="${escapeHtml(col)}">` +
          `<span>${escapeHtml(col)}</span>` +
          `<span class="sort" aria-hidden="true">${arrow}</span>` +
          `</button></th>`;
      });
      html += '</tr></thead>';
    }

    if (rowData.length) {
      html += '<tbody>';
      rowData.forEach(row => {
        html += '<tr>';
        colList.forEach(col => {
          html += `<td>${escapeHtml(row[col] ?? '')}</td>`;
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
