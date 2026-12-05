import { VkBase } from '@slopkit/core/vk-base.js';
import { dividerFrameHostStyles } from '@slopkit/layout/vk-divider-layout.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    gap: 1px;
    ${dividerFrameHostStyles}
  }

  slot {
    display: contents;
  }
`;

/**
 * @vk-component
 * Vertical stack with 1px gap dividers and optional outer frame.
 * @category layout
 * @slot default - Divider grids, inset cells, or other framed blocks
 * @example <vk-divider-stack><vk-divider-grid columns="3">...</vk-divider-grid><vk-inset-cell>...</vk-inset-cell></vk-divider-stack>
 */
export class VkDividerStack extends VkBase {
  static tag = 'vk-divider-stack';

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkDividerStack.define();
