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
 * Data table from JSON `columns`/`rows`, or a server-rendered light-DOM `<table>` (direct child) whose cells hold any markup; the slotted table is styled by `slopkit-ui.css` so it also reads right before upgrade and with JS off (it scrolls sideways instead of stacking). `striped`, `striped-cols`, `hover` and `stack-sm` apply to both modes; with `stack-sm`, slotted cells get `data-label` from the `<thead>` text unless set (an empty header gives an unlabeled full-width cell). Rows with `aria-selected="true"` or `aria-current` are highlighted. `sortable`/`vk-sort` are JSON-mode only; the author's rows are never moved, cloned or re-rendered.
 * @category data-display
 * @attr columns string - Comma-separated column names (JSON mode)
 * @attr rows string - JSON array of row objects (JSON mode)
 * @attr caption string - Caption text (JSON mode; slotted tables use their own `<caption>`)
 * @attr striped boolean - Alternate row background stripes
 * @attr striped-cols boolean - Alternate column background stripes
 * @attr hover boolean - Highlight the row under the pointer
 * @attr sortable boolean - Clickable column headers with sort affordance (JSON mode only)
 * @attr stack-sm boolean - Stack rows as labeled cards when narrower than --vk-table-stack-bp
 * @slot default - A `<table>` with `<thead>`/`<tbody>` (slotted mode); otherwise fallback content shown when `rows` is empty
 * @event vk-sort - { key: string, dir: "asc"|"desc" } (JSON mode)
 * @css-var --vk-table-stack-bp - Width at or below which `stack-sm` stacks rows (default --vk-breakpoint-sm)
 * @example <vk-table hover stack-sm><table><thead><tr><th>Member</th><th>Roles</th><th></th></tr></thead><tbody><tr><td>ada</td><td><vk-tag>Admin</vk-tag></td><td><vk-button size="sm" variant="ghost">Edit</vk-button></td></tr></tbody></table></vk-table>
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
    this._mode = null;
  }

  /** The author's light-DOM table, when the table is slotted. */
  get slottedTable() {
    return this.querySelector(':scope > table');
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._bindStackWatch();
    // Server-rendered tables can be swapped in/out after upgrade; rows can be
    // added or reordered (e.g. by vk-sortable). Only attributes are written in
    // response (data-label), never children, so this cannot loop.
    this._lightMo = new MutationObserver(() => this._syncLight());
    this._lightMo.observe(this, { childList: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._teardownStackWatch();
    this._lightMo?.disconnect();
    this._lightMo = null;
  }

  _syncLight() {
    const table = this.slottedTable;
    if ((table ? 'slot' : 'json') !== this._mode) this.render();
    else if (table) this._labelCells(table);
  }

  /** Copy thead header text into data-label on body cells that lack one. */
  _labelCells(table) {
    const headRow = table.tHead?.rows[table.tHead.rows.length - 1];
    if (!headRow) return;
    const labels = [];
    for (const th of headRow.cells) {
      const text = th.getAttribute('data-label') ?? th.textContent.replace(/\s+/g, ' ').trim();
      for (let i = 0; i < (th.colSpan || 1); i++) labels.push(text);
    }
    for (const body of table.tBodies) {
      for (const tr of body.rows) {
        let col = 0;
        for (const cell of tr.cells) {
          if (!cell.hasAttribute('data-label')) cell.setAttribute('data-label', labels[col] ?? '');
          col += cell.colSpan || 1;
        }
      }
    }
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
    if (!this.sortable || this._mode !== 'json') return;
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
    const table = this.slottedTable;
    if (table) {
      if (this._mode !== 'slot') {
        // Slotted mode: the shadow only frames the author's table (host box,
        // scroll); cell styles live in slopkit-ui.css under `vk-table > table`.
        this._shadow.replaceChildren(document.createElement('slot'));
        adoptShadowStyles(this._shadow, cssText);
        this._tableReady = false;
        this._mode = 'slot';
      }
      this._labelCells(table);
      return;
    }
    if (this._mode === 'slot') this._shadow.replaceChildren();
    this._mode = 'json';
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
