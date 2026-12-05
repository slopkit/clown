import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: inline;
    font-family: var(--vk-font-mono);
    font-size: 0.875em;
    background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text);
    padding: 0.15rem 0.4rem;
    border-radius: var(--vk-radius-sm);
    border: 1px solid var(--vk-color-border);
    white-space: nowrap;
    font-variant-ligatures: none;
  }

  :host([block]) {
    display: block;
    white-space: pre;
    overflow-x: auto;
    padding: var(--vk-spacing-md);
    margin: var(--vk-spacing-md) 0;
    line-height: 1.6;
    font-size: var(--vk-font-size-sm);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-xs);
    tab-size: 2;
  }

  :host([theme="dark"]) {
    background: #11131a;
    color: #e2e8f0;
    border-color: #20242e;
  }
`;

/**
 * @vk-component
 * Inline or block code snippet.
 * @category typography
 * @attr block boolean - Block display with padding
 * @attr theme string values=light|dark
 * @slot default - Main content
 * @example <vk-code>npm install</vk-code> <vk-code block theme="dark">const x = 1;</vk-code>
 */
export class VkCode extends VkBase {
  static tag = 'vk-code';
  static observedAttributes = ['block', 'theme'];

  get block() { return this.hasAttribute('block'); }
  set block(v) { this.toggleAttribute('block', v); }

  get theme() { return this.getAttribute('theme') || ''; }
  set theme(v) { this.setAttribute('theme', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <code part="code"><slot></slot></code>
    `;
  }
}

VkCode.define();
