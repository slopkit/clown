import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
  }

  ol {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    flex-wrap: wrap;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .item {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
  }

  a {
    color: var(--vk-color-text-secondary);
    text-decoration: none;
    padding: 2px 6px;
    margin: -2px -2px;
    border-radius: var(--vk-radius-sm);
    transition: color var(--vk-transition-fast), background var(--vk-transition-fast);
  }
  a:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  a:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }

  .separator {
    color: var(--vk-color-text-muted);
    user-select: none;
    display: inline-flex;
  }

  .current {
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-medium);
    padding: 2px 6px;
  }
`;

/**
 * @vk-component
 * Breadcrumb trail from pipe-delimited items.
 * @category navigation
 * @attr items string - Label|href pairs: Home|/, Page|/page
 * @slot default - Main content
 * @example <vk-breadcrumb items="Home|/, Docs|/docs, Button"></vk-breadcrumb>
 */
export class VkBreadcrumb extends VkBase {
  static tag = 'vk-breadcrumb';
  static observedAttributes = ['items'];

  render() {
    const items = this.getAttribute('items') || '';
    const list = items.split(',').map(i => i.trim()).filter(Boolean);

    let html = '<style>' + styles + '</style><nav aria-label="Breadcrumb" part="nav"><ol part="list">';
    list.forEach((item, i) => {
      const isLast = i === list.length - 1;
      const [label, href] = item.split('|').map(s => s.trim());
      html += '<li class="item" part="item">';
      if (i > 0) html += '<span class="separator" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg></span>';
      if (isLast) {
        html += `<span class="current" part="current" aria-current="page">${escapeHtml(label)}</span>`;
      } else {
        html += `<a part="link" href="${escapeHtml(href || '#')}">${escapeHtml(label)}</a>`;
      }
      html += '</li>';
    });
    html += '</ol></nav>';

    this._shadow.innerHTML = html;
  }
}

VkBreadcrumb.define();
