import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    gap: var(--vk-gap, var(--vk-spacing-md));
    box-sizing: border-box;
    width: 100%;
  }

  :host([direction="row"]) { flex-direction: row; }
  :host([direction="row-reverse"]) { flex-direction: row-reverse; }
  :host([direction="column-reverse"]) { flex-direction: column-reverse; }

  :host([align="start"]) { align-items: flex-start; }
  :host([align="center"]) { align-items: center; }
  :host([align="end"]) { align-items: flex-end; }
  :host([align="stretch"]) { align-items: stretch; }

  :host([justify="start"]) { justify-content: flex-start; }
  :host([justify="center"]) { justify-content: center; }
  :host([justify="end"]) { justify-content: flex-end; }
  :host([justify="between"]) { justify-content: space-between; }
  :host([justify="around"]) { justify-content: space-around; }

  :host([gap="xs"]) { --vk-gap: var(--vk-spacing-xs); }
  :host([gap="sm"]) { --vk-gap: var(--vk-spacing-sm); }
  :host([gap="md"]) { --vk-gap: var(--vk-spacing-md); }
  :host([gap="lg"]) { --vk-gap: var(--vk-spacing-lg); }
  :host([gap="xl"]) { --vk-gap: var(--vk-spacing-xl); }
  :host([gap="2xl"]) { --vk-gap: var(--vk-spacing-2xl); }
  :host([gap="none"]) { --vk-gap: 0; }

  :host([wrap]) { flex-wrap: wrap; }

  ::slotted(*) {
    min-width: 0;
  }
`;

/**
 * @vk-component
 * Flex stack for vertical or horizontal layouts.
 * @category layout
 * @attr direction string values=column|row|column-reverse|row-reverse default=column
 * @attr gap string values=xs|sm|md|lg|xl|2xl|none default=md
 * @attr align string values=start|center|end|stretch
 * @attr justify string values=start|center|end|between|around
 * @attr wrap boolean - Allow wrapping
 * @slot default - Main content
 * @example <vk-stack gap="sm"> <vk-button>First</vk-button> <vk-button variant="secondary">Second</vk-button> </vk-stack> <vk-stack direction="row" gap="sm" align="center"> <vk-button size="sm">Copy</vk-button> <vk-button size="sm" variant="secondary">Paste</vk-button> </vk-stack>
 */
export class VkStack extends VkBase {
  static tag = 'vk-stack';
  static observedAttributes = ['direction', 'align', 'justify', 'gap', 'wrap'];

  get direction() { return this.getAttribute('direction') || 'column'; }
  set direction(v) { this.setAttribute('direction', v); }

  get align() { return this.getAttribute('align') || 'stretch'; }
  set align(v) { this.setAttribute('align', v); }

  get justify() { return this.getAttribute('justify') || 'start'; }
  set justify(v) { this.setAttribute('justify', v); }

  get gap() { return this.getAttribute('gap') || 'md'; }
  set gap(v) { this.setAttribute('gap', v); }

  get wrap() { return this.hasAttribute('wrap'); }
  set wrap(v) { this.toggleAttribute('wrap', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkStack.define();
