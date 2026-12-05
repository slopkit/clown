import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host { display: inline; font-family: var(--vk-font-family); font-size: inherit; line-height: inherit; color: inherit; }
  mark {
    background: color-mix(in srgb, var(--vk-color-warning) 35%, transparent);
    color: inherit; padding: 0 0.1em; border-radius: 2px;
  }
`;

function highlightText(text, query) {
  if (!query) return escapeHtml(text);
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return escapeHtml(text).replace(re, '<mark part="mark">$1</mark>');
}

/**
 * @vk-component
 * Highlight search terms inside text.
 * @category typography
 * @attr text string
 * @attr query string
 * @slot default - Main content
 * @example <vk-highlight text="Hello world" query="world"></vk-highlight>
 */
export class VkHighlight extends VkBase {
  static tag = 'vk-highlight';
  static observedAttributes = ['query', 'text'];

  render() {
    const query = this.getAttribute('query') || '';
    const text = this.getAttribute('text') ?? this.textContent;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <span part="content">${highlightText(text, query)}</span>
    `;
  }
}

VkHighlight.define();
