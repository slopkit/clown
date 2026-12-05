/** Shared frame, inset cell, and metric typography styles for divider layouts. */

export const dividerFrameHostStyles = `
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: var(--vk-radius-md);
  border: 1px solid var(
    --vk-divider-frame-border,
    var(--vk-metric-grid-border, color-mix(in srgb, var(--vk-color-text) 6%, transparent))
  );
  background: var(
    --vk-divider-frame-bg,
    var(--vk-metric-grid-divider, color-mix(in srgb, var(--vk-color-text) 6%, transparent))
  );
`;

export const dividerFrameEmbeddedStyles = `
  :host-context(vk-divider-stack),
  :host-context(vk-metric-stack) {
    border: 0;
    border-radius: 0;
  }
`;

export const insetCellHostStyles = `
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: var(
    --vk-inset-cell-pad,
    var(--vk-metric-cell-pad, var(--vk-spacing-sm) var(--vk-spacing-md))
  );
  border: 0;
  background: var(
    --vk-inset-cell-bg,
    var(--vk-metric-grid-bg, color-mix(in srgb, var(--vk-color-text) 4%, transparent))
  );
  font-family: var(--vk-font-family);
`;

export const metricLabelStyles = `
  color: var(--vk-color-text-secondary);
  font-size: var(--vk-metric-label-size, var(--vk-font-size-xs));
  letter-spacing: 0.03em;
  text-transform: uppercase;
  line-height: 1.2;
`;

export const metricValueStyles = `
  font-family: var(--vk-font-display);
  font-size: var(--vk-metric-value-size, var(--vk-font-size-sm));
  font-weight: var(--vk-font-weight-bold);
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  color: var(--vk-color-text);
`;

export const metricCopyRowStyles = `
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--vk-spacing-sm);
  min-width: 0;
`;
