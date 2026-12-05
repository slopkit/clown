import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    position: relative;
    margin: var(--vk-spacing-md) 0;
  }

  blockquote {
    margin: 0;
    padding: var(--vk-spacing-lg) var(--vk-spacing-xl);
    border-left: 3px solid var(--vk-color-primary);
    background: var(--vk-color-surface-alt);
    border-radius: 0 var(--vk-radius-lg) var(--vk-radius-lg) 0;
    font-family: var(--vk-font-display);
    font-size: var(--vk-font-size-lg);
    font-style: italic;
    color: var(--vk-color-text);
    line-height: var(--vk-line-height, 1.6);
    letter-spacing: var(--vk-tracking-snug);
  }

  cite {
    display: block;
    margin-top: var(--vk-spacing-md);
    font-family: var(--vk-font-family);
    font-style: normal;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-secondary);
    letter-spacing: var(--vk-tracking-normal, normal);
  }

  cite::before {
    content: '\u2014\u00a0';
  }
`;

/**
 * @vk-component
 * Quoted text with optional citation.
 * @category typography
 * @slot default - Quote body
 * @slot cite - Attribution
 * @example <vk-blockquote> Design is how it works. <span slot="cite">Steve Jobs</span> </vk-blockquote>
 */
export class VkBlockquote extends VkBase {
  static tag = 'vk-blockquote';
  static observedAttributes = [];

  render() {
    const hasCite = this.querySelector('[slot="cite"]') !== null;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <blockquote part="quote">
        <slot></slot>
        ${hasCite ? '<cite part="cite"><slot name="cite"></slot></cite>' : ''}
      </blockquote>
    `;
  }
}

VkBlockquote.define();
