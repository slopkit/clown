import { VkDividerStack } from '@slopkit/layout/vk-divider-stack.js';

/**
 * @vk-component
 * Metric stack alias for vk-divider-stack.
 * @category data-display
 * @slot default - vk-metric-grid, vk-metric-cell, vk-metric-capacity
 * @example <vk-metric-stack><vk-metric-grid columns="3">...</vk-metric-grid><vk-metric-cell layout="badge" value="16" label="cores"></vk-metric-cell></vk-metric-stack>
 */
export class VkMetricStack extends VkDividerStack {
  static tag = 'vk-metric-stack';
}

VkMetricStack.define();
