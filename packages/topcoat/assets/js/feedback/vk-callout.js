import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-radius: var(--vk-radius-md); border: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); line-height: 1.55;
    box-shadow: inset 3px 0 0 0 var(--vk-accent, var(--vk-color-info));
    background: var(--vk-color-surface-alt); color: var(--vk-color-text);
  }
  :host([variant="note"]) { --vk-accent: var(--vk-color-info); background: var(--vk-color-info-light); border-color: color-mix(in srgb, var(--vk-color-info) 25%, transparent); }
  :host([variant="tip"]) { --vk-accent: var(--vk-color-success); background: var(--vk-color-success-light); border-color: color-mix(in srgb, var(--vk-color-success) 25%, transparent); }
  :host([variant="important"]) { --vk-accent: var(--vk-color-warning); background: var(--vk-color-warning-light); border-color: color-mix(in srgb, var(--vk-color-warning) 25%, transparent); }
  .title {
    font-weight: var(--vk-font-weight-semibold); font-size: var(--vk-font-size-sm);
    margin-bottom: var(--vk-spacing-xs); color: var(--vk-color-text);
  }
  .title:empty { display: none; }
  .body { color: var(--vk-color-text-secondary); }
`;

/**
 * @vk-component
 * Neutral aside box for tips and research notes.
 * @category feedback
 * @attr variant string values=note|tip|important
 * @attr title string
 * @slot default - Main content
 * @example <vk-callout variant="tip" title="Tip">Use vk-json to inspect API responses.</vk-callout>
 */
export class VkCallout extends VkBase {
  static tag = 'vk-callout';
  static observedAttributes = ['variant', 'title'];

  get variant() { return this.getAttribute('variant') || 'note'; }

  render() {
    const title = this.getAttribute('title') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${title ? `<div class="title" part="title">${escapeHtml(title)}</div>` : '<slot name="title"></slot>'}
      <div class="body" part="body"><slot></slot></div>
    `;
  }
}

VkCallout.define();
