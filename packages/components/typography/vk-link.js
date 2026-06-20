import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const EXT_ICON = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

const styles = `
  :host { display: inline; font-family: var(--vk-font-family); font-size: inherit; }
  a {
    display: inline-flex; align-items: center; gap: 0.25em;
    color: var(--vk-color-primary); text-decoration: underline; text-underline-offset: 2px;
    transition: color var(--vk-transition-fast);
  }
  a:hover { color: var(--vk-color-primary-hover); }
  :host([variant="muted"]) a { color: var(--vk-color-text-secondary); }
  :host([variant="muted"]) a:hover { color: var(--vk-color-text); }
  .icon { display: inline-flex; opacity: 0.7; }
  :host(:not([external])) .icon { display: none; }
`;

/**
 * @vk-component
 * Styled link with optional external indicator.
 * @category typography
 * @attr href string
 * @attr external boolean
 * @attr variant string values=default|muted
 * @attr target string
 * @slot default - Main content
 * @example <vk-link href="https://example.com" external>Documentation</vk-link>
 */
export class VkLink extends VkBase {
  static tag = 'vk-link';
  static observedAttributes = ['href', 'external', 'variant', 'target'];

  render() {
    const href = this.getAttribute('href') || '#';
    const external = this.hasAttribute('external') || /^https?:\/\//.test(href);
    const target = this.getAttribute('target') || (external ? '_blank' : '');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <a part="link" href="${escapeHtml(href)}" ${target ? `target="${escapeHtml(target)}"` : ''}
        ${external ? 'rel="noopener noreferrer"' : ''}><slot></slot><span class="icon">${EXT_ICON}</span></a>
    `;
  }
}

VkLink.define();
