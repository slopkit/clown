import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: inline-flex; align-items: center; gap: 0.35em;
    padding: 0.25em 0.65em; border-radius: var(--vk-radius-full);
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium); line-height: 1.4;
    border: 1px solid var(--vk-color-border); background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text-secondary); vertical-align: middle;
  }
  :host([variant="primary"]) { background: var(--vk-color-primary-light); color: var(--vk-color-primary); border-color: transparent; }
  :host([variant="success"]) { background: var(--vk-color-success-light); color: var(--vk-color-success-text); border-color: transparent; }
  :host([variant="warning"]) { background: var(--vk-color-warning-light); color: var(--vk-color-warning-text); border-color: transparent; }
  :host([variant="danger"]) { background: var(--vk-color-danger-light); color: var(--vk-color-danger-text); border-color: transparent; }
  :host([clickable]) { cursor: pointer; }
  :host([clickable]:hover) { filter: brightness(0.97); }
  .remove {
    display: inline-flex; align-items: center; justify-content: center;
    width: 1.1em; height: 1.1em; margin-right: -0.2em; border: none; border-radius: 50%;
    background: transparent; color: inherit; opacity: 0.65; cursor: pointer; padding: 0; font-size: 1.1em; line-height: 1;
  }
  .remove:hover { opacity: 1; background: color-mix(in srgb, currentColor 12%, transparent); }
  :host(:not([removable])) .remove { display: none; }
`;

/**
 * @vk-component
 * Filter chip with optional remove and click events.
 * @category feedback
 * @attr variant string values=neutral|primary|success|warning|danger
 * @attr removable boolean
 * @attr clickable boolean
 * @attr value string
 * @slot default - Main content
 * @event vk-remove - { value: string }
 * @event vk-click - { value: string }
 * @example <vk-tag removable value="draft">Draft</vk-tag>
 */
export class VkTag extends VkBase {
  static tag = 'vk-tag';
  static observedAttributes = ['variant', 'removable', 'clickable', 'value'];

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    if (e.target.closest('.remove')) {
      e.stopPropagation();
      this.emit('vk-remove', { value: this.getAttribute('value') || this.textContent.trim() });
      this.remove();
      return;
    }
    if (this.hasAttribute('clickable')) {
      this.emit('vk-click', { value: this.getAttribute('value') || this.textContent.trim() });
    }
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <span part="label"><slot></slot></span>
      <button type="button" class="remove" part="remove" aria-label="Remove">&times;</button>
    `;
  }
}

VkTag.define();
