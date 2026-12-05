import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { safeUrl } from '@slopkit/core/vk-url-safe.js';

const EXT_ICON = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

const styles = `
  :host { display: inline; font-family: var(--vk-font-family); font-size: inherit; }
  [part="link"] {
    display: inline-flex; align-items: center; gap: 0.25em;
    color: var(--vk-color-primary); text-decoration: underline; text-underline-offset: 2px;
    transition: color var(--vk-transition-fast);
  }
  a[part="link"]:hover { color: var(--vk-color-primary-hover); }
  :host([variant="muted"]) [part="link"] { color: var(--vk-color-text-secondary); }
  :host([variant="muted"]) a[part="link"]:hover { color: var(--vk-color-text); }
  :host([data-vk-blocked]) [part="link"] { color: var(--vk-color-text-secondary); text-decoration: none; }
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
    // A rejected href renders the label without an anchor, so nothing navigates.
    const href = safeUrl(this.getAttribute('href'));
    const external = href !== '' && (this.hasAttribute('external') || /^https?:\/\//.test(href));
    const target = this.getAttribute('target') || (external ? '_blank' : '');
    this.toggleAttribute('data-vk-blocked', href === '');
    const attrs = href
      ? ` href="${escapeHtml(href)}"${target ? ` target="${escapeHtml(target)}"` : ''}${external ? ' rel="noopener noreferrer"' : ''}`
      : '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <${href ? 'a' : 'span'} part="link"${attrs}><slot></slot><span class="icon">${EXT_ICON}</span></${href ? 'a' : 'span'}>
    `;
  }
}

VkLink.define();
