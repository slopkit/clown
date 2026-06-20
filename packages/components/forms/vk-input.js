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
  .prefix:empty, .suffix:empty { display: none; }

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

  :host([disabled]) .wrapper {
    opacity: 0.6;
    background: var(--vk-color-surface-alt);
    cursor: not-allowed;
  }

  .hint {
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
  :host([error]) .hint { color: var(--vk-color-danger-text); }

  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Text input with label, hint, and validation.
 * @category forms
 * @attr label string
 * @attr type string default=text
 * @attr placeholder string
 * @attr value string
 * @attr hint string - Helper text below input
 * @attr error string - Error message (sets invalid state)
 * @attr required boolean
 * @attr disabled boolean
 * @attr variant boolean
 * @slot default - Main content
 * @event vk-input - { value: string }
 * @event vk-change - { value: string }
 * @example <vk-input label="Email" type="email" placeholder="you@example.com" hint="We never share your email"></vk-input>
 */
export class VkInput extends VkBase {
  static tag = 'vk-input';
  static observedAttributes = ['label', 'type', 'placeholder', 'value', 'error', 'hint', 'disabled', 'variant', 'required'];

  get _fieldId() { return this.__fieldId || (this.__fieldId = `vk-input-${++uid}`); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get type() { return this.getAttribute('type') || 'text'; }
  set type(v) { this.setAttribute('type', v); }

  get placeholder() { return this.getAttribute('placeholder') || ''; }
  set placeholder(v) { this.setAttribute('placeholder', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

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
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
    this._shadow.addEventListener('change', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('input', this);
    this._shadow.removeEventListener('change', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const input = this.$('input');
      if (input && input.value !== (newVal ?? '')) input.value = newVal ?? '';
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    const input = e.target.closest('input');
    if (!input) return;
    this.value = input.value;
    this.emit(e.type === 'input' ? 'vk-input' : 'vk-change', { value: this.value });
  }

  render() {
    const id = this._fieldId;
    const hintId = `${id}-hint`;
    const labelHtml = this.label
      ? `<label for="${id}" part="label">${escapeHtml(this.label)}</label>`
      : '';
    const hintHtml = this.hint
      ? `<div class="hint" id="${hintId}" part="hint"${this.error ? ' role="alert"' : ''}>${escapeHtml(this.hint)}</div>`
      : '';
    const attrs = [
      `id="${id}"`,
      `type="${escapeHtml(this.type)}"`,
      `placeholder="${escapeHtml(this.placeholder)}"`,
      `value="${escapeHtml(this.value)}"`,
      this.disabled ? 'disabled' : '',
      this.required ? 'required aria-required="true"' : '',
      this.error ? 'aria-invalid="true"' : '',
      this.hint ? `aria-describedby="${hintId}"` : '',
    ].filter(Boolean).join(' ');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <span class="prefix"><slot name="prefix"></slot></span>
        <input ${attrs} part="input">
        <span class="suffix"><slot name="suffix"></slot></span>
      </div>
      ${hintHtml}
    `;
  }
}

VkInput.define();
