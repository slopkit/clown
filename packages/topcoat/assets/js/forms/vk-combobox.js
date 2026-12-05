import { VkBase } from '@slopkit/core/vk-base.js';
import { debounce, escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';
import { FormAssociated, implicitSubmit } from '@slopkit/core/vk-form-control.js';
import '@slopkit/media/vk-avatar.js';
import '@slopkit/feedback/vk-spinner.js';

let uid = 0;

const SEARCH = '<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>';

const CHEVRON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    position: relative;
  }

  label {
    display: block;
    margin-bottom: var(--vk-spacing-xs);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
    letter-spacing: var(--vk-tracking-snug);
  }

  .wrapper {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .wrapper:hover { border-color: var(--vk-color-text-muted); }
  .wrapper:focus-within,
  :host([open]) .wrapper {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    padding: 0.5rem 0.75rem;
    font: inherit;
    font-size: var(--vk-font-size-base);
    color: var(--vk-color-text);
    min-width: 0;
    letter-spacing: var(--vk-tracking-snug);
  }
  input::placeholder { color: var(--vk-color-text-muted); }
  input:disabled { cursor: not-allowed; }

  .toggle, .clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    margin-right: var(--vk-spacing-xs);
    border: none;
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-muted);
    cursor: pointer;
    flex-shrink: 0;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast), transform var(--vk-transition-fast);
  }
  .toggle:hover, .clear:hover {
    background: var(--vk-color-surface-hover);
    color: var(--vk-color-text);
  }
  .toggle:focus-visible, .clear:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }
  :host([open]) .toggle { transform: rotate(180deg); color: var(--vk-color-primary); }
  .clear {
    display: none;
    font-size: 1.1rem;
    line-height: 1;
  }
  :host(:not([clearable="false"])) .clear {
    display: inline-flex;
    visibility: hidden;
    pointer-events: none;
  }
  :host(:not([clearable="false"])) .clear.visible {
    visibility: visible;
    pointer-events: auto;
  }

  .dropdown {
    position: fixed;
    z-index: 1100;
    left: 0;
    top: 0;
    width: 0;
    margin: 0;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-lg);
    padding: var(--vk-spacing-xs);
    max-height: 16rem;
    overflow-y: auto;
    display: none;
    box-sizing: border-box;
  }
  .dropdown:popover-open {
    display: block;
    animation: comboIn var(--vk-duration-base) var(--vk-ease-out);
  }
  :host([open]) .dropdown:not(:popover-open) {
    display: block;
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: 0.5rem var(--vk-spacing-md);
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text);
    cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .option:hover,
  .option.active {
    background: var(--vk-color-surface-hover);
  }
  .option[aria-selected="true"] {
    background: color-mix(in srgb, var(--vk-color-primary) 10%, transparent);
    color: var(--vk-color-primary);
  }

  .option-body { flex: 1; min-width: 0; }
  .option-label {
    font-weight: var(--vk-font-weight-medium);
    font-size: var(--vk-font-size-sm);
    line-height: 1.35;
  }
  .option-hint {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.35;
    margin-top: 1px;
  }
  /* Two-part options: a short mono key (e.g. "#4") before the title. */
  .option.has-meta { align-items: baseline; }
  .option-meta {
    flex-shrink: 0;
    min-width: 2.25em;
    font-family: var(--vk-font-mono, ui-monospace, monospace);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    font-variant-numeric: tabular-nums;
  }
  .option[aria-selected="true"] .option-meta { color: inherit; opacity: 0.8; }

  /* Inline mode: search field on top, the list always shown under it. */
  :host([inline]) .box {
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface-sunken);
    overflow: hidden;
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  :host([inline]) .box:focus-within {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }
  :host([inline]) .wrapper,
  :host([inline]) .wrapper:hover,
  :host([inline]) .wrapper:focus-within {
    border: 0;
    border-bottom: 1px solid var(--vk-color-border);
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    padding-inline-start: 0.625rem;
  }
  :host([inline]) .search-icon {
    flex-shrink: 0;
    width: 0.875rem;
    height: 0.875rem;
    color: var(--vk-color-text-muted);
  }
  :host([inline]) input { padding-inline-start: 0.25rem; }
  :host([inline]) .list {
    position: static;
    display: block;
    width: auto;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    max-height: var(--vk-combobox-list-height, 16rem);
    overflow-y: auto;
    padding: var(--vk-spacing-xs);
    overscroll-behavior: contain;
  }
  :host([inline]) .option {
    padding: 0.45rem 0.5rem;
    border-radius: var(--vk-radius-sm);
  }
  :host([inline]) .option-label { font-weight: var(--vk-font-weight-normal); }
  :host([inline]) .option[aria-selected="true"] {
    background: var(--vk-color-primary-subtle);
    color: var(--vk-color-text);
  }
  :host([inline]) .box:focus-within .option.active {
    outline: 1px solid var(--vk-color-border-strong);
    outline-offset: -1px;
  }
  :host([inline]) .box:focus-within .option.active:not([aria-selected="true"]) { background: var(--vk-color-surface-hover); }
  :host([inline][disabled]) .box { opacity: 0.6; }
  :host([inline][disabled]) .option { cursor: not-allowed; }

  .empty, .loading-row {
    padding: var(--vk-spacing-md);
    text-align: center;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }
  .loading-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--vk-spacing-sm);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  :host([disabled]) .wrapper {
    opacity: 0.6;
    background: var(--vk-color-surface-alt);
    cursor: not-allowed;
  }

  @keyframes comboIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Searchable combobox with local or remote filtering and keyboard navigation (arrow keys, Enter, Escape; `aria-activedescendant` on a listbox). `inline` keeps the list always shown under the search field instead of a popup. Options may be two-part: a short mono `meta` key (e.g. `#4`) before the title. Form-associated: set `name` and the chosen value posts with the form. Server-rendered forms: slot a native `<select>` or radio `<label>`s as the no-JS fallback; once defined they become the options and are disabled so only the combobox posts.
 * @category forms
 * @attr label string
 * @attr name string - Form field name (defaults to the slotted fallback's name)
 * @attr value string
 * @attr placeholder string
 * @attr options string - JSON [{ value, label, meta?, hint?, initials? }]; when absent, read from a slotted `<select>` or radio labels
 * @attr inline boolean - Always open: the option list is rendered under the search field, not in a popup
 * @attr required boolean
 * @attr disabled boolean
 * @attr loading boolean
 * @attr clearable boolean default=true
 * @attr filter string values=local|remote default=local - `remote`: no local filtering; listen to `vk-search` and set `options`
 * @attr debounce number default=200 - Milliseconds before `vk-search` fires
 * @slot default - No-JS fallback: a native `<select name>` (`<option data-meta="#4">`) or `<label><input type="radio" name value data-meta="#4"> Title</label>` per option
 * @css-var --vk-combobox-list-height - Max height of the inline list (default 16rem)
 * @event vk-change - { value: string, option?: object }
 * @event vk-search - { value: string } — the query changed (debounced); fetch and set `options` in remote mode
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-combobox label="Assignee" options='[{"value":"a","label":"Alex","initials":"AL"}]'></vk-combobox> <vk-combobox inline filter="remote" name="duplicate_of" label="Original suggestion" options='[{"value":"4","meta":"#4","label":"Attach a Roast review to a line"}]'></vk-combobox>
 */
export class VkCombobox extends FormAssociated(VkBase) {
  static tag = 'vk-combobox';
  static observedAttributes = [
    'label', 'value', 'placeholder', 'options', 'disabled', 'loading',
    'clearable', 'filter', 'debounce', 'inline', 'name', 'required',
  ];

  get _fieldId() { return this.__fieldId || (this.__fieldId = `vk-combobox-${++uid}`); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) {
    if (v) this.setAttribute('value', v);
    else this.removeAttribute('value');
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get inline() { return this.hasAttribute('inline'); }

  /** The list is visible: always in inline mode, while open otherwise. */
  get _expanded() { return this.inline || this.open; }

  get name() { return this.getAttribute('name') || this._fallbackName || ''; }
  set name(v) { this.setAttribute('name', v); }

  get clearable() {
    return !this.hasAttribute('clearable') || this.getAttribute('clearable') !== 'false';
  }

  get filterMode() { return this.getAttribute('filter') || 'local'; }

  constructor() {
    super();
    this._query = '';
    this._highlight = -1;
    this._debounceMs = 200;
    this._emitSearch = debounce((value) => this.emit('vk-search', { value }), 200);
    this._onDocClick = this._onDocClick.bind(this);
    this._onReposition = this._onReposition.bind(this);
  }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._readFallback();
      this._defaultValue = this.value;
    }
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
    document.addEventListener('mousedown', this._onDocClick);
    this._updateFormState();
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('input', this);
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
    document.removeEventListener('mousedown', this._onDocClick);
    this._hideDropdown();
    this._unbindReposition();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      this._selectedCache = null;
      this._syncInputDisplay();
      this._syncClear();
      if (this._expanded) this._refreshList();
      this._updateFormState();
      return;
    }
    if (name === 'options' || name === 'loading') {
      this._refreshList();
      return;
    }
    if (name === 'name' || name === 'required') {
      this._updateFormState();
      return;
    }
    if (name === 'debounce') {
      this._debounceMs = Number(newVal || 200);
      this._emitSearch = debounce((value) => this.emit('vk-search', { value }), this._debounceMs);
      return;
    }
    if (name === 'inline' && oldVal === null && this.open) {
      this.removeAttribute('open');
      this._unbindReposition();
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  /**
   * Server-rendered fallback (works with JS off): a native `<select>` or radio
   * labels in light DOM. Once upgraded they become the options, the checked
   * one the value, and they are disabled (and unslotted, so not rendered) so
   * only the combobox posts.
   */
  _readFallback() {
    const select = [...this.children].find((el) => el.tagName === 'SELECT');
    const radios = select ? [] : [...this.querySelectorAll(':scope > label input[type="radio"], :scope > input[type="radio"]')];
    if (!select && !radios.length) return;
    const options = [];
    let checked = '';
    if (select) {
      this._fallbackName = select.name;
      if (select.name && !this.hasAttribute('name')) this.setAttribute('name', select.name);
      for (const o of select.options) {
        if (o.value === '' && !o.textContent.trim()) continue;
        options.push(this._cleanOption({
          value: o.value, label: o.dataset.label || o.textContent.trim(), meta: o.dataset.meta, hint: o.dataset.hint,
        }));
        if (o.hasAttribute('selected')) checked = o.value;
      }
      select.disabled = true;
    } else {
      this._fallbackName = radios[0].name;
      if (radios[0].name && !this.hasAttribute('name')) this.setAttribute('name', radios[0].name);
      for (const input of radios) {
        const label = input.closest('label');
        const metaEl = label?.querySelector('[data-meta]');
        let text = '';
        if (label) {
          const clone = label.cloneNode(true);
          clone.querySelectorAll('input, [data-meta], [data-hint]').forEach((el) => el.remove());
          text = clone.textContent.replace(/\s+/g, ' ').trim();
        }
        options.push(this._cleanOption({
          value: input.value,
          label: input.dataset.label || text || input.value,
          meta: input.dataset.meta ?? metaEl?.textContent.trim(),
          hint: input.dataset.hint ?? label?.querySelector('[data-hint]')?.textContent.trim(),
        }));
        if (input.checked) checked = input.value;
        input.disabled = true;
      }
    }
    this._fallbackOptions = options;
    if (checked && !this.hasAttribute('value')) this.setAttribute('value', checked);
  }

  _cleanOption(o) {
    for (const k of Object.keys(o)) if (o[k] === undefined || o[k] === '') delete o[k];
    return o;
  }

  handleEvent(e) {
    if (e.type === 'keydown') {
      this._onKeydown(e);
      return;
    }
    if (e.type === 'click') {
      this._onClick(e);
      return;
    }
    if (e.type === 'input') {
      this._onInput(e);
    }
  }

  _parseOptions() {
    if (!this.hasAttribute('options') && this._fallbackOptions) return this._fallbackOptions;
    try {
      const parsed = JSON.parse(this.getAttribute('options') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /** The selected option, remembered across remote result sets that no longer contain it. */
  _selectedOption() {
    if (!this.value) return undefined;
    const found = this._parseOptions().find((o) => String(o.value) === String(this.value));
    if (found) this._selectedCache = found;
    return found || (this._selectedCache && String(this._selectedCache.value) === this.value ? this._selectedCache : undefined);
  }

  _filteredOptions() {
    const opts = this._parseOptions();
    if (this.filterMode === 'remote') {
      // Inline + remote: keep the chosen option on screen while results change.
      const sel = this.inline ? this._selectedOption() : null;
      if (sel && !opts.some((o) => String(o.value) === String(sel.value))) return [sel, ...opts];
      return opts;
    }
    const q = this._query.trim().toLowerCase();
    if (!q) return opts;
    return opts.filter((o) => {
      const label = (o.label || '').toLowerCase();
      const hint = (o.hint || '').toLowerCase();
      const meta = (o.meta || '').toLowerCase();
      return label.includes(q) || hint.includes(q) || meta.includes(q);
    });
  }

  _updateFormState() {
    if (!this._internals) return;
    const v = this.value;
    this._internals.setFormValue(v || null);
    const anchor = this.$('input') || undefined;
    if (this._customValidity) this._internals.setValidity({ customError: true }, this._customValidity, anchor);
    else if (this.hasAttribute('required') && !v) this._internals.setValidity({ valueMissing: true }, 'Please choose an option.', anchor);
    else this._internals.setValidity({});
  }

  formResetCallback() {
    this.value = this._defaultValue || '';
    this._query = '';
    this._syncInputDisplay();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  _showDropdown() {
    if (this.inline) return;
    const dropdown = this.$('.dropdown');
    if (!dropdown) return;
    if (typeof dropdown.showPopover === 'function') {
      if (!dropdown.matches(':popover-open')) dropdown.showPopover();
    } else {
      dropdown.style.display = 'block';
    }
  }

  _hideDropdown() {
    const dropdown = this.$('.dropdown');
    if (!dropdown) return;
    if (typeof dropdown.hidePopover === 'function' && dropdown.matches(':popover-open')) {
      dropdown.hidePopover();
    } else {
      dropdown.style.display = '';
    }
  }

  _openDropdown() {
    if (this.inline || this.open || this.hasAttribute('disabled')) return;
    this._query = '';
    this._highlight = -1;
    this.open = true;
    this.emit('vk-open');
    this._syncInputDisplay();
    this._refreshList();
    this._showDropdown();
    this._bindReposition();
    requestAnimationFrame(() => {
      this._positionDropdown();
      this.$('input')?.focus();
    });
  }

  _closeDropdown() {
    if (this.inline || !this.open) return;
    this.open = false;
    this._query = '';
    this._highlight = -1;
    this.emit('vk-close');
    this._syncInputDisplay();
    this._refreshList();
    this._hideDropdown();
    this._unbindReposition();
    this._clearDropdownPosition();
  }

  _positionDropdown() {
    if (this.inline) return;
    const wrapper = this.$('.wrapper');
    const dropdown = this.$('.dropdown');
    if (!wrapper || !dropdown || !this.open) return;
    const rect = wrapper.getBoundingClientRect();
    dropdown.style.left = `${rect.left}px`;
    dropdown.style.top = `${rect.bottom + 4}px`;
    dropdown.style.width = `${rect.width}px`;
  }

  _clearDropdownPosition() {
    const dropdown = this.$('.dropdown');
    if (!dropdown) return;
    dropdown.style.left = '';
    dropdown.style.top = '';
    dropdown.style.width = '';
  }

  _bindReposition() {
    if (this._repositionBound) return;
    window.addEventListener('scroll', this._onReposition, true);
    window.addEventListener('resize', this._onReposition);
    this._repositionBound = true;
  }

  _unbindReposition() {
    if (!this._repositionBound) return;
    window.removeEventListener('scroll', this._onReposition, true);
    window.removeEventListener('resize', this._onReposition);
    this._repositionBound = false;
  }

  _onReposition() {
    if (this.open) this._positionDropdown();
  }

  _selectOption(option) {
    if (!option || this.hasAttribute('disabled')) return;
    this._selectedCache = option;
    this.value = String(option.value);
    this._selectedCache = option;
    if (this.inline) {
      this._highlight = this._filteredOptions().findIndex((o) => String(o.value) === this.value);
      this._refreshList();
      this._announce(`Selected ${option.meta ? `${option.meta} ` : ''}${option.label || option.value}`);
    } else {
      this._closeDropdown();
    }
    this.emit('vk-change', { value: this.value, option });
    this._syncClear();
  }

  _announce(text) {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = text; });
  }

  _syncInputDisplay() {
    const input = this.$('input');
    if (!input) return;
    if (this._expanded) {
      input.readOnly = false;
      if (input.value !== this._query) input.value = this._query;
      input.placeholder = this.getAttribute('placeholder') || 'Search…';
    } else {
      const selected = this._selectedOption();
      input.readOnly = true;
      input.value = selected ? selected.label : '';
      input.placeholder = this.getAttribute('placeholder') || 'Select…';
    }
    input.setAttribute('aria-expanded', this._expanded ? 'true' : 'false');
  }

  _syncClear() {
    const btn = this.$('.clear');
    if (!btn) return;
    const has = this.inline ? !!this._query : !!this.value;
    const show = this.clearable && has && !this.hasAttribute('disabled');
    btn.classList.toggle('visible', show);
    btn.tabIndex = show ? 0 : -1;
    if (show) btn.removeAttribute('aria-hidden');
    else btn.setAttribute('aria-hidden', 'true');
  }

  _refreshList() {
    const list = this.$('.dropdown');
    if (!list) return;

    if (this.hasAttribute('loading')) {
      list.innerHTML = `<div class="loading-row" role="status"><vk-spinner size="sm"></vk-spinner> Loading…</div>`;
      this.$('input')?.removeAttribute('aria-activedescendant');
      return;
    }

    const options = this._filteredOptions();
    if (!options.length) {
      list.innerHTML = `<div class="empty" role="status">${escapeHtml(this._query.trim() ? 'No matches' : 'No options')}</div>`;
      this.$('input')?.removeAttribute('aria-activedescendant');
      return;
    }

    if (this._highlight >= options.length) this._highlight = options.length - 1;

    list.innerHTML = options.map((opt, i) => {
      const active = i === this._highlight ? ' active' : '';
      const selected = String(opt.value) === String(this.value) ? 'true' : 'false';
      const avatar = opt.initials
        ? `<vk-avatar size="sm" initials="${escapeHtml(opt.initials)}"></vk-avatar>`
        : '';
      const meta = opt.meta != null && opt.meta !== ''
        ? `<span class="option-meta" part="option-meta">${escapeHtml(opt.meta)}</span>`
        : '';
      const hint = opt.hint
        ? `<div class="option-hint">${escapeHtml(opt.hint)}</div>`
        : '';
      return `
        <div class="option${active}${meta ? ' has-meta' : ''}" part="option" role="option" id="${this._fieldId}-opt-${i}"
          data-value="${escapeHtml(opt.value)}" aria-selected="${selected}" tabindex="-1">
          ${avatar}${meta}
          <div class="option-body">
            <div class="option-label">${escapeHtml(opt.label || opt.value)}</div>
            ${hint}
          </div>
        </div>`;
    }).join('');

    const input = this.$('input');
    if (this._highlight >= 0) {
      const activeEl = list.querySelector('.option.active');
      activeEl?.scrollIntoView({ block: 'nearest' });
      input?.setAttribute('aria-activedescendant', `${this._fieldId}-opt-${this._highlight}`);
    } else {
      input?.removeAttribute('aria-activedescendant');
    }
    this._positionDropdown();
  }

  _onInput(e) {
    const input = e.target.closest('input');
    if (!input || !this._expanded) return;
    this._query = input.value;
    this._highlight = this.inline && this.filterMode !== 'remote' && this._query.trim() ? 0 : -1;
    this._refreshList();
    this._syncClear();
    if (this.filterMode === 'remote') {
      const ms = Number(this.getAttribute('debounce') || 200);
      if (this._debounceMs !== ms) {
        this._debounceMs = ms;
        this._emitSearch = debounce((value) => this.emit('vk-search', { value }), ms);
      }
      this._emitSearch(this._query);
    }
  }

  _onClick(e) {
    if (e.target.closest('.clear')) {
      if (this.inline) {
        this._query = '';
        this._highlight = -1;
        this._syncInputDisplay();
        this._syncClear();
        this._refreshList();
        if (this.filterMode === 'remote') this._emitSearch('');
        this.$('input')?.focus();
        return;
      }
      this.value = '';
      this._query = '';
      this._syncInputDisplay();
      this._syncClear();
      this.emit('vk-change', { value: '' });
      this._openDropdown();
      return;
    }
    if (e.target.closest('.toggle')) {
      this.open ? this._closeDropdown() : this._openDropdown();
      return;
    }
    const option = e.target.closest('.option');
    if (option) {
      const val = option.dataset.value;
      const opt = this._filteredOptions().find((o) => String(o.value) === String(val));
      this._selectOption(opt);
      if (this.inline) this.$('input')?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('input') && !this.open) {
      this._openDropdown();
    }
  }

  _onKeydown(e) {
    const input = e.target.closest('input');
    if (!input) return;

    if (e.key === 'Escape') {
      if (this.inline) {
        if (this._query) {
          e.preventDefault();
          this._query = '';
          this._highlight = -1;
          this._syncInputDisplay();
          this._syncClear();
          this._refreshList();
          if (this.filterMode === 'remote') this._emitSearch('');
        }
        return;
      }
      if (this.open) {
        e.preventDefault();
        this._closeDropdown();
        input.blur();
      }
      return;
    }

    if (!this._expanded) {
      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        this._openDropdown();
      } else if (e.key === 'Enter') {
        // Closed popup: Enter submits the form like a native field would.
        e.preventDefault();
        if (this._internals?.form && this.name) implicitSubmit(this._internals.form);
        else this._openDropdown();
      }
      return;
    }

    const options = this._filteredOptions();
    const current = this._highlight >= 0
      ? this._highlight
      : options.findIndex((o) => String(o.value) === String(this.value));
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this._highlight = options.length ? (current + 1) % options.length : -1;
        this._refreshList();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this._highlight = options.length
          ? (current <= 0 ? options.length - 1 : current - 1)
          : -1;
        this._refreshList();
        break;
      case 'Enter':
        e.preventDefault();
        if (this._highlight >= 0 && options[this._highlight]) {
          this._selectOption(options[this._highlight]);
        } else if (options.length === 1) {
          this._selectOption(options[0]);
        }
        break;
      default:
        break;
    }
  }

  _onDocClick(e) {
    if (!this.open || this.inline) return;
    const path = e.composedPath();
    if (!path.includes(this)) this._closeDropdown();
  }

  render() {
    const id = this._fieldId;
    const listId = `${id}-listbox`;
    const label = this.getAttribute('label') || '';
    const inline = this.inline;
    const disabled = this.hasAttribute('disabled') || this._formDisabled;
    const labelHtml = label
      ? `<label for="${id}" part="label">${escapeHtml(label)}</label>`
      : '';

    const field = `
      <div class="wrapper" part="wrapper">
        ${inline ? SEARCH : ''}
        <input
          id="${id}"
          part="input"
          type="text"
          autocomplete="off"
          spellcheck="false"
          role="combobox"
          aria-controls="${listId}"
          aria-expanded="${this._expanded ? 'true' : 'false'}"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          ${disabled ? 'disabled' : ''}
          ${this.hasAttribute('required') ? 'aria-required="true"' : ''}
          aria-label="${escapeHtml(label || this.getAttribute('placeholder') || 'Combobox')}"
        >
        <button type="button" class="clear" part="clear" aria-label="${inline ? 'Clear search' : 'Clear selection'}">&times;</button>
        ${inline ? '' : `<button type="button" class="toggle" part="toggle" aria-label="Toggle options" tabindex="-1" ${disabled ? 'disabled' : ''}>${CHEVRON}</button>`}
      </div>`;
    const list = inline
      ? `<div class="dropdown list" part="dropdown list" id="${listId}" role="listbox" aria-label="${escapeHtml(label || 'Options')}"></div>`
      : `<div class="dropdown" part="dropdown" id="${listId}" role="listbox" popover="manual" aria-label="${escapeHtml(label || 'Options')}"></div>`;

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      ${inline ? `<div class="box" part="box">${field}${list}</div>` : `${field}${list}`}
      <span class="live sr-only" role="status" aria-live="polite"></span>
    `;

    if (inline && this._highlight < 0 && this.value) {
      this._highlight = this._filteredOptions().findIndex((o) => String(o.value) === this.value);
    }
    this._syncInputDisplay();
    this._syncClear();
    this._refreshList();
    if (this.open && !inline) {
      this._showDropdown();
      requestAnimationFrame(() => this._positionDropdown());
    }
  }
}

VkCombobox.define();
