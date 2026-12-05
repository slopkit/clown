import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/data-display/vk-panel.js';
import '@slopkit/forms/vk-copy.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-xs);
    max-height: 24rem;
  }

  vk-panel {
    max-height: inherit;
    font-family: inherit;
    font-size: inherit;
  }

  .body {
    overflow: auto;
    max-height: inherit;
  }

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
 * @attr variant string values=light|dark default=light - Frame color scheme
 * @slot default - Main content
 * @example <vk-json data='{"name":"Ada","roles":["eng","lead"]}'></vk-json>
 */
export class VkJson extends VkBase {
  static tag = 'vk-json';
  static observedAttributes = ['data', 'variant'];

  get variant() { return this.getAttribute('variant') || 'light'; }
  set variant(v) { this.setAttribute('variant', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('vk-copy', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('vk-copy', this);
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
    if (e.type === 'vk-copy') {
      const btn = this._shadow.querySelector('vk-copy');
      if (btn) {
        const prev = btn.getAttribute('label') || 'Copy';
        btn.setAttribute('label', 'Copied!');
        setTimeout(() => btn.setAttribute('label', prev), 1500);
      }
    }
  }

  render() {
    const raw = this.getAttribute('data') || '';
    let inner = '';
    if (!raw.trim()) {
      inner = '<div class="tree"><span class="null">empty</span></div>';
    } else {
      try {
        const parsed = JSON.parse(raw);
        inner = `<div class="tree">${renderValue(parsed)}</div>`;
      } catch (err) {
        inner = `<div class="error">Invalid JSON: ${escapeHtml(err.message)}</div>`;
      }
    }

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <vk-panel variant="${escapeHtml(this.variant)}" label="JSON" padding="none">
        <vk-copy slot="actions" icon-only label="Copy" part="copy"></vk-copy>
        <div class="body">${inner}</div>
      </vk-panel>
    `;

    this._shadow.querySelector('vk-copy')?.setAttribute('text', raw);
  }
}

VkJson.define();
