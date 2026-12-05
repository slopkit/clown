import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
  }
  dl {
    margin: 0; display: grid; gap: var(--vk-spacing-sm);
  }
  :host([layout="horizontal"]) dl { grid-template-columns: auto 1fr; column-gap: var(--vk-spacing-lg); row-gap: var(--vk-spacing-sm); }
  :host([layout="vertical"]) dl { grid-template-columns: 1fr; }
  dt {
    font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-xs); text-transform: uppercase; letter-spacing: var(--vk-tracking-wide);
  }
  :host([layout="horizontal"]) dt { padding-top: 0.1rem; }
  dd { margin: 0; color: var(--vk-color-text); font-size: var(--vk-font-size-base); }
  :host([bordered]) dl {
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md); overflow: hidden;
  }
  :host([bordered]) .row {
    display: grid; grid-template-columns: subgrid; grid-column: 1 / -1;
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
  }
  :host([bordered][layout="horizontal"]) .row { grid-template-columns: 8rem 1fr; }
  :host([bordered]) .row:last-child { border-bottom: none; }
  :host([bordered]) dt, :host([bordered]) dd { text-transform: none; letter-spacing: normal; font-size: inherit; }
`;

/**
 * @vk-component
 * Key–value metadata display from JSON or slotted pairs.
 * @category data-display
 * @attr items string - JSON array of { term, detail }
 * @attr layout string values=horizontal|vertical
 * @attr bordered boolean
 * @slot default - Main content
 * @example <vk-description-list items='[{"term":"Status","detail":"Active"}]'></vk-description-list>
 */
export class VkDescriptionList extends VkBase {
  static tag = 'vk-description-list';
  static observedAttributes = ['items', 'layout', 'bordered'];

  get layout() { return this.getAttribute('layout') || 'horizontal'; }

  _parseItems() {
    const raw = this.getAttribute('items');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  _renderItems(items) {
    const bordered = this.hasAttribute('bordered');
    return items.map(({ term, detail }) => {
      if (bordered) {
        return `<div class="row"><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail ?? '')}</dd></div>`;
      }
      return `<dt>${escapeHtml(term)}</dt><dd>${escapeHtml(detail ?? '')}</dd>`;
    }).join('');
  }

  render() {
    const items = this._parseItems();
    const body = items
      ? this._renderItems(items)
      : '<slot></slot>';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <dl part="list">${body}</dl>
    `;
  }
}

VkDescriptionList.define();
