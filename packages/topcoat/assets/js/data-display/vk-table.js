import { VkBase } from '@slopkit/core/vk-base.js';
import { adoptShadowStyles } from '@slopkit/core/vk-utils.js';
import { shellHtml } from '@slopkit/data-display/vk-table.shell.js';
import { cssText } from '@slopkit/data-display/vk-table.styles.js';

const STACK_ATTRS = [
  'data-vk-bp-xs',
  'data-vk-bp-sm',
  'data-vk-bp-md',
  'data-vk-bp-sidebar',
];

// Sidecar shell: cloned once per instance, then live DOM is mutated on render.
let tableTemplate;
function getTableTemplate() {
  if (!tableTemplate) {
    tableTemplate = document.createElement('template');
    tableTemplate.innerHTML = shellHtml;
  }
  return tableTemplate;
}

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

  _ensureTable() {
    if (this._tableReady) return;
    adoptShadowStyles(this._shadow, cssText);
    this._shadow.appendChild(document.importNode(getTableTemplate().content, true));
    this._tableReady = true;
    this._els = {
      caption: this.$('caption'),
      thead: this.$('thead'),
      theadRow: this.$('thead tr'),
      tbody: this.$('tbody'),
      slotRow: this.$('[data-slot-row]'),
      slotCell: this.$('[data-slot-row] td'),
    };
  }

  _updateCaption(text) {
    const { caption } = this._els;
    if (text) {
      caption.hidden = false;
      caption.textContent = text;
    } else {
      caption.hidden = true;
      caption.textContent = '';
    }
  }

  _updateHeader(colList) {
    const { thead, theadRow } = this._els;
    thead.hidden = !colList.length;
    theadRow.replaceChildren();
    colList.forEach(col => {
      const th = document.createElement('th');
      th.scope = 'col';
      if (this.sortable) {
        const sortVal = this._sortDir[col] === 'asc' ? 'ascending'
          : this._sortDir[col] === 'desc' ? 'descending' : 'none';
        const arrow = this._sortDir[col] === 'desc' ? '\u25BC' : '\u25B2';
        th.setAttribute('aria-sort', sortVal);
        const btn = document.createElement('button');
        btn.className = 'sort-btn';
        btn.type = 'button';
        btn.dataset.key = col;
        const label = document.createElement('span');
        label.textContent = col;
        const sort = document.createElement('span');
        sort.className = 'sort';
        sort.setAttribute('aria-hidden', 'true');
        sort.textContent = arrow;
        btn.append(label, sort);
        th.append(btn);
      } else {
        th.textContent = col;
      }
      theadRow.append(th);
    });
  }

  _updateBody(colList, rowData) {
    const { tbody, slotRow, slotCell } = this._els;
    tbody.querySelectorAll('tr:not([data-slot-row])').forEach(tr => tr.remove());
    if (rowData.length) {
      slotRow.hidden = true;
      rowData.forEach(row => {
        const tr = document.createElement('tr');
        colList.forEach(col => {
          const td = document.createElement('td');
          td.dataset.label = col;
          td.textContent = row[col] ?? '';
          tr.append(td);
        });
        tbody.append(tr);
      });
    } else {
      slotRow.hidden = false;
      slotCell.colSpan = colList.length || 1;
    }
  }

  render() {
    this._ensureTable();

    const columns = this.getAttribute('columns') || '';
    const colList = columns.split(',').map(c => c.trim()).filter(Boolean);
    const rows = this.getAttribute('rows') || '';
    const caption = this.getAttribute('caption') || '';
    let rowData;
    try { rowData = JSON.parse(rows); } catch { rowData = []; }
    if (!Array.isArray(rowData)) rowData = [];

    this._updateCaption(caption);
    this._updateHeader(colList);
    this._updateBody(colList, rowData);
  }
}

VkTable.define();
