import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    line-height: 1.6;
    color: var(--vk-color-text);
  }

  .list {
    margin: 0;
    padding-left: var(--vk-spacing-lg);
    list-style: disc;
  }

  :host([variant="ordered"]) .list { list-style: decimal; }
  :host([variant="plain"]) .list  { list-style: none; padding-left: 0; }

  :host([marker="disc"]) .list    { list-style: disc; }
  :host([marker="circle"]) .list  { list-style: circle; }
  :host([marker="square"]) .list  { list-style: square; }
  :host([marker="none"]) .list    { list-style: none; padding-left: 0; }

  :host([spacing="sm"]) ::slotted(li:not(:first-child)) { margin-top: var(--vk-spacing-xs); }
  :host([spacing="md"]) ::slotted(li:not(:first-child)) { margin-top: var(--vk-spacing-sm); }
  :host([spacing="lg"]) ::slotted(li:not(:first-child)) { margin-top: var(--vk-spacing-md); }
`;

/**
 * @vk-component
 * Styled ordered or unordered list wrapper.
 * @category data-display
 * @attr variant string values=unordered|ordered
 * @attr spacing string values=sm|md|lg
 * @attr marker string
 * @slot default - Main content
 * @example <vk-list variant="unordered"> <li>First</li> <li>Second</li> </vk-list>
 */
export class VkList extends VkBase {
  static tag = 'vk-list';
  static observedAttributes = ['variant', 'marker', 'spacing'];

  get variant() { return this.getAttribute('variant') || 'unordered'; }
  set variant(v) { this.setAttribute('variant', v); }

  get marker() { return this.getAttribute('marker') || ''; }
  set marker(v) { this.setAttribute('marker', v); }

  get spacing() { return this.getAttribute('spacing') || 'sm'; }
  set spacing(v) { this.setAttribute('spacing', v); }

  render() {
    const tag = this.variant === 'ordered' ? 'ol' : 'ul';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <${tag} class="list" part="list" role="list"><slot></slot></${tag}>
    `;
  }
}

VkList.define();
