import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import {
  FormAssociated, implicitSubmit, forwardedAttrs, nativeChild, nextId, wireNativeField,
} from '@slopkit/core/vk-form-control.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    --vk-otp-cell: 2.75rem;
  }

  label, ::slotted([slot="label"]) {
    display: block;
    margin-bottom: var(--vk-spacing-xs);
    font-weight: var(--vk-font-weight-medium);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    letter-spacing: var(--vk-tracking-snug);
  }

  .field {
    position: relative;
    display: inline-block;
    vertical-align: top; /* on the baseline, the first digit would shift the hint */
    max-width: 100%;
  }

  .cells {
    display: flex;
    gap: var(--vk-spacing-xs);
    pointer-events: none;
  }

  .cell {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--vk-otp-cell);
    height: calc(var(--vk-otp-cell) * 1.15);
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    font-family: var(--vk-font-mono, ui-monospace, monospace);
    font-size: var(--vk-font-size-xl);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .cell.gap { margin-inline-start: var(--vk-spacing-sm); }
  :host([data-focus]) .cell.active {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }
  :host([data-focus]) .cell.active:empty::after {
    content: '';
    width: 1px;
    height: 1.2em;
    background: var(--vk-color-text);
    animation: vk-otp-caret 1s steps(1) infinite;
  }
  @keyframes vk-otp-caret { 50% { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    :host([data-focus]) .cell.active:empty::after { animation: none; }
  }

  /* One real input stretched over the cells: autofill, paste and a11y stay native. */
  input, ::slotted(input) {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: transparent;
    caret-color: transparent;
    font-size: 16px;
    letter-spacing: 0;
    text-indent: -9999px;
    cursor: text;
  }

  :host([error]) .cell { border-color: var(--vk-color-danger); }
  :host([disabled]) .cells { opacity: 0.6; }
  :host([disabled]) input, :host([disabled]) ::slotted(input) { cursor: not-allowed; }

  .hint, ::slotted([slot="hint"]) {
    display: block;
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.4;
  }
  :host([error]) .hint, :host([error]) ::slotted([slot="hint"]) { color: var(--vk-color-danger-text); }
`;

/**
 * @vk-component
 * One-time code entry (e.g. a 6-digit email verification code) drawn as cells over a single real input, so autofill (`autocomplete="one-time-code"`) and pasting the whole code work. Server-rendered forms: slot a native `<input>`; without one the element is form-associated.
 * @category forms
 * @attr label string
 * @attr length number default=6 - Number of characters
 * @attr mode string values=numeric|alphanumeric default=numeric - Characters kept on input/paste
 * @attr name string - Form field name (form-associated mode)
 * @attr value string
 * @attr hint string
 * @attr error string - Error message (sets invalid state)
 * @attr required boolean
 * @attr disabled boolean
 * @attr autofocus boolean
 * @attr auto-submit boolean - Submit the enclosing form once the code is complete
 * @slot default - Optional native `<input autocomplete="one-time-code" inputmode="numeric">` (primary path for server-rendered forms)
 * @slot label - Optional `<label>` (otherwise generated from `label`)
 * @event vk-input - { value: string }
 * @event vk-complete - { value: string } — all cells filled
 * @example <vk-otp label="Verification code" hint="We sent a 6-digit code to your email"><input name="code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required></vk-otp>
 */
export class VkOtp extends FormAssociated(VkBase) {
  static tag = 'vk-otp';
  static shadowOptions = { delegatesFocus: true };
  static observedAttributes = ['label', 'length', 'mode', 'name', 'value', 'hint', 'error', 'required', 'disabled', 'autofocus'];

  get _fieldId() { return this.__fieldId || (this.__fieldId = nextId('vk-otp')); }
  _findNative() { return nativeChild(this, 'input'); }

  get length() {
    const n = parseInt(this.getAttribute('length') || '', 10);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 12) : 6;
  }
  get mode() { return this.getAttribute('mode') === 'alphanumeric' ? 'alphanumeric' : 'numeric'; }

  get _input() { return this._native || this.$('input'); }

  get value() {
    if (this._native) return this._native.value;
    return this._value ?? this._clean(this.getAttribute('value') || '');
  }
  set value(v) {
    const next = this._clean(v == null ? '' : String(v));
    // After the value was replaced, the same code can complete again.
    if (next !== this._completed) this._completed = null;
    if (this._native) this._native.value = next;
    else {
      this._value = next;
      const input = this.$('input');
      if (input) input.value = next;
    }
    this._paint();
    this._updateFormState();
  }

  get disabled() { return this.hasAttribute('disabled'); }
  get required() { return this.hasAttribute('required'); }

  _clean(raw) {
    const kept = this.mode === 'numeric'
      ? raw.replace(/\D/g, '')
      : raw.replace(/[^0-9a-z]/gi, '').toUpperCase();
    return kept.slice(0, this.length);
  }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._native = this._findNative();
      this._watchSlot();
      for (const t of ['input', 'keydown', 'paste', 'focusin', 'focusout', 'keyup', 'select']) this._shadow.addEventListener(t, this);
      // `paste` and `focusin` from a slotted input travel through the shadow tree too.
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

  _isOurs(el) {
    return el instanceof HTMLInputElement && (el === this._native || el.getRootNode() === this._shadow);
  }

  handleEvent(e) {
    const input = e.composedPath()[0];
    if (!this._isOurs(input)) return;
    switch (e.type) {
      case 'paste': {
        const text = e.clipboardData?.getData('text') ?? '';
        e.preventDefault();
        this._accept(input, this._clean(text));
        break;
      }
      case 'input': {
        const clean = this._clean(input.value);
        if (clean !== input.value) input.value = clean;
        this._accept(input, clean);
        break;
      }
      case 'focusin':
        this.toggleAttribute('data-focus', true);
        // Keep the caret at the end so typing fills the next cell.
        requestAnimationFrame(() => { try { input.setSelectionRange(input.value.length, input.value.length); } catch { /* type without selection */ } });
        this._paint();
        break;
      case 'keydown':
        if (e.key === 'Enter' && !this._native && !e.isComposing) implicitSubmit(this._internals?.form);
        break;
      case 'focusout':
        this.removeAttribute('data-focus');
        this._paint();
        break;
      default:
        this._paint();
    }
  }

  _accept(input, clean) {
    input.value = clean;
    if (!this._native) {
      this._dirty = true;
      this._value = clean;
    }
    this._paint();
    this._updateFormState();
    this.emit('vk-input', { value: clean });
    if (clean.length === this.length && clean !== this._completed) {
      this._completed = clean;
      this.emit('vk-complete', { value: clean });
      if (this.hasAttribute('auto-submit')) {
        const form = input.form || this._internals?.form;
        form?.requestSubmit?.();
      }
    } else if (clean.length < this.length) {
      this._completed = null;
    }
  }

  _paint() {
    const cells = this.$$('.cell');
    if (!cells.length) return;
    const v = this.value;
    const active = Math.min(v.length, this.length - 1);
    cells.forEach((cell, i) => {
      cell.textContent = v[i] || '';
      cell.classList.toggle('active', i === active);
    });
  }

  _updateFormState() {
    if (!this._internals || this._native) return;
    const v = this.value;
    this._internals.setFormValue(v);
    const input = this.$('input');
    if (this._customValidity) this._internals.setValidity({ customError: true }, this._customValidity, input || undefined);
    else if (this.required && !v) this._internals.setValidity({ valueMissing: true }, 'Please enter the code.', input || undefined);
    else if (v && v.length < this.length) this._internals.setValidity({ tooShort: true }, `Enter all ${this.length} characters.`, input || undefined);
    else this._internals.setValidity({});
  }

  formResetCallback() {
    this._dirty = false;
    this._completed = null;
    this.value = this.getAttribute('value') || '';
  }

  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state;
  }

  render() {
    const native = this._native;
    if (native) {
      wireNativeField(this, native, 'vk-otp');
      if (!native.hasAttribute('autocomplete')) native.setAttribute('autocomplete', 'one-time-code');
      if (!native.hasAttribute('inputmode')) native.setAttribute('inputmode', this.mode === 'numeric' ? 'numeric' : 'text');
      if (!native.hasAttribute('spellcheck')) native.setAttribute('spellcheck', 'false');
      const clean = this._clean(native.value);
      if (clean !== native.value) native.value = clean;
    }
    const id = this._fieldId;
    const hintId = `${id}-hint`;
    const hasError = this.hasAttribute('error');
    const message = (this.getAttribute('error') || '') || this.getAttribute('hint') || '';
    const label = this.getAttribute('label') || '';
    const labelHtml = native
      ? '<slot name="label"></slot>'
      : (label ? `<label for="${id}" part="label">${escapeHtml(label)}</label>` : '');
    const hintHtml = native
      ? '<slot name="hint"></slot>'
      : (message ? `<div class="hint" id="${hintId}" part="hint"${hasError ? ' role="alert"' : ''}>${escapeHtml(message)}</div>` : '');
    const n = this.length;
    const split = n === 6 || n === 8 ? n / 2 : 0;
    const cells = Array.from({ length: n }, (_, i) => `<span class="cell${split && i === split ? ' gap' : ''}" part="cell"></span>`).join('');
    const attrs = [
      `id="${id}"`,
      'type="text"',
      'autocomplete="one-time-code"',
      `inputmode="${this.mode === 'numeric' ? 'numeric' : 'text'}"`,
      'spellcheck="false"',
      `maxlength="${n}"`,
      `value="${escapeHtml(this.value)}"`,
      forwardedAttrs(this, ['autofocus'], escapeHtml),
      (this.disabled || this._formDisabled) ? 'disabled' : '',
      this.required ? 'required' : '',
      hasError ? 'aria-invalid="true"' : '',
      message ? `aria-describedby="${hintId}"` : '',
    ].filter(Boolean).join(' ');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="field" part="field">
        <div class="cells" aria-hidden="true">${cells}</div>
        <slot></slot>
        ${native ? '' : `<input ${attrs} part="input">`}
      </div>
      ${hintHtml}
    `;
    this._paint();
  }
}

VkOtp.define();
