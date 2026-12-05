import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';
import {
  FormAssociated, forwardedAttrs, mirrorValidity, nativeChild, nextId, wireNativeField,
} from '@slopkit/core/vk-form-control.js';

const FORWARD = ['autocomplete', 'minlength', 'maxlength', 'autofocus', 'readonly', 'spellcheck', 'wrap', 'dirname'];

const styles = `
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); }
  label, ::slotted([slot="label"]) { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text); }
  .wrapper {
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .wrapper:focus-within { border-color: var(--vk-color-primary); box-shadow: var(--vk-shadow-focus); }
  textarea, ::slotted(textarea) {
    box-sizing: border-box; margin: 0;
    display: block; width: 100%; border: none; outline: none; background: transparent;
    padding: 0.625rem 0.75rem; font: inherit; font-size: var(--vk-font-size-base);
    color: var(--vk-color-text); min-height: 4rem; resize: vertical; line-height: var(--vk-line-height);
  }
  textarea::placeholder { color: var(--vk-color-text-muted); }
  :host([resize="none"]) textarea, :host([resize="none"]) ::slotted(textarea) { resize: none; }
  :host([resize="both"]) textarea, :host([resize="both"]) ::slotted(textarea) { resize: both; }
  :host([error]) .wrapper { border-color: var(--vk-color-danger); }
  :host([error]) .hint, :host([error]) ::slotted([slot="hint"]) { color: var(--vk-color-danger-text); }
  :host([disabled]) .wrapper { opacity: 0.6; cursor: not-allowed; }
  .meta { display: flex; justify-content: space-between; margin-top: var(--vk-spacing-xs); font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted); }
  .hint, ::slotted([slot="hint"]) { flex: 1; }
  .count { margin-left: var(--vk-spacing-sm); }
  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Multi-line text input for prompts, notes, and JSON paste. Server-rendered forms: slot a native `<textarea>`; without one the element is form-associated.
 * @category forms
 * @attr label string
 * @attr name string - Form field name (form-associated mode)
 * @attr rows number default=4
 * @attr minlength number
 * @attr maxlength number - Also shows a character counter
 * @attr autocomplete string
 * @attr autofocus boolean
 * @attr resize string values=none|vertical|both
 * @attr hint string
 * @attr error string - Error message (sets invalid state)
 * @attr placeholder string
 * @attr value string
 * @attr disabled boolean
 * @attr required boolean
 * @slot default - Optional native `<textarea>` (primary path for server-rendered forms)
 * @slot label - Optional `<label>` (otherwise generated from `label`)
 * @event vk-input - { value: string }
 * @event vk-change - { value: string }
 * @example <vk-textarea label="Notes" hint="Markdown is fine"><textarea name="notes" rows="5" maxlength="500"></textarea></vk-textarea> <vk-textarea label="Prompt" name="prompt" rows="3" placeholder="Describe the change…"></vk-textarea>
 */
export class VkTextarea extends FormAssociated(VkBase) {
  static tag = 'vk-textarea';
  static shadowOptions = { delegatesFocus: true };
  static observedAttributes = ['label', 'name', 'placeholder', 'value', 'rows', 'hint', 'error', 'disabled', 'resize', 'required', ...FORWARD];

  get _fieldId() { return this.__fieldId || (this.__fieldId = nextId('vk-textarea')); }
  _findNative() { return nativeChild(this, 'textarea'); }

  get label() { return this.getAttribute('label') || ''; }
  get placeholder() { return this.getAttribute('placeholder') || ''; }
  get value() {
    if (this._native) return this._native.value;
    return this._value ?? this.getAttribute('value') ?? '';
  }
  set value(v) {
    const next = v == null ? '' : String(v);
    if (this._native) { this._native.value = next; this._updateCount(); return; }
    this._value = next;
    const ta = this.$('textarea');
    if (ta && ta.value !== next) ta.value = next;
    this._updateCount();
    this._updateFormState();
  }
  get rows() { return this.getAttribute('rows') || '4'; }
  get hint() { return this.getAttribute('hint') || ''; }
  get maxlength() {
    return (this._native ? this._native.getAttribute('maxlength') : this.getAttribute('maxlength')) || '';
  }
  get resize() { return this.getAttribute('resize') || 'vertical'; }
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }
  get required() { return this.hasAttribute('required'); }
  set required(v) { this.toggleAttribute('required', v); }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._native = this._findNative();
      this._watchSlot();
      this._shadow.addEventListener('input', this);
      this._shadow.addEventListener('change', this);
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
    const ta = e.composedPath()[0];
    if (!(ta instanceof HTMLTextAreaElement)) return;
    if (ta !== this._native && ta.getRootNode() !== this._shadow) return;
    if (!this._native) {
      this._dirty = true;
      this._value = ta.value;
      this._updateFormState();
    }
    this._updateCount();
    this.emit(e.type === 'input' ? 'vk-input' : 'vk-change', { value: this.value });
  }

  _updateCount() {
    const count = this.$('.count');
    if (count) count.textContent = this.maxlength ? `${this.value.length} / ${this.maxlength}` : '';
  }

  _updateFormState() {
    if (!this._internals || this._native) return;
    const ta = this.$('textarea');
    this._internals.setFormValue(this.value);
    if (ta) {
      ta.setCustomValidity(this._customValidity || '');
      mirrorValidity(this._internals, ta);
    }
  }

  formResetCallback() {
    this._dirty = false;
    this.value = this.getAttribute('value') ?? '';
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  render() {
    const native = this._native;
    if (native) wireNativeField(this, native, 'vk-textarea');
    const id = this._fieldId;
    const hintId = `${id}-hint`;
    const hasError = this.hasAttribute('error');
    const message = (this.getAttribute('error') || '') || this.hint;
    const labelHtml = native
      ? '<slot name="label"></slot>'
      : (this.label ? `<label for="${id}" part="label">${escapeHtml(this.label)}</label>` : '');
    const countHtml = this.maxlength ? `<span class="count">${this.value.length} / ${escapeHtml(this.maxlength)}</span>` : '';
    const hintHtml = native
      ? '<slot name="hint"></slot>'
      : (message ? `<span class="hint" id="${hintId}" part="hint"${hasError ? ' role="alert"' : ''}>${escapeHtml(message)}</span>` : '');
    const metaHtml = (message || this.maxlength) ? `<div class="meta">${hintHtml}${countHtml}</div>` : '';
    const disabled = this.hasAttribute('disabled') || this._formDisabled;
    const attrs = [
      `id="${id}"`,
      `rows="${escapeHtml(this.rows)}"`,
      this.placeholder ? `placeholder="${escapeHtml(this.placeholder)}"` : '',
      forwardedAttrs(this, FORWARD, escapeHtml),
      disabled ? 'disabled' : '',
      this.required ? 'required aria-required="true"' : '',
      hasError ? 'aria-invalid="true"' : '',
      message ? `aria-describedby="${hintId}"` : '',
    ].filter(Boolean).join(' ');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <slot></slot>
        ${native ? '' : `<textarea ${attrs} part="textarea">${escapeHtml(this.value)}</textarea>`}
      </div>
      ${metaHtml}
    `;
  }
}

VkTextarea.define();
