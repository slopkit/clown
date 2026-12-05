import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    align-self: stretch;
  }

  .tile {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    height: 100%;
  }

  ::slotted(vk-card) {
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
  }
`;

/**
 * @vk-component
 * Grid tile for vk-dashboard with column span control.
 * @category dashboards
 * @attr span number - Columns to span (default 1)
 * @slot default - Tile content (typically vk-card)
 * @example <vk-dashboard-tile span="4"><vk-card>...</vk-card></vk-dashboard-tile>
 */
export class VkDashboardTile extends VkBase {
  static tag = 'vk-dashboard-tile';
  static observedAttributes = ['span'];

  connectedCallback() {
    super.connectedCallback();
    this._applySpan();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._applySpan();
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  _applySpan() {
    const span = this.getAttribute('span') || '1';
    this.style.gridColumn = `span ${span}`;
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="tile" part="tile"><slot></slot></div>
    `;
  }
}

VkDashboardTile.define();
