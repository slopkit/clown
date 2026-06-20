import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '../core/vk-group-item-styles.js';

let uid = 0;

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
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
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .wrapper:hover { border-color: var(--vk-color-text-muted); }
  .wrapper:focus-within {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  select {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    padding: 0.5rem 0.75rem;
    padding-right: 2.25rem;
    font: inherit;
    font-size: var(--vk-font-size-base);
    color: var(--vk-color-text);
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
  }

  .arrow {
    position: absolute;
    right: 0.75rem;
    display: flex;
    color: var(--vk-color-text-muted);
    pointer-events: none;
    transition: transform var(--vk-transition-fast);
  }
  .wrapper:focus-within .arrow { color: var(--vk-color-primary); }

  :host([error]) .wrapper { border-color: var(--vk-color-danger); }
  :host([disabled]) .wrapper { opacity: 0.6; background: var(--vk-color-surface-alt); }

  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Dropdown select with JSON or CSV options.
 * @category forms
 * @attr label string
 * @attr value string
 * @attr options string - JSON array or comma-separated labels
 * @attr error string
 * @attr required boolean
 * @attr disabled boolean
 * @slot default - Main content
 * @event vk-change - { value: string }
 * @example <vk-select label="Role" options='[{"label":"Engineer","value":"eng"},{"label":"Designer","value":"des"}]'></vk-select>
 */
export class VkSelect extends VkBase {
  static tag = 'vk-select';
  static observedAttributes = ['label', 'value', 'options', 'error', 'disabled', 'required'];

  get _fieldId() { return this.__fieldId || (this.__fieldId = `vk-select-${++uid}`); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  get options() { return this.getAttribute('options') || ''; }
  set options(v) { this.setAttribute('options', v); }

  get error() { return this.hasAttribute('error'); }
  set error(v) { this.toggleAttribute('error', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get required() { return this.hasAttribute('required'); }
  set required(v) { this.toggleAttribute('required', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('change', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('change', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const sel = this.$('select');
      if (sel && sel.value !== (newVal ?? '')) sel.value = newVal ?? '';
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    const sel = e.target.closest('select');
    if (!sel) return;
    this.value = sel.value;
    this.emit('vk-change', { value: this.value });
  }

  render() {
    const id = this._fieldId;
    const labelHtml = this.label
      ? `<label for="${id}" part="label">${escapeHtml(this.label)}</label>`
      : '';
    let optHtml = '';
    const addOption = (val, text) => {
      const selected = String(val) === this.value ? ' selected' : '';
      optHtml += `<option value="${escapeHtml(val)}"${selected}>${escapeHtml(text)}</option>`;
    };
    try {
      const parsed = JSON.parse(this.options);
      parsed.forEach(opt => {
        const val = typeof opt === 'string' ? opt : opt.value;
        const text = typeof opt === 'string' ? opt : opt.label;
        addOption(val, text);
      });
    } catch {
      this.options.split(',').forEach(opt => {
        const t = opt.trim();
        addOption(t, t);
      });
    }

    const attrs = [
      `id="${id}"`,
      this.disabled ? 'disabled' : '',
      this.required ? 'required aria-required="true"' : '',
      this.error ? 'aria-invalid="true"' : '',
    ].filter(Boolean).join(' ');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <select ${attrs} part="select">${optHtml}</select>
        <span class="arrow" part="arrow"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
      </div>
    `;
  }
}

VkSelect.define();
