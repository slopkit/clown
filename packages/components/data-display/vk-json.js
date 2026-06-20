import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-mono); font-size: var(--vk-font-size-xs);
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md);
    background: var(--vk-color-surface-sunken); overflow: auto; max-height: 24rem;
  }
  .toolbar {
    display: flex; justify-content: flex-end; padding: var(--vk-spacing-xs) var(--vk-spacing-sm);
    border-bottom: 1px solid var(--vk-color-border); background: var(--vk-color-surface);
  }
  .copy {
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-sm);
    background: transparent; padding: 0.15rem 0.5rem; font: inherit; font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs); cursor: pointer; color: var(--vk-color-text-secondary);
  }
  .copy:hover { background: var(--vk-color-surface-hover); }
  .tree { padding: var(--vk-spacing-sm); line-height: 1.5; }
  .error { padding: var(--vk-spacing-md); color: var(--vk-color-danger-text); font-family: var(--vk-font-family); }
  .node { margin-left: 1rem; }
  .line { display: flex; align-items: baseline; gap: 0.25rem; cursor: default; }
  .toggle {
    width: 1rem; flex-shrink: 0; border: none; background: none; cursor: pointer;
    color: var(--vk-color-text-muted); padding: 0; font: inherit; text-align: center;
  }
  .key { color: var(--vk-color-primary); }
  .str { color: var(--vk-color-success-text); }
  .num { color: var(--vk-color-warning-text); }
  .bool { color: var(--vk-color-info-text); }
  .null { color: var(--vk-color-text-muted); font-style: italic; }
  .bracket { color: var(--vk-color-text-muted); }
`;

function renderValue(value, key = null) {
  if (value === null || value === undefined) {
    const label = key != null ? `<span class="key">${escapeHtml(key)}</span>: ` : '';
    return `<div class="line">${label}<span class="null">null</span></div>`;
  }
  const t = typeof value;
  if (t === 'string') {
    const label = key != null ? `<span class="key">${escapeHtml(key)}</span>: ` : '';
    return `<div class="line">${label}<span class="str">"${escapeHtml(value)}"</span></div>`;
  }
  if (t === 'number' || t === 'boolean') {
    const label = key != null ? `<span class="key">${escapeHtml(key)}</span>: ` : '';
    const cls = t === 'number' ? 'num' : 'bool';
    return `<div class="line">${label}<span class="${cls}">${escapeHtml(String(value))}</span></div>`;
  }
  if (Array.isArray(value)) {
    const id = `n${Math.random().toString(36).slice(2, 9)}`;
    const label = key != null ? `<span class="key">${escapeHtml(key)}</span>: ` : '';
    const inner = value.length
      ? value.map((v, i) => renderValue(v, String(i))).join('')
      : '';
    return `<div class="branch" data-id="${id}">
      <div class="line">${label}<button type="button" class="toggle" aria-expanded="true">▾</button><span class="bracket">[${value.length}]</span></div>
      <div class="node">${inner}</div>
    </div>`;
  }
  if (t === 'object') {
    const keys = Object.keys(value);
    const id = `n${Math.random().toString(36).slice(2, 9)}`;
    const label = key != null ? `<span class="key">${escapeHtml(key)}</span>: ` : '';
    const inner = keys.length
      ? keys.map((k) => renderValue(value[k], k)).join('')
      : '';
    return `<div class="branch" data-id="${id}">
      <div class="line">${label}<button type="button" class="toggle" aria-expanded="true">▾</button><span class="bracket">{${keys.length}}</span></div>
      <div class="node">${inner}</div>
    </div>`;
  }
  return '';
}

/**
 * @vk-component
 * Collapsible JSON tree viewer with copy button.
 * @category data-display
 * @attr data string - JSON string
 * @slot default - Main content
 * @example <vk-json data='{"name":"Ada","roles":["eng","lead"]}'></vk-json>
 */
export class VkJson extends VkBase {
  static tag = 'vk-json';
  static observedAttributes = ['data'];

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    const toggle = e.target.closest('.toggle');
    if (toggle) {
      const branch = toggle.closest('.branch');
      const node = branch?.querySelector(':scope > .node');
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '▾' : '▸';
      if (node) node.hidden = !open;
      return;
    }
    if (e.target.closest('.copy')) {
      const raw = this.getAttribute('data') || '';
      navigator.clipboard?.writeText(raw).then(() => {
        const btn = this.$('.copy');
        if (btn) { btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = 'Copy'; }, 1500); }
      });
    }
  }

  render() {
    const raw = this.getAttribute('data') || '';
    let body = '';
    if (!raw.trim()) {
      body = '<div class="tree"><span class="null">empty</span></div>';
    } else {
      try {
        const parsed = JSON.parse(raw);
        body = `<div class="tree">${renderValue(parsed)}</div>`;
      } catch (err) {
        body = `<div class="error">Invalid JSON: ${escapeHtml(err.message)}</div>`;
      }
    }
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="toolbar"><button type="button" class="copy" part="copy">Copy</button></div>
      ${body}
    `;
  }
}

VkJson.define();
