import { VkBase } from '@slopkit/core/vk-base.js';
import { FormAssociated, ensureId, nativeChild } from '@slopkit/core/vk-form-control.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    cursor: pointer;
    color: var(--vk-color-text);
    -webkit-tap-highlight-color: transparent;
  }

  .box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.15rem;
    height: 1.15rem;
    border: 1.5px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-xs);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: background var(--vk-transition-fast), border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
    flex-shrink: 0;
    line-height: 0;
  }
  :host(:hover) .box { border-color: var(--vk-color-primary); }
  :host(:focus-visible) { outline: none; }
  :host(:focus-visible) .box,
  :host([data-focus-visible]) .box { box-shadow: var(--vk-shadow-focus); border-color: var(--vk-color-primary); }

  /* Slotted native checkbox: invisible, stretched over the box so it takes the clicks. */
  ::slotted(input) {
    position: absolute;
    inset: -0.25rem;
    width: calc(100% + 0.5rem);
    height: calc(100% + 0.5rem);
    margin: 0;
    opacity: 0;
    cursor: inherit;
    z-index: 1;
  }
  ::slotted(label) { cursor: inherit; }

  :host([checked]) .box,
  :host([indeterminate]) .box {
    background: var(--vk-color-primary);
    border-color: var(--vk-color-primary);
  }

  .check {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 0.7rem;
    height: 0.7rem;
    color: var(--vk-color-on-primary);
    display: none;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .check svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
    animation: vk-draw var(--vk-duration-base) var(--vk-ease-out) forwards;
  }
  @keyframes vk-draw { to { stroke-dashoffset: 0; } }
  :host([checked]) .check { display: flex; }

  :host([indeterminate]) .check { display: none; }
  :host([indeterminate]) .indet {
    display: block;
    position: absolute;
    inset: 0;
    margin: auto;
    width: 0.6rem;
    height: 2px;
    background: var(--vk-color-on-primary);
    border-radius: 1px;
    pointer-events: none;
  }
  .indet { display: none; }

  :host([disabled]) { opacity: 0.5; cursor: not-allowed; }
`;

/**
 * @vk-component
 * Toggle checkbox with optional indeterminate state. Server-rendered forms: slot a native `<input type="checkbox">` plus its label text; without one the element is form-associated.
 * @category forms
 * @attr checked boolean
 * @attr indeterminate boolean
 * @attr disabled boolean
 * @attr required boolean
 * @attr name string - Form field name (form-associated mode)
 * @attr value string default=on - Submitted value when checked (form-associated mode)
 * @slot default - Label text, and optionally a native `<input type="checkbox">` (primary path for server-rendered forms)
 * @event vk-change - { checked: boolean }
 * @example <vk-checkbox><input type="checkbox" name="newsletter" value="yes"> Subscribe to newsletter</vk-checkbox> <vk-checkbox name="terms" required>I accept the terms</vk-checkbox>
 */
export class VkCheckbox extends FormAssociated(VkBase) {
  static tag = 'vk-checkbox';
  static observedAttributes = ['checked', 'indeterminate', 'disabled', 'required', 'name', 'value'];

  _findNative() { return nativeChild(this, 'input[type="checkbox"]'); }

  get checked() { return this._native ? this._native.checked : this.hasAttribute('checked'); }
  set checked(v) {
    if (this._native) this._native.checked = !!v;
    this.toggleAttribute('checked', !!v);
  }

  get indeterminate() { return this.hasAttribute('indeterminate'); }
  set indeterminate(v) { this.toggleAttribute('indeterminate', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get required() { return this.hasAttribute('required'); }
  set required(v) { this.toggleAttribute('required', v); }

  get value() { return this._native ? this._native.value : (this.getAttribute('value') ?? 'on'); }
  set value(v) {
    if (this._native) this._native.value = v;
    else this.setAttribute('value', v);
  }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._defaultChecked = this.hasAttribute('checked');
      this._native = this._findNative();
      this._watchSlot();
      this.addEventListener('click', this);
      this.addEventListener('keydown', this);
      this.addEventListener('change', this);
      this.addEventListener('focusin', this);
      this.addEventListener('focusout', this);
    }
    super.connectedCallback();
    this._syncState();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    // Only the indeterminate dash and the check swap; no re-render needed.
    if (!this._native) super.attributeChangedCallback(name, oldVal, newVal);
    this._syncState();
  }

  /** Wire the slotted native checkbox: slot it into the box and label it. */
  _wireNative() {
    const input = this._native;
    input.slot = 'control';
    const id = ensureId(input, 'vk-checkbox');
    let label = [...this.children].find((el) => el.tagName === 'LABEL');
    if (!label) {
      const loose = [...this.childNodes].filter((n) => n !== input
        && (n.nodeType === Node.ELEMENT_NODE ? !n.slot : n.textContent.trim()));
      if (loose.length) {
        label = document.createElement('label');
        label.setAttribute('data-vk-gen', 'label');
        label.append(...loose);
        this.append(label);
      }
    }
    if (label) label.htmlFor = id;
    if (this._native.disabled) this.toggleAttribute('disabled', true);
    if (this._native.checked !== this.hasAttribute('checked')) this.toggleAttribute('checked', this._native.checked);
    if (!this._resetHooked) {
      this._resetHooked = true;
      // A native form reset changes `checked` without firing `change`.
      document.addEventListener('reset', (e) => {
        if (this._native && e.target === this._native.form) setTimeout(() => this._syncState(), 0);
      }, true);
    }
  }

  _syncState() {
    const input = this._native;
    if (input) {
      for (const a of ['role', 'aria-checked', 'aria-disabled', 'aria-required', 'tabindex']) this.removeAttribute(a);
      if (this.hasAttribute('disabled')) input.disabled = true;
      if (this.hasAttribute('required')) input.required = true;
      input.indeterminate = this.indeterminate;
      if (input.checked !== this.hasAttribute('checked')) this.toggleAttribute('checked', input.checked);
      return;
    }
    this.setAttribute('role', 'checkbox');
    this.setAttribute('aria-checked', this.indeterminate ? 'mixed' : String(this.checked));
    if (this.required) this.setAttribute('aria-required', 'true');
    else this.removeAttribute('aria-required');
    const disabled = this.disabled || this._formDisabled;
    if (disabled) {
      this.setAttribute('aria-disabled', 'true');
      this.setAttribute('tabindex', '-1');
    } else {
      this.removeAttribute('aria-disabled');
      this.setAttribute('tabindex', '0');
    }
    if (this._internals) {
      this._internals.setFormValue(this.checked ? this.value : null);
      if (this._customValidity) {
        this._internals.setValidity({ customError: true }, this._customValidity);
      } else if (this.required && !this.checked) {
        this._internals.setValidity({ valueMissing: true }, 'Please tick this box if you want to proceed.');
      } else {
        this._internals.setValidity({});
      }
    }
  }

  _updateFormState() { this._syncState(); }

  formResetCallback() {
    if (this._native) return;
    this.toggleAttribute('checked', !!this._defaultChecked);
    this.removeAttribute('indeterminate');
  }

  formStateRestoreCallback(state) {
    if (this._native) return;
    this.toggleAttribute('checked', state != null);
  }

  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
    this._syncState();
  }

  handleEvent(e) {
    if (this._native) {
      if (e.type === 'change' && e.target === this._native) {
        this.removeAttribute('indeterminate');
        this._syncState();
        this.emit('vk-change', { checked: this._native.checked });
      } else if (e.type === 'focusin' && e.target === this._native) {
        this.toggleAttribute('data-focus-visible', this._native.matches(':focus-visible'));
      } else if (e.type === 'focusout') {
        this.removeAttribute('data-focus-visible');
      } else if (e.type === 'click' && !e.composedPath().some((n) => n === this._native || n.tagName === 'LABEL' || n.tagName === 'A')) {
        // Clicks on the gap between box and label still toggle.
        this._native.click();
      }
      return;
    }
    if (e.type === 'change' || e.type === 'focusin' || e.type === 'focusout') return;
    if (e.type === 'keydown') {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
    }
    if (this.disabled || this._formDisabled) return;
    if (this.indeterminate) {
      this.indeterminate = false;
      this.checked = true;
    } else {
      this.checked = !this.checked;
    }
    this.emit('vk-change', { checked: this.checked });
  }

  render() {
    if (this._native) this._wireNative();
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="box" part="box">
        <slot name="control"></slot>
        <span class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5" pathLength="24"></path></svg></span>
        <span class="indet"></span>
      </div>
      <slot></slot>
    `;
  }
}

VkCheckbox.define();
