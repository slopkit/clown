import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: var(--vk-spacing-2xl) var(--vk-spacing-lg);
    font-family: var(--vk-font-family); color: var(--vk-color-text-secondary);
  }
  .icon {
    display: flex; align-items: center; justify-content: center;
    width: 3rem; height: 3rem; margin-bottom: var(--vk-spacing-md);
    border-radius: var(--vk-radius-full); background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text-muted);
  }
  .icon:empty { display: none; }
  .title {
    font-family: var(--vk-font-display); font-size: var(--vk-font-size-lg);
    font-weight: var(--vk-font-weight-semibold); color: var(--vk-color-text);
    margin: 0 0 var(--vk-spacing-xs);
  }
  .desc { font-size: var(--vk-font-size-sm); max-width: 24rem; line-height: var(--vk-line-height); margin: 0; }
  .actions { display: flex; gap: var(--vk-spacing-sm); margin-top: var(--vk-spacing-lg); flex-wrap: wrap; justify-content: center; }
`;

/**
 * @vk-component
 * Placeholder when lists or tables have no data.
 * @category data-display
 * @attr title string
 * @attr description string
 * @slot icon
 * @slot actions - CTA buttons
 * @example <vk-empty title="No results" description="Try adjusting your filters."></vk-empty>
 */
export class VkEmpty extends VkBase {
  static tag = 'vk-empty';
  static observedAttributes = ['title', 'description'];

  render() {
    const title = this.getAttribute('title') || 'No data';
    const desc = this.getAttribute('description') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="icon" part="icon"><slot name="icon"></slot></div>
      <h3 class="title" part="title">${escapeHtml(title)}</h3>
      ${desc ? `<p class="desc" part="description">${escapeHtml(desc)}</p>` : '<slot name="description"></slot>'}
      <div class="actions" part="actions"><slot name="actions"></slot></div>
    `;
  }
}

VkEmpty.define();
