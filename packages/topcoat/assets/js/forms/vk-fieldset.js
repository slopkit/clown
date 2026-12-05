import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

let uid = 0;

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  fieldset {
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md);
    padding: var(--vk-spacing-lg);
    margin: 0;
  }

  legend {
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    padding: 0 var(--vk-spacing-xs);
  }

  .desc {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    margin-top: var(--vk-spacing-xs);
    margin-bottom: var(--vk-spacing-md);
  }

  .error {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-danger);
    margin-top: var(--vk-spacing-sm);
  }

  ::slotted(*) {
    margin-bottom: var(--vk-spacing-md);
  }
  ::slotted(*:last-child) {
    margin-bottom: 0;
  }

  :host([error]) fieldset {
    border-color: var(--vk-color-danger);
  }
  :host([error]) legend {
    color: var(--vk-color-danger);
  }
`;

/**
 * @vk-component
 * Grouped form fields with legend and error.
 * @category forms
 * @attr label string - Legend text
 * @attr description string
 * @attr error string
 * @slot default - Main content
 * @example <vk-fieldset label="Shipping address" description="Where should we send your order?"> <vk-input label="Street" name="street"></vk-input> <vk-select label="Country" name="country" options="US,CA,UK"></vk-select> </vk-fieldset> <vk-fieldset label="Notifications"> <vk-switch checked>Email updates</vk-switch> <vk-checkbox>SMS alerts</vk-checkbox> </vk-fieldset>
 */
export class VkFieldset extends VkBase {
  static tag = 'vk-fieldset';
  static observedAttributes = ['label', 'error', 'description'];

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get error() { return this.getAttribute('error') || ''; }
  set error(v) { this.setAttribute('error', v); }

  get description() { return this.getAttribute('description') || ''; }
  set description(v) { this.setAttribute('description', v); }

  get _baseId() { return this.__baseId || (this.__baseId = `vk-fieldset-${++uid}`); }

  render() {
    const descId = `${this._baseId}-desc`;
    const errId = `${this._baseId}-err`;
    const descHtml = this.description
      ? `<div class="desc" id="${descId}" part="description">${escapeHtml(this.description)}</div>`
      : '';
    const errHtml = this.error
      ? `<div class="error" id="${errId}" part="error" role="alert">${escapeHtml(this.error)}</div>`
      : '';
    const describedBy = [
      this.description ? descId : '',
      this.error ? errId : '',
    ].filter(Boolean).join(' ');

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <fieldset${this.error ? ' aria-invalid="true"' : ''}${describedBy ? ` aria-describedby="${describedBy}"` : ''} part="fieldset">
        ${this.label ? `<legend part="legend">${escapeHtml(this.label)}</legend>` : ''}
        ${descHtml}
        <slot></slot>
        ${errHtml}
      </fieldset>
    `;
  }
}

VkFieldset.define();
