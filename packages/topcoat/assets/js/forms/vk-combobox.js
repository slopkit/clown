import { VkBase } from '@slopkit/core/vk-base.js';
import { debounce, escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';
import '@slopkit/media/vk-avatar.js';
import '@slopkit/feedback/vk-spinner.js';

let uid = 0;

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
 * Searchable combobox with local or remote filtering and keyboard navigation.
 * @category forms
 * @attr label string
 * @attr value string
 * @attr placeholder string
 * @attr options string - JSON [{ value, label, hint?, initials? }]
 * @attr disabled boolean
 * @attr loading boolean
 * @attr clearable boolean default=true
 * @attr filter string values=local|remote default=local
 * @attr debounce number default=200
 * @event vk-change - { value: string, option?: object }
 * @event vk-search - { value: string }
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-combobox label="Assignee" options='[{"value":"a","label":"Alex","initials":"AL"}]'></vk-combobox>
 */
export class VkCombobox extends VkBase {
  static tag = 'vk-combobox';
  static observedAttributes = [
    'label', 'value', 'placeholder', 'options', 'disabled', 'loading',
    'clearable', 'filter', 'debounce',
  ];

  get _fieldId() { return this.__fieldId || (this.__fieldId = `vk-combobox-${++uid}`); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) {
    if (v) this.setAttribute('value', v);
    else this.removeAttribute('value');
  }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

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
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
    document.addEventListener('mousedown', this._onDocClick);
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
      this._syncInputDisplay();
      this._syncClear();
      if (this.open) this._refreshList();
      return;
    }
    if (name === 'options' || name === 'loading') {
      this._refreshList();
      return;
    }
    if (name === 'debounce') {
      this._debounceMs = Number(newVal || 200);
      this._emitSearch = debounce((value) => this.emit('vk-search', { value }), this._debounceMs);
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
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
    try {
      const parsed = JSON.parse(this.getAttribute('options') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _selectedOption() {
    return this._parseOptions().find((o) => String(o.value) === String(this.value));
  }

  _filteredOptions() {
    const opts = this._parseOptions();
    if (this.filterMode === 'remote') return opts;
    const q = this._query.trim().toLowerCase();
    if (!q) return opts;
    return opts.filter((o) => {
      const label = (o.label || '').toLowerCase();
      const hint = (o.hint || '').toLowerCase();
      return label.includes(q) || hint.includes(q);
    });
  }

  _showDropdown() {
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
    if (this.open || this.hasAttribute('disabled')) return;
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
    if (!this.open) return;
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
    if (!option) return;
    this.value = String(option.value);
    this._closeDropdown();
    this.emit('vk-change', { value: this.value, option });
    this._syncClear();
  }

  _syncInputDisplay() {
    const input = this.$('input');
    if (!input) return;
    if (this.open) {
      input.readOnly = false;
      input.value = this._query;
      input.placeholder = this.getAttribute('placeholder') || 'Search…';
    } else {
      const selected = this._selectedOption();
      input.readOnly = true;
      input.value = selected ? selected.label : '';
      input.placeholder = this.getAttribute('placeholder') || 'Select…';
    }
    input.setAttribute('aria-expanded', this.open ? 'true' : 'false');
  }

  _syncClear() {
    const btn = this.$('.clear');
    if (!btn) return;
    const show = this.clearable && !!this.value && !this.hasAttribute('disabled');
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
      return;
    }

    const options = this._filteredOptions();
    if (!options.length) {
      list.innerHTML = `<div class="empty">${escapeHtml(this._query.trim() ? 'No matches' : 'No options')}</div>`;
      return;
    }

    if (this._highlight >= options.length) this._highlight = options.length - 1;

    list.innerHTML = options.map((opt, i) => {
      const active = i === this._highlight ? ' active' : '';
      const selected = String(opt.value) === String(this.value) ? 'true' : 'false';
      const avatar = opt.initials
        ? `<vk-avatar size="sm" initials="${escapeHtml(opt.initials)}"></vk-avatar>`
        : '';
      const hint = opt.hint
        ? `<div class="option-hint">${escapeHtml(opt.hint)}</div>`
        : '';
      return `
        <div class="option${active}" part="option" role="option" id="${this._fieldId}-opt-${i}"
          data-value="${escapeHtml(opt.value)}" aria-selected="${selected}" tabindex="-1">
          ${avatar}
          <div class="option-body">
            <div class="option-label">${escapeHtml(opt.label || opt.value)}</div>
            ${hint}
          </div>
        </div>`;
    }).join('');

    if (this._highlight >= 0) {
      const activeEl = list.querySelector('.option.active');
      activeEl?.scrollIntoView({ block: 'nearest' });
      const input = this.$('input');
      if (input) input.setAttribute('aria-activedescendant', `${this._fieldId}-opt-${this._highlight}`);
    } else {
      this.$('input')?.removeAttribute('aria-activedescendant');
    }
    this._positionDropdown();
  }

  _onInput(e) {
    const input = e.target.closest('input');
    if (!input || !this.open) return;
    this._query = input.value;
    this._highlight = -1;
    this._refreshList();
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
      const opt = this._parseOptions().find((o) => String(o.value) === String(val));
      this._selectOption(opt);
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
      if (this.open) {
        e.preventDefault();
        this._closeDropdown();
        input.blur();
      }
      return;
    }

    if (!this.open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._openDropdown();
      }
      return;
    }

    const options = this._filteredOptions();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this._highlight = options.length ? (this._highlight + 1) % options.length : -1;
        this._refreshList();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this._highlight = options.length
          ? (this._highlight <= 0 ? options.length - 1 : this._highlight - 1)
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
    if (!this.open) return;
    const path = e.composedPath();
    if (!path.includes(this)) this._closeDropdown();
  }

  render() {
    const id = this._fieldId;
    const listId = `${id}-listbox`;
    const label = this.getAttribute('label') || '';
    const labelHtml = label
      ? `<label for="${id}" part="label">${escapeHtml(label)}</label>`
      : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <input
          id="${id}"
          part="input"
          type="text"
          autocomplete="off"
          role="combobox"
          aria-controls="${listId}"
          aria-expanded="${this.open ? 'true' : 'false'}"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          ${this.hasAttribute('disabled') ? 'disabled' : ''}
          aria-label="${escapeHtml(label || this.getAttribute('placeholder') || 'Combobox')}"
        >
        <button type="button" class="clear" part="clear" aria-label="Clear selection">&times;</button>
        <button type="button" class="toggle" part="toggle" aria-label="Toggle options" ${this.hasAttribute('disabled') ? 'disabled' : ''}>${CHEVRON}</button>
      </div>
      <div class="dropdown" part="dropdown" id="${listId}" role="listbox" popover="manual" aria-label="${escapeHtml(label || 'Options')}"></div>
      <span class="sr-only" role="status" aria-live="polite"></span>
    `;

    this._syncInputDisplay();
    this._syncClear();
    this._refreshList();
    if (this.open) {
      this._showDropdown();
      requestAnimationFrame(() => this._positionDropdown());
    }
  }
}

VkCombobox.define();
