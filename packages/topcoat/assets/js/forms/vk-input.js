import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '@slopkit/core/vk-group-item-styles.js';
import {
  FormAssociated, implicitSubmit, TEXT_CONTROL_ATTRS, forwardedAttrs, mirrorValidity, nativeChild, nextId, wireNativeField,
} from '@slopkit/core/vk-form-control.js';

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
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    letter-spacing: var(--vk-tracking-snug);
  }

  .wrapper {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition:
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      background var(--vk-transition-fast);
    overflow: hidden;
  }
  .wrapper:hover { border-color: var(--vk-color-text-muted); }
  .wrapper:focus-within {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  :host([variant="filled"]) .wrapper {
    background: var(--vk-color-surface-alt);
    border-color: transparent;
    box-shadow: none;
  }
  :host([variant="filled"]) .wrapper:focus-within {
    background: var(--vk-color-surface);
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  .prefix, .suffix {
    display: flex;
    align-items: center;
    padding-inline: var(--vk-spacing-sm);
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }
  .prefix[hidden], .suffix[hidden] { display: none; }

  input, ::slotted(input) {
    flex: 1;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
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
  ::slotted(input:disabled) { cursor: not-allowed; }
  input:disabled { cursor: not-allowed; }

  :host([disabled]) .wrapper {
    opacity: 0.6;
    background: var(--vk-color-surface-alt);
    cursor: not-allowed;
  }

  .hint, ::slotted([slot="hint"]) {
    display: block;
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.4;
  }
  :host([error]) .wrapper {
    border-color: var(--vk-color-danger);
  }
  :host([error]) .wrapper:focus-within {
    box-shadow: 0 0 0 var(--vk-ring-width) color-mix(in srgb, var(--vk-color-danger) 32%, transparent);
  }
  :host([error]) .hint, :host([error]) ::slotted([slot="hint"]) { color: var(--vk-color-danger-text); }

  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Text input with label, hint, and validation. Server-rendered forms: slot a native `<input>` (posts without JS, autofill works); without one the element is form-associated.
 * @category forms
 * @attr label string
 * @attr type string default=text
 * @attr placeholder string
 * @attr value string
 * @attr name string - Form field name (form-associated mode)
 * @attr autocomplete string - Forwarded to the inner input (form-associated mode)
 * @attr minlength number
 * @attr maxlength number
 * @attr pattern string
 * @attr inputmode string
 * @attr autofocus boolean
 * @attr hint string - Helper text below input
 * @attr error string - Error message (sets invalid state)
 * @attr required boolean
 * @attr disabled boolean
 * @attr variant string values=outlined|filled default=outlined
 * @slot default - Optional native `<input>` (primary path for server-rendered forms)
 * @slot label - Optional `<label>` (otherwise generated from `label`)
 * @slot prefix - Content before the input
 * @slot suffix - Content after the input
 * @event vk-input - { value: string }
 * @event vk-change - { value: string }
 * @example <form method="post"> <vk-input label="Email" hint="We never share your email"><input name="email" type="email" autocomplete="email" required></vk-input> </form> <vk-input label="Search" name="q" placeholder="Search…"></vk-input>
 */
export class VkInput extends FormAssociated(VkBase) {
  static tag = 'vk-input';
  static shadowOptions = { delegatesFocus: true };
  static observedAttributes = ['label', 'type', 'placeholder', 'value', 'error', 'hint', 'disabled', 'variant', 'required', ...TEXT_CONTROL_ATTRS];

  get _fieldId() { return this.__fieldId || (this.__fieldId = nextId('vk-input')); }
  _findNative() { return nativeChild(this, 'input'); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get type() { return this.getAttribute('type') || 'text'; }
  set type(v) { this.setAttribute('type', v); }

  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(v) { this.setAttribute('placeholder', v); }

  get value() {
    if (this._native) return this._native.value;
    return this._value ?? this.getAttribute('value') ?? '';
  }
  set value(v) {
    const next = v == null ? '' : String(v);
    if (this._native) { this._native.value = next; return; }
    this._value = next;
    const input = this.$('input');
    if (input && input.value !== next) input.value = next;
    this._updateFormState();
  }

  get error() { return this.hasAttribute('error'); }
  set error(v) { this.toggleAttribute('error', v); }

  get hint() { return this.getAttribute('hint') || ''; }
  set hint(v) { this.setAttribute('hint', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get variant() { return this.getAttribute('variant') || 'outlined'; }
  set variant(v) { this.setAttribute('variant', v); }

  get required() { return this.hasAttribute('required'); }
  set required(v) { this.toggleAttribute('required', v); }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._native = this._findNative();
      this._watchSlot();
      this._shadow.addEventListener('input', this);
      this._shadow.addEventListener('change', this);
      this._shadow.addEventListener('keydown', this);
      this._shadow.addEventListener('slotchange', (e) => {
        const slot = e.target;
        if (slot.name === 'prefix' || slot.name === 'suffix') {
          slot.parentElement.hidden = slot.assignedNodes().length === 0;
        }
      });
    }
    super.connectedCallback();
    this._updateFormState();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      // `value` attribute is the default value, like a native input.
      if (this._native || this._dirty) return;
      this._value = newVal ?? '';
      const input = this.$('input');
      if (input && input.value !== this._value) input.value = this._value;
      this._updateFormState();
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
    this._updateFormState();
  }

  handleEvent(e) {
    const input = e.composedPath()[0];
    if (!(input instanceof HTMLInputElement)) return;
    if (input !== this._native && input.getRootNode() !== this._shadow) return;
    if (e.type === 'keydown') {
      if (e.key === 'Enter' && !this._native && !e.isComposing) implicitSubmit(this._internals?.form);
      return;
    }
    if (!this._native) {
      this._dirty = true;
      this._value = input.value;
      this._updateFormState();
    }
    this.emit(e.type === 'input' ? 'vk-input' : 'vk-change', { value: this.value });
  }

  _updateFormState() {
    if (!this._internals || this._native) return;
    const input = this.$('input');
    this._internals.setFormValue(this.value);
    if (input) {
      input.setCustomValidity(this._customValidity || '');
      mirrorValidity(this._internals, input);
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
    if (native) wireNativeField(this, native, 'vk-input');
    const id = this._fieldId;
    const hintId = `${id}-hint`;
    const message = (this.getAttribute('error') || '') || this.hint;
    const labelHtml = native
      ? '<slot name="label"></slot>'
      : (this.label ? `<label for="${id}" part="label">${escapeHtml(this.label)}</label>` : '');
    const hintHtml = native
      ? '<slot name="hint"></slot>'
      : (message ? `<div class="hint" id="${hintId}" part="hint"${this.error ? ' role="alert"' : ''}>${escapeHtml(message)}</div>` : '');
    const disabled = this.disabled || this._formDisabled;
    const attrs = [
      `id="${id}"`,
      `type="${escapeHtml(this.type)}"`,
      this.placeholder ? `placeholder="${escapeHtml(this.placeholder)}"` : '',
      `value="${escapeHtml(this.value)}"`,
      forwardedAttrs(this, TEXT_CONTROL_ATTRS.filter((n) => n !== 'name'), escapeHtml),
      disabled ? 'disabled' : '',
      this.required ? 'required aria-required="true"' : '',
      this.error ? 'aria-invalid="true"' : '',
      message ? `aria-describedby="${hintId}"` : '',
    ].filter(Boolean).join(' ');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <span class="prefix"${this.querySelector(':scope > [slot="prefix"]') ? '' : ' hidden'}><slot name="prefix"></slot></span>
        <slot></slot>
        ${native ? '' : `<input ${attrs} part="input">`}
        <span class="suffix"${this.querySelector(':scope > [slot="suffix"]') ? '' : ' hidden'}><slot name="suffix"></slot></span>
      </div>
      ${hintHtml}
    `;
  }
}

VkInput.define();
