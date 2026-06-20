import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    padding: var(--vk-spacing-md) 0;
  }

  .timeline {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  :host([orientation="horizontal"]) .timeline {
    display: flex;
    overflow-x: auto;
    gap: 0;
  }

  .item {
    position: relative;
    padding-left: var(--vk-spacing-xl);
    padding-bottom: var(--vk-spacing-xl);
  }
  .item:last-child { padding-bottom: 0; }

  :host([orientation="horizontal"]) .item {
    padding-left: 0;
    padding-right: var(--vk-spacing-xl);
    padding-bottom: 0;
    flex: 1;
    min-width: 180px;
  }

  .connector {
    position: absolute;
    left: 8px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--vk-color-border);
  }
  .item:last-child .connector { display: none; }

  :host([orientation="horizontal"]) .connector {
    left: 0;
    right: 0;
    top: 8px;
    bottom: auto;
    width: auto;
    height: 2px;
  }
  :host([orientation="horizontal"]) .item:last-child .connector { display: none; }

  .dot {
    position: absolute;
    left: 0;
    top: 4px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--vk-color-surface);
    border: 2px solid var(--vk-color-primary);
    box-shadow: 0 0 0 4px var(--vk-color-primary-light);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1;
  }

  :host([orientation="horizontal"]) .dot {
    left: 0;
    top: 0;
  }

  :host([variant="outline"]) .dot { background: var(--vk-color-surface); }
  :host([variant="filled"]) .dot { background: var(--vk-color-primary); }
  :host([variant="filled"]) .dot ::slotted(*) { color: var(--vk-color-on-primary); }

  .time {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    margin-bottom: var(--vk-spacing-xs);
  }

  .title {
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    margin-bottom: var(--vk-spacing-xs);
  }

  .desc {
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
  }

  :host([orientation="horizontal"]) .time,
  :host([orientation="horizontal"]) .title,
  :host([orientation="horizontal"]) .desc {
    padding-left: 0;
    margin-top: var(--vk-spacing-lg);
  }

  :host([size="sm"]) .dot { width: 12px; height: 12px; top: 6px; left: 3px; }
  :host([size="sm"]) .item { padding-left: var(--vk-spacing-lg); padding-bottom: var(--vk-spacing-md); }
  :host([size="sm"]) .connector { left: 5px; }
`;

/**
 * @vk-component
 * Vertical or horizontal timeline from JSON items.
 * @category data-display
 * @attr items string - JSON array of { time, title, desc }
 * @attr orientation string values=vertical|horizontal
 * @attr variant string
 * @attr size string
 * @slot default - Main content
 * @example <vk-timeline items='[{"time":"10:00","title":"Start","desc":"Kickoff"}]'></vk-timeline>
 */
export class VkTimeline extends VkBase {
  static tag = 'vk-timeline';
  static observedAttributes = ['items', 'orientation', 'variant', 'size'];

  get orientation() { return this.getAttribute('orientation') || 'vertical'; }
  set orientation(v) { this.setAttribute('orientation', v); }

  get variant() { return this.getAttribute('variant') || 'outline'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  _parseItemsAttr() {
    const raw = this.getAttribute('items');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  _itemsFromChildren() {
    return Array.from(this.children).map((child) => ({
      time: child.getAttribute('time') || '',
      title: child.getAttribute('title') || '',
      desc: child.getAttribute('desc') || '',
      el: child,
    }));
  }

  _getItems() {
    const fromAttr = this._parseItemsAttr();
    if (fromAttr) {
      return fromAttr.map((item) => ({
        time: item.time ?? '',
        title: item.title ?? '',
        desc: item.desc ?? '',
        el: null,
      }));
    }
    return this._itemsFromChildren();
  }

  render() {
    const items = this._getItems();
    const useSlots = !this._parseItemsAttr() && items.some((item) => item.el);
    let html = `<style>${styles}</style><ol class="timeline" part="list" role="list">`;

    items.forEach((item, i) => {
      const { time, title, desc } = item;
      const itemSlot = useSlots
        ? `<slot name="item-${i}"></slot>`
        : '';
      const dotSlot = useSlots
        ? `<slot name="dot-${i}"></slot>`
        : '';

      html += `
        <li class="item" part="item">
          <div class="dot" aria-hidden="true">${dotSlot}</div>
          <div class="connector" aria-hidden="true"></div>
          ${time ? `<div class="time">${escapeHtml(time)}</div>` : ''}
          ${title ? `<div class="title">${escapeHtml(title)}</div>` : ''}
          ${desc ? `<div class="desc">${escapeHtml(desc)}</div>` : ''}
          ${itemSlot}
        </li>
      `;
    });

    html += '</ol>';
    this._shadow.innerHTML = html;

    if (useSlots) {
      items.forEach((item, i) => {
        item.el?.setAttribute('slot', `item-${i}`);
      });
    }
  }
}

VkTimeline.define();
