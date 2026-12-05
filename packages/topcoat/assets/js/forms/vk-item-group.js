import { VkBase } from '@slopkit/core/vk-base.js';

const GROUP_ITEM = 'data-vk-group-item';
const GROUP_DIR = 'data-vk-group-dir';

const styles = `
  :host {
    display: inline-flex;
    align-items: stretch;
    border-radius: var(--vk-radius-md);
    overflow: hidden;
    isolation: isolate;
    vertical-align: middle;
  }

  :host([direction="vertical"]) {
    flex-direction: column;
  }

  ::slotted(*:not(:first-child)) {
    margin-left: -1px !important;
  }

  :host([direction="vertical"]) ::slotted(*:not(:first-child)) {
    margin-left: 0 !important;
    margin-top: -1px !important;
  }

  ::slotted(*:focus-within) {
    position: relative;
    z-index: 1;
  }

  /* Native controls slotted without custom-element styling */
  ::slotted(button),
  ::slotted(input),
  ::slotted(select) {
    border-radius: 0;
    box-shadow: none;
    margin: 0;
  }

  ::slotted(button:first-child),
  ::slotted(input:first-child),
  ::slotted(select:first-child) {
    border-top-left-radius: var(--vk-radius-md);
    border-bottom-left-radius: var(--vk-radius-md);
  }

  ::slotted(button:last-child),
  ::slotted(input:last-child),
  ::slotted(select:last-child) {
    border-top-right-radius: var(--vk-radius-md);
    border-bottom-right-radius: var(--vk-radius-md);
  }

  :host([direction="vertical"]) ::slotted(button:first-child),
  :host([direction="vertical"]) ::slotted(input:first-child),
  :host([direction="vertical"]) ::slotted(select:first-child) {
    border-radius: var(--vk-radius-md) var(--vk-radius-md) 0 0;
  }

  :host([direction="vertical"]) ::slotted(button:last-child),
  :host([direction="vertical"]) ::slotted(input:last-child),
  :host([direction="vertical"]) ::slotted(select:last-child) {
    border-radius: 0 0 var(--vk-radius-md) var(--vk-radius-md);
  }
`;

function groupPosition(index, total) {
  if (total <= 1) return 'only';
  if (index === 0) return 'first';
  if (index === total - 1) return 'last';
  return 'middle';
}

/**
 * @vk-component
 * Joins controls into a single segmented surface — adjacent borders, shared corners, no double shadows.
 * @category forms
 * @attr direction string values=horizontal|vertical default=horizontal
 * @slot default - Buttons, inputs, selects, badges, or other controls
 * @example <vk-item-group direction="horizontal"> <vk-button size="sm" variant="secondary">Left</vk-button> <vk-button size="sm" variant="secondary">Right</vk-button> </vk-item-group>
 */
export class VkItemGroup extends VkBase {
  static tag = 'vk-item-group';
  static observedAttributes = ['direction'];

  get direction() { return this.getAttribute('direction') || 'horizontal'; }
  set direction(v) { this.setAttribute('direction', v); }

  constructor() {
    super();
    this._shadow.addEventListener('slotchange', () => this._syncItems());
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'group');
    this.setAttribute('aria-orientation', this.direction === 'vertical' ? 'vertical' : 'horizontal');
    queueMicrotask(() => this._syncItems());
  }

  attributeChangedCallback(name, oldVal, newVal) {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'direction') {
      this.setAttribute('aria-orientation', this.direction === 'vertical' ? 'vertical' : 'horizontal');
      this._syncItems();
    }
  }

  _syncItems() {
    const slot = this._shadow.querySelector('slot');
    const items = slot?.assignedElements({ flatten: true }) ?? [];
    const dir = this.direction;

    for (const el of this.querySelectorAll(`[${GROUP_ITEM}]`)) {
      if (!items.includes(el)) {
        el.removeAttribute(GROUP_ITEM);
        el.removeAttribute(GROUP_DIR);
      }
    }

    items.forEach((el, index) => {
      el.setAttribute(GROUP_ITEM, groupPosition(index, items.length));
      el.setAttribute(GROUP_DIR, dir);
    });
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
    this._syncItems();
  }
}

VkItemGroup.define();
