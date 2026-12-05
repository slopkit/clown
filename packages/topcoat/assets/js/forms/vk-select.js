import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';
import {
  FormAssociated, forwardedAttrs, mirrorValidity, nativeChild, nextId, wireNativeField,
} from '@slopkit/core/vk-form-control.js';

const FORWARD = ['autocomplete', 'autofocus'];

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  label, ::slotted([slot="label"]) {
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

  select, ::slotted(select) {
    flex: 1;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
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

  .hint, ::slotted([slot="hint"]) {
    display: block;
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.4;
  }
  :host([error]) .hint, :host([error]) ::slotted([slot="hint"]) { color: var(--vk-color-danger-text); }
  :host([error]) .wrapper { border-color: var(--vk-color-danger); }
  :host([disabled]) .wrapper { opacity: 0.6; background: var(--vk-color-surface-alt); }

  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Dropdown select with JSON or CSV options. Server-rendered forms: slot a native `<select>` with `<option>`s; without one the element is form-associated.
 * @category forms
 * @attr label string
 * @attr name string - Form field name (form-associated mode)
 * @attr value string
 * @attr options string - JSON array or comma-separated labels
 * @attr autocomplete string
 * @attr hint string
 * @attr error string - Error message (sets invalid state)
 * @attr required boolean
 * @attr disabled boolean
 * @slot default - Optional native `<select>` (primary path for server-rendered forms)
 * @slot label - Optional `<label>` (otherwise generated from `label`)
 * @event vk-change - { value: string }
 * @example <vk-select label="Country"><select name="country" autocomplete="country"><option value="pl">Poland</option><option value="de">Germany</option></select></vk-select> <vk-select label="Role" name="role" options='[{"label":"Engineer","value":"eng"},{"label":"Designer","value":"des"}]'></vk-select>
 */
export class VkSelect extends FormAssociated(VkBase) {
  static tag = 'vk-select';
  static shadowOptions = { delegatesFocus: true };
  static observedAttributes = ['label', 'name', 'value', 'options', 'hint', 'error', 'disabled', 'required', ...FORWARD];

  get _fieldId() { return this.__fieldId || (this.__fieldId = nextId('vk-select')); }
  _findNative() { return nativeChild(this, 'select'); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get value() {
    if (this._native) return this._native.value;
    const sel = this.$('select');
    if (sel) return sel.value;
    return this._value ?? this.getAttribute('value') ?? '';
  }
  set value(v) {
    const next = v == null ? '' : String(v);
    if (this._native) { this._native.value = next; return; }
    this._value = next;
    const sel = this.$('select');
    if (sel && sel.value !== next) sel.value = next;
    this._updateFormState();
  }

  get options() { return this.getAttribute('options') || ''; }
  set options(v) { this.setAttribute('options', v); }

  get hint() { return this.getAttribute('hint') || ''; }

  get error() { return this.hasAttribute('error'); }
  set error(v) { this.toggleAttribute('error', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get required() { return this.hasAttribute('required'); }
  set required(v) { this.toggleAttribute('required', v); }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._native = this._findNative();
      this._watchSlot();
      this._shadow.addEventListener('change', this);
      this._shadow.addEventListener('input', this);
    }
    super.connectedCallback();
    this._updateFormState();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      if (this._native || this._dirty) return;
      this.value = newVal ?? '';
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
    this._updateFormState();
  }

  handleEvent(e) {
    const sel = e.composedPath()[0];
    if (!(sel instanceof HTMLSelectElement)) return;
    if (sel !== this._native && sel.getRootNode() !== this._shadow) return;
    if (!this._native) {
      this._dirty = true;
      this._value = sel.value;
      this._updateFormState();
    }
    if (e.type === 'change') this.emit('vk-change', { value: this.value });
  }

  _updateFormState() {
    if (!this._internals || this._native) return;
    const sel = this.$('select');
    this._internals.setFormValue(this.value);
    if (sel) {
      sel.setCustomValidity(this._customValidity || '');
      mirrorValidity(this._internals, sel);
    }
  }

  formResetCallback() {
    this._dirty = false;
    this._value = undefined;
    this.render();
    this._updateFormState();
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  _optionsHtml() {
    const current = this._value ?? this.getAttribute('value') ?? '';
    let html = '';
    const addOption = (val, text) => {
      const selected = String(val) === current ? ' selected' : '';
      html += `<option value="${escapeHtml(val)}"${selected}>${escapeHtml(text)}</option>`;
    };
    if (!this.options) return html;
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
    return html;
  }

  render() {
    const native = this._native;
    if (native) wireNativeField(this, native, 'vk-select');
    const id = this._fieldId;
    const hintId = `${id}-hint`;
    const message = (this.getAttribute('error') || '') || this.hint;
    const labelHtml = native
      ? '<slot name="label"></slot>'
      : (this.label ? `<label for="${id}" part="label">${escapeHtml(this.label)}</label>` : '');
    const hintHtml = native
      ? '<slot name="hint"></slot>'
      : (message ? `<div class="hint" id="${hintId}" part="hint"${this.error ? ' role="alert"' : ''}>${escapeHtml(message)}</div>` : '');

    const attrs = [
      `id="${id}"`,
      forwardedAttrs(this, FORWARD, escapeHtml),
      (this.disabled || this._formDisabled) ? 'disabled' : '',
      this.required ? 'required aria-required="true"' : '',
      this.error ? 'aria-invalid="true"' : '',
      message ? `aria-describedby="${hintId}"` : '',
    ].filter(Boolean).join(' ');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <slot></slot>
        ${native ? '' : `<select ${attrs} part="select">${this._optionsHtml()}</select>`}
        <span class="arrow" part="arrow"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
      </div>
      ${hintHtml}
    `;
  }
}

VkSelect.define();
