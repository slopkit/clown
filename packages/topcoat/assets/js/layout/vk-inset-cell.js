import { VkBase } from '@slopkit/core/vk-base.js';
import { insetCellHostStyles } from '@slopkit/layout/vk-divider-layout.js';

const styles = `
  :host {
    display: block;
    ${insetCellHostStyles}
  }

  slot {
    display: block;
    min-width: 0;
  }
`;

/**
 * @vk-component
 * Padded inset surface for divider grid/stack children.
 * @category layout
 * @slot default - Cell content
 * @example <vk-inset-cell><vk-text>Download 42 Mb/s</vk-text></vk-inset-cell>
 */
export class VkInsetCell extends VkBase {
  static tag = 'vk-inset-cell';

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkInsetCell.define();
