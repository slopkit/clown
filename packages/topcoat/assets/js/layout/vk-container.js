import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpXs = readBreakpoint('--vk-breakpoint-xs', '480px');
  return `
  :host {
    display: block;
    container-type: inline-size;
    width: 100%;
    margin-left: auto;
    margin-right: auto;
    padding-left: var(--vk-spacing-md);
    padding-right: var(--vk-spacing-md);
  }

  :host([size="sm"]) { max-width: var(--vk-container-max-sm); }
  :host([size="md"]) { max-width: var(--vk-container-max-md); }
  :host([size="lg"]) { max-width: var(--vk-container-max-lg); }
  :host([size="xl"]) { max-width: var(--vk-container-max-xl); }
  :host([fluid]) { max-width: 100%; }

  @container (max-width: ${bpXs}) {
    :host { padding-left: var(--vk-spacing-sm); padding-right: var(--vk-spacing-sm); }
  }
`;
}

/**
 * @vk-component
 * Centers content with a max-width and responsive padding.
 * @category layout
 * @attr size string values=sm|md|lg|xl default=lg
 * @attr fluid boolean - Remove max-width constraint
 * @slot default - Page content
 * @example <vk-container size="lg"> <p>Centered content</p> </vk-container>
 */
export class VkContainer extends VkBase {
  static tag = 'vk-container';
  static observedAttributes = ['size', 'fluid'];

  get size() { return this.getAttribute('size') || 'lg'; }
  set size(v) { this.setAttribute('size', v); }

  get fluid() { return this.hasAttribute('fluid'); }
  set fluid(v) { this.toggleAttribute('fluid', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <slot></slot>
    `;
  }
}

VkContainer.define();
