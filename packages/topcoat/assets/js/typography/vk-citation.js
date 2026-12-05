import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { safeUrl } from '@slopkit/core/vk-url-safe.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
    padding: var(--vk-spacing-md); border-left: 3px solid var(--vk-color-primary);
    background: var(--vk-color-surface-sunken); border-radius: 0 var(--vk-radius-md) var(--vk-radius-md) 0;
    color: var(--vk-color-text-secondary); line-height: 1.5;
  }
  :host([compact]) { display: inline; padding: 0.1em 0.35em; border-left: none; background: var(--vk-color-surface-sunken); border-radius: var(--vk-radius-sm); font-size: var(--vk-font-size-xs); }
  .title { font-weight: var(--vk-font-weight-semibold); color: var(--vk-color-text); margin-bottom: 0.15em; }
  .meta { font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted); margin-top: var(--vk-spacing-xs); }
  a { color: var(--vk-color-primary); text-decoration: none; }
  a:hover { text-decoration: underline; }
`;

/**
 * @vk-component
 * Research source block with author, title, and URL.
 * @category typography
 * @attr title string
 * @attr author string
 * @attr url string
 * @attr date string
 * @attr compact boolean
 * @slot default - Main content
 * @example <vk-citation title="Paper Title" author="Ada Lovelace" url="https://example.com" date="2026"></vk-citation>
 */
export class VkCitation extends VkBase {
  static tag = 'vk-citation';
  static observedAttributes = ['title', 'author', 'url', 'date', 'compact'];

  render() {
    const title = this.getAttribute('title') || '';
    const author = this.getAttribute('author') || '';
    const url = safeUrl(this.getAttribute('url'));
    const date = this.getAttribute('date') || '';
    const link = url
      ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(title || url)}</a>`
      : escapeHtml(title);
    const meta = [author, date].filter(Boolean).map(escapeHtml).join(' · ');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="title" part="title">${link}</div>
      ${meta ? `<div class="meta" part="meta">${meta}</div>` : ''}
      <slot></slot>
    `;
  }
}

VkCitation.define();
