import { VkDividerGrid } from '@slopkit/layout/vk-divider-grid.js';

/**
 * @vk-component
 * Metric grid alias for vk-divider-grid.
 * @category data-display
 * @attr columns number - Column count (default 1)
 * @attr rows number - Row count (optional; auto when omitted)
 * @slot default - vk-metric-cell children
 * @example <vk-metric-grid columns="2" rows="2"><vk-metric-cell label="Used" value="8.2 GiB" icon="chart" variant="success"></vk-metric-cell></vk-metric-grid>
 */
export class VkMetricGrid extends VkDividerGrid {
  static tag = 'vk-metric-grid';
}

VkMetricGrid.define();
