import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; padding: var(--vk-spacing-xl) 0 var(--vk-spacing-lg);
    font-family: var(--vk-font-family);
  }
  .breadcrumb { margin-bottom: var(--vk-spacing-sm); font-size: var(--vk-font-size-sm); color: var(--vk-color-text-muted); }
  .breadcrumb:empty { display: none; }
  .row {
    display: flex; align-items: flex-start; justify-content: space-between; gap: var(--vk-spacing-lg); flex-wrap: wrap;
  }
  .main { min-width: 0; flex: 1; }
  .title {
    font-family: var(--vk-font-display); font-size: var(--vk-font-size-2xl);
    font-weight: var(--vk-font-weight-heading); letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text); margin: 0 0 var(--vk-spacing-xs); line-height: var(--vk-line-height-tight);
  }
  .desc { font-size: var(--vk-font-size-base); color: var(--vk-color-text-secondary); margin: 0; max-width: 42rem; line-height: var(--vk-line-height); }
  .actions { display: flex; align-items: center; gap: var(--vk-spacing-sm); flex-shrink: 0; flex-wrap: wrap; }
  .actions:empty { display: none; }
`;

/**
 * @vk-component
 * Tool page shell with title, description, breadcrumb, and actions.
 * @category layout
 * @attr title string
 * @attr description string
 * @slot breadcrumb
 * @slot actions
 * @example <vk-page-header title="Research Dashboard" description="Compare findings."><vk-button slot="actions" size="sm">Export</vk-button></vk-page-header>
 */
export class VkPageHeader extends VkBase {
  static tag = 'vk-page-header';
  static observedAttributes = ['title', 'description'];

  render() {
    const title = this.getAttribute('title') || '';
    const desc = this.getAttribute('description') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="breadcrumb" part="breadcrumb"><slot name="breadcrumb"></slot></div>
      <div class="row">
        <div class="main">
          ${title ? `<h1 class="title" part="title">${escapeHtml(title)}</h1>` : '<slot name="title"></slot>'}
          ${desc ? `<p class="desc" part="description">${escapeHtml(desc)}</p>` : '<slot name="description"></slot>'}
        </div>
        <div class="actions" part="actions"><slot name="actions"></slot></div>
      </div>
    `;
  }
}

VkPageHeader.define();
