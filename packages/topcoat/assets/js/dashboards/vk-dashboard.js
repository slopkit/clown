import { VkBase } from '@slopkit/core/vk-base.js';

const GAP_MAP = {
  none: '0',
  xs: 'var(--vk-spacing-xs)',
  sm: 'var(--vk-spacing-sm)',
  md: 'var(--vk-spacing-md)',
  lg: 'var(--vk-spacing-lg)',
};

const styles = `
  :host {
    display: grid;
    width: 100%;
    box-sizing: border-box;
    align-items: stretch;
    grid-template-columns: repeat(var(--vk-dashboard-columns, 12), minmax(0, 1fr));
    gap: var(--vk-dashboard-gap, var(--vk-spacing-sm));
  }

  slot {
    display: contents;
  }
`;

/**
 * @vk-component
 * CSS grid container for dashboard layouts.
 * @category dashboards
 * @attr columns number - Grid column count (default 12)
 * @attr gap string values=none|xs|sm|md|lg
 * @slot default - Dashboard tiles
 * @example <vk-dashboard columns="12" gap="sm"><vk-dashboard-tile span="4">...</vk-dashboard-tile></vk-dashboard>
 */
export class VkDashboard extends VkBase {
  static tag = 'vk-dashboard';
  static observedAttributes = ['columns', 'gap'];

  connectedCallback() {
    super.connectedCallback();
    this._applyLayout();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this._applyLayout();
    this.render();
  }

  _applyLayout() {
    const columns = this.getAttribute('columns') || '12';
    const gap = GAP_MAP[this.getAttribute('gap') || 'sm'] || GAP_MAP.sm;
    this.style.setProperty('--vk-dashboard-columns', columns);
    this.style.setProperty('--vk-dashboard-gap', gap);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkDashboard.define();
