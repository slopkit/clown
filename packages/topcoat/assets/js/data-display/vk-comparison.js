import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; overflow-x: auto; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md);
  }
  table { width: 100%; border-collapse: collapse; min-width: 20rem; }
  th, td { padding: var(--vk-spacing-sm) var(--vk-spacing-md); border-bottom: 1px solid var(--vk-color-border); text-align: left; }
  th { background: var(--vk-color-surface-sunken); font-weight: var(--vk-font-weight-semibold); font-size: var(--vk-font-size-xs); text-transform: uppercase; letter-spacing: var(--vk-tracking-wide); color: var(--vk-color-text-muted); }
  tr:last-child td { border-bottom: none; }
  td:first-child { font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text); background: var(--vk-color-surface-alt); }
  .yes { color: var(--vk-color-success); font-weight: var(--vk-font-weight-bold); }
  .no { color: var(--vk-color-danger); opacity: 0.7; }
`;

function cellHtml(val) {
  if (val === true || val === 'yes' || val === '✓') return '<span class="yes">✓</span>';
  if (val === false || val === 'no' || val === '✗') return '<span class="no">✗</span>';
  return escapeHtml(String(val ?? '—'));
}

/**
 * @vk-component
 * Feature matrix with check/cross cells.
 * @category data-display
 * @attr columns string
 * @attr rows string
 * @slot default - Main content
 * @example <vk-comparison columns='["A","B"]' rows='[{"label":"Feature","values":[true,false]}]'></vk-comparison>
 */
export class VkComparison extends VkBase {
  static tag = 'vk-comparison';
  static observedAttributes = ['columns', 'rows'];

  render() {
    let columns = []; let rows = [];
    try { columns = JSON.parse(this.getAttribute('columns') || '[]'); } catch { /* */ }
    try { rows = JSON.parse(this.getAttribute('rows') || '[]'); } catch { /* */ }
    const head = `<tr><th></th>${columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr>`;
    const body = rows.map((row) => {
      const label = row.label ?? row.name ?? '';
      const cells = columns.map((_, i) => `<td>${cellHtml(row.values?.[i] ?? row[columns[i]] ?? row[i + 1])}</td>`).join('');
      return `<tr><td>${escapeHtml(label)}</td>${cells}</tr>`;
    }).join('');
    this._shadow.innerHTML = `<style>${styles}</style><table part="table"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }
}

VkComparison.define();
