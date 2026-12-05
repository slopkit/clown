import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: var(--vk-spacing-md); font-family: var(--vk-font-family);
  }
  .stat {
    padding: var(--vk-spacing-lg); border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg); background: var(--vk-color-surface); box-shadow: var(--vk-shadow-xs);
  }
  .title { font-size: var(--vk-font-size-sm); color: var(--vk-color-text-secondary); margin-bottom: var(--vk-spacing-xs); }
  .value { font-family: var(--vk-font-display); font-size: var(--vk-font-size-2xl); font-weight: var(--vk-font-weight-bold); color: var(--vk-color-text); }
  .desc { font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted); margin-top: var(--vk-spacing-xs); }
  .trend { font-size: var(--vk-font-size-xs); font-weight: var(--vk-font-weight-medium); margin-left: var(--vk-spacing-xs); }
  .trend.up { color: var(--vk-color-success-text); }
  .trend.down { color: var(--vk-color-danger-text); }
`;

/**
 * @vk-component
 * Row of KPI stats from JSON.
 * @category data-display
 * @attr stats string
 * @attr columns number
 * @slot default - Main content
 * @example <vk-metric-row stats='[{"title":"Users","value":"2.4k","trend":"+4%"}]'></vk-metric-row>
 */
export class VkMetricRow extends VkBase {
  static tag = 'vk-metric-row';
  static observedAttributes = ['stats', 'columns'];

  render() {
    let stats = [];
    try { stats = JSON.parse(this.getAttribute('stats') || '[]'); } catch { /* */ }
    const cols = this.getAttribute('columns');
    if (cols) this.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    const body = stats.map((s) => {
      const trend = s.trend || '';
      const trendCls = trend.startsWith('+') ? 'up' : trend.startsWith('-') ? 'down' : '';
      return `<div class="stat" part="stat">
        <div class="title">${escapeHtml(s.title ?? s.label ?? '')}</div>
        <div class="value">${escapeHtml(String(s.value ?? ''))}${trend ? `<span class="trend ${trendCls}">${escapeHtml(trend)}</span>` : ''}</div>
        ${s.description ? `<div class="desc">${escapeHtml(s.description)}</div>` : ''}
      </div>`;
    }).join('');
    this._shadow.innerHTML = `<style>${styles}</style>${body || '<slot></slot>'}`;
  }
}

VkMetricRow.define();
