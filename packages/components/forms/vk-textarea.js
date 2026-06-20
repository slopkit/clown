import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';
import { groupFieldStyles, groupHostStyles, groupLabeledFieldStyles } from '../core/vk-group-item-styles.js';

let uid = 0;

const styles = `
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); }
  label { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text); }
  .wrapper {
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .wrapper:focus-within { border-color: var(--vk-color-primary); box-shadow: var(--vk-shadow-focus); }
  textarea {
    display: block; width: 100%; border: none; outline: none; background: transparent;
    padding: 0.625rem 0.75rem; font: inherit; font-size: var(--vk-font-size-base);
    color: var(--vk-color-text); min-height: 4rem; resize: vertical; line-height: var(--vk-line-height);
  }
  :host([resize="none"]) textarea { resize: none; }
  :host([resize="both"]) textarea { resize: both; }
  :host([error]) .wrapper { border-color: var(--vk-color-danger); }
  :host([disabled]) .wrapper { opacity: 0.6; cursor: not-allowed; }
  .meta { display: flex; justify-content: space-between; margin-top: var(--vk-spacing-xs); font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted); }
  .hint { flex: 1; }
  .count { margin-left: var(--vk-spacing-sm); }
  ${groupHostStyles}
  ${groupFieldStyles}
  ${groupLabeledFieldStyles}
`;

/**
 * @vk-component
 * Multi-line text input for prompts, notes, and JSON paste.
 * @category forms
 * @attr label string
 * @attr rows number default=4
 * @attr maxlength number
 * @attr resize string values=none|vertical|both
 * @attr hint string
 * @attr error boolean
 * @attr placeholder string
 * @attr value string
 * @attr disabled boolean
 * @attr required string
 * @slot default - Main content
 * @event vk-change - { value: string }
 * @example <vk-textarea label="Notes" rows="5" placeholder="Enter research notes…"></vk-textarea>
 */
export class VkTextarea extends VkBase {
  static tag = 'vk-textarea';
  static observedAttributes = ['label', 'placeholder', 'value', 'rows', 'hint', 'error', 'disabled', 'resize', 'maxlength', 'required'];

  get _fieldId() { return this.__fieldId || (this.__fieldId = `vk-textarea-${++uid}`); }
  get label() { return this.getAttribute('label') || ''; }
  get placeholder() { return this.getAttribute('placeholder') || ''; }
  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }
  get rows() { return this.getAttribute('rows') || '4'; }
  get hint() { return this.getAttribute('hint') || ''; }
  get maxlength() { return this.getAttribute('maxlength') || ''; }
  get resize() { return this.getAttribute('resize') || 'vertical'; }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('input', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const ta = this.$('textarea');
      if (ta && ta.value !== (newVal ?? '')) ta.value = newVal ?? '';
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    const ta = e.target.closest('textarea');
    if (!ta) return;
    this.value = ta.value;
    const count = this.$('.count');
    if (count) count.textContent = this.maxlength ? `${ta.value.length} / ${this.maxlength}` : '';
    this.emit('vk-input', { value: this.value });
    this.emit('vk-change', { value: this.value });
  }

  render() {
    const id = this._fieldId;
    const labelHtml = this.label ? `<label for="${id}">${escapeHtml(this.label)}</label>` : '';
    const countHtml = this.maxlength ? `<span class="count">0 / ${escapeHtml(this.maxlength)}</span>` : '';
    const hintHtml = this.hint ? `<span class="hint">${escapeHtml(this.hint)}</span>` : '';
    const metaHtml = (this.hint || this.maxlength) ? `<div class="meta">${hintHtml}${countHtml}</div>` : '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="wrapper" part="wrapper">
        <textarea id="${id}" part="textarea" rows="${escapeHtml(this.rows)}" placeholder="${escapeHtml(this.placeholder)}"
          ${this.disabled ? 'disabled' : ''} ${this.maxlength ? `maxlength="${escapeHtml(this.maxlength)}"` : ''}
          ${this.hasAttribute('error') ? 'aria-invalid="true"' : ''}>${escapeHtml(this.value)}</textarea>
      </div>
      ${metaHtml}
    `;
  }
}

VkTextarea.define();
