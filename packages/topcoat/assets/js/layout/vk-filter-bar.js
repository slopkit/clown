import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex; align-items: center; gap: var(--vk-spacing-md); flex-wrap: wrap;
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: var(--vk-color-surface-sunken); border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md); font-family: var(--vk-font-family);
  }
  .search { flex: 1 1 12rem; min-width: 10rem; }
  .tags { display: flex; flex-wrap: wrap; gap: var(--vk-spacing-xs); align-items: center; }
  .tags:empty { display: none; }
  .actions { display: flex; gap: var(--vk-spacing-sm); margin-left: auto; flex-wrap: wrap; }
  .actions:empty { display: none; }
`;

/**
 * @vk-component
 * Search + tags + actions layout for explorers.
 * @category layout
 * @slot search
 * @slot tags
 * @slot actions
 * @example <vk-filter-bar><vk-search slot="search"></vk-search><vk-tag slot="tags" removable>Active</vk-tag></vk-filter-bar>
 */
export class VkFilterBar extends VkBase {
  static tag = 'vk-filter-bar';
  static observedAttributes = [];

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="search" part="search"><slot name="search"></slot></div>
      <div class="tags" part="tags"><slot name="tags"></slot></div>
      <div class="actions" part="actions"><slot name="actions"></slot></div>
    `;
  }
}

VkFilterBar.define();
