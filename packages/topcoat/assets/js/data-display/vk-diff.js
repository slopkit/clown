import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-mono); font-size: var(--vk-font-size-xs);
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md); overflow: auto;
    max-height: 24rem;
  }
  :host([mode="split"]) .panes { display: grid; grid-template-columns: 1fr 1fr; }
  :host([mode="split"]) .pane:first-child { border-right: 1px solid var(--vk-color-border); }
  .header {
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm); background: var(--vk-color-surface-sunken);
    border-bottom: 1px solid var(--vk-color-border); font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted);
  }
  .line { display: flex; gap: var(--vk-spacing-sm); padding: 0.1rem var(--vk-spacing-sm); white-space: pre-wrap; word-break: break-word; }
  .num { width: 2.5rem; flex-shrink: 0; text-align: right; color: var(--vk-color-text-muted); user-select: none; }
  .add { background: color-mix(in srgb, var(--vk-color-success) 15%, transparent); }
  .del { background: color-mix(in srgb, var(--vk-color-danger) 12%, transparent); text-decoration: line-through; opacity: 0.85; }
  .same { color: var(--vk-color-text-secondary); }
`;

function diffLines(before, after) {
  const a = before.split('\n');
  const b = after.split('\n');
  const rows = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    const x = a[i]; const y = b[i];
    if (x === y) rows.push({ type: 'same', text: x ?? '' });
    else if (x !== undefined && y !== undefined) { rows.push({ type: 'del', text: x }); rows.push({ type: 'add', text: y }); }
    else if (x !== undefined) rows.push({ type: 'del', text: x });
    else rows.push({ type: 'add', text: y });
  }
  return rows;
}

/**
 * @vk-component
 * Unified or split text/code diff viewer.
 * @category typography
 * @attr before string
 * @attr after string
 * @attr mode string values=unified|split
 * @slot default - Main content
 * @example <vk-diff before="line one" after="line two"></vk-diff>
 */
export class VkDiff extends VkBase {
  static tag = 'vk-diff';
  static observedAttributes = ['before', 'after', 'mode'];

  render() {
    const before = this.getAttribute('before') || '';
    const after = this.getAttribute('after') || '';
    const mode = this.getAttribute('mode') || 'unified';
    const rows = diffLines(before, after);

    if (mode === 'split') {
      const left = before.split('\n').map((t, i) =>
        `<div class="line same"><span class="num">${i + 1}</span><span>${escapeHtml(t)}</span></div>`).join('');
      const right = after.split('\n').map((t, i) =>
        `<div class="line same"><span class="num">${i + 1}</span><span>${escapeHtml(t)}</span></div>`).join('');
      this._shadow.innerHTML = `
        <style>${styles}</style>
        <div class="panes">
          <div class="pane"><div class="header">Before</div>${left}</div>
          <div class="pane"><div class="header">After</div>${right}</div>
        </div>`;
      return;
    }

    const body = rows.map((r, i) =>
      `<div class="line ${r.type}"><span class="num">${i + 1}</span><span>${escapeHtml(r.text)}</span></div>`
    ).join('');
    this._shadow.innerHTML = `<style>${styles}</style><div class="header">Unified diff</div>${body}`;
  }
}

VkDiff.define();
