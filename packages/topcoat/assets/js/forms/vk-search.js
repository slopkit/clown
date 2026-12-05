import { VkBase } from '@slopkit/core/vk-base.js';
import { debounce, escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';

const SEARCH_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>';

const styles = `
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); }
  label { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text); }
  .wrapper {
    display: flex; align-items: center; gap: var(--vk-spacing-xs);
    border: 1px solid var(--vk-color-border-strong); border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface); box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .wrapper:focus-within { border-color: var(--vk-color-primary); box-shadow: var(--vk-shadow-focus); }
  .icon { display: flex; padding-left: var(--vk-spacing-sm); color: var(--vk-color-text-muted); flex-shrink: 0; }
  input { flex: 1; border: none; outline: none; background: transparent; padding: 0.5rem 0.25rem 0.5rem 0;
    font: inherit; font-size: var(--vk-font-size-base); color: var(--vk-color-text); min-width: 0; }
  input::placeholder { color: var(--vk-color-text-muted); }
  .clear {
    display: none; align-items: center; justify-content: center; width: 1.75rem; height: 1.75rem;
    margin-right: var(--vk-spacing-xs); border: none; border-radius: var(--vk-radius-sm);
    background: transparent; color: var(--vk-color-text-muted); cursor: pointer;
  }
  .clear:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .clear.visible { display: inline-flex; }
  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Search input with icon, clear button, and debounced vk-search event.
 * @category forms
 * @attr placeholder string
 * @attr debounce number default=200
 * @attr label string
 * @attr value string
 * @attr disabled boolean
 * @slot default - Main content
 * @event vk-search - { value: string }
 * @example <vk-search placeholder="Filter results…"></vk-search>
 */
export class VkSearch extends VkBase {
  static tag = 'vk-search';
  static observedAttributes = ['label', 'placeholder', 'value', 'debounce', 'disabled'];

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  constructor() {
    super();
    this._emitSearch = debounce((value) => this.emit('vk-search', { value }), 200);
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('input', this);
    this._shadow.removeEventListener('click', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const input = this.$('input');
      if (input && input.value !== (newVal ?? '')) input.value = newVal ?? '';
      this._syncClear();
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    if (e.target.closest('.clear')) {
      this.value = '';
      const input = this.$('input');
      if (input) input.value = '';
      this._syncClear();
      this.emit('vk-search', { value: '' });
      input?.focus();
      return;
    }
    const input = e.target.closest('input');
    if (!input) return;
    this.value = input.value;
    this._syncClear();
    this.emit('vk-input', { value: this.value });
    const ms = Number(this.getAttribute('debounce') || 200);
    if (this._debounceMs !== ms) {
      this._debounceMs = ms;
      this._emitSearch = debounce((value) => this.emit('vk-search', { value }), ms);
    }
    this._emitSearch(this.value);
  }

  _syncClear() {
    const btn = this.$('.clear');
    if (btn) btn.classList.toggle('visible', !!this.value);
  }

  render() {
    const label = this.getAttribute('label') || '';
    const labelHtml = label ? `<label>${escapeHtml(label)}</label>` : '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <span class="icon">${SEARCH_ICON}</span>
        <input type="search" part="input" placeholder="${escapeHtml(this.getAttribute('placeholder') || 'Search…')}"
          value="${escapeHtml(this.value)}" ${this.hasAttribute('disabled') ? 'disabled' : ''}
          aria-label="${escapeHtml(label || this.getAttribute('placeholder') || 'Search')}">
        <button type="button" class="clear" part="clear" aria-label="Clear search">&times;</button>
      </div>
    `;
    this._syncClear();
  }
}

VkSearch.define();
