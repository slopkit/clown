import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: inline-flex; border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md); overflow: hidden; background: var(--vk-color-surface-sunken);
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
  }
  button {
    border: none; background: transparent; padding: 0.4rem 0.85rem; cursor: pointer;
    color: var(--vk-color-text-secondary); font: inherit; transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
    border-right: 1px solid var(--vk-color-border);
  }
  button:last-child { border-right: none; }
  button[aria-pressed="true"] {
    background: var(--vk-color-surface); color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-xs); font-weight: var(--vk-font-weight-medium);
  }
  button:hover:not([aria-pressed="true"]) { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  button:focus-visible { outline: none; box-shadow: inset var(--vk-shadow-focus); z-index: 1; }
`;

/**
 * @vk-component
 * Single-select segmented control.
 * @category forms
 * @attr options string
 * @attr value string
 * @slot default - Main content
 * @event vk-change - { value: string }
 * @example <vk-segmented options="Day,Week,Month" value="Week"></vk-segmented>
 */
export class VkSegmented extends VkBase {
  static tag = 'vk-segmented';
  static observedAttributes = ['options', 'value'];

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const val = btn.dataset.value;
    if (!val || val === this.value) return;
    this.value = val;
    this._shadow.querySelectorAll('button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.value === val));
    });
    this.emit('vk-change', { value: val });
  }

  _parseOptions() {
    const raw = this.getAttribute('options') || '';
    if (!raw) return [];
    if (raw.startsWith('[')) {
      try { return JSON.parse(raw); } catch { return []; }
    }
    return raw.split(',').map((s) => ({ label: s.trim(), value: s.trim() }));
  }

  render() {
    const options = this._parseOptions();
    const val = this.value || options[0]?.value || '';
    const btns = options.map((o) => {
      const v = o.value ?? o.label;
      return `<button type="button" data-value="${escapeHtml(v)}" aria-pressed="${v === val}">${escapeHtml(o.label ?? v)}</button>`;
    }).join('');
    this._shadow.innerHTML = `<style>${styles}</style><div role="group">${btns}</div>`;
  }
}

VkSegmented.define();
