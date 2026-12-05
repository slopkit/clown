import { VkBase } from '@slopkit/core/vk-base.js';
import { dividerFrameEmbeddedStyles, dividerFrameHostStyles } from '@slopkit/layout/vk-divider-layout.js';

const styles = `
  :host {
    display: grid;
    container-type: inline-size;
    grid-template-columns: repeat(var(--vk-divider-grid-cols, 1), minmax(0, 1fr));
    gap: 1px;
    ${dividerFrameHostStyles}
  }

  slot {
    display: contents;
  }

  ${dividerFrameEmbeddedStyles}
`;

/**
 * @vk-component
 * CSS grid with 1px gap dividers and optional outer frame.
 * @category layout
 * @attr columns number - Column count (default 1)
 * @attr rows number - Row count (optional; auto when omitted)
 * @slot default - Inset cell children
 * @example <vk-divider-grid columns="2" rows="2"><vk-inset-cell>Used 8 GiB</vk-inset-cell></vk-divider-grid>
 */
export class VkDividerGrid extends VkBase {
  static tag = 'vk-divider-grid';
  static observedAttributes = ['columns', 'rows'];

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
    const columns = Math.max(1, Number(this.getAttribute('columns')) || 1);
    this.style.setProperty('--vk-divider-grid-cols', String(columns));
    this.style.setProperty('--vk-metric-grid-cols', String(columns));

    const rows = this.getAttribute('rows');
    if (rows != null && rows !== '') {
      const rowCount = Math.max(1, Number(rows) || 1);
      this.style.gridTemplateRows = `repeat(${rowCount}, minmax(0, auto))`;
    } else {
      this.style.gridTemplateRows = '';
    }
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkDividerGrid.define();
