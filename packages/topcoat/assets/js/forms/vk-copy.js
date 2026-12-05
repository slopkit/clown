import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const COPIED_LABEL = 'Copied!';

const styles = `
  :host { display: inline-block; }
  button {
    display: inline-flex; align-items: center; justify-content: center; gap: 0.4em;
    padding: 0.35rem 0.65rem; border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md); background: var(--vk-color-surface);
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-secondary); cursor: pointer; line-height: 1;
    white-space: nowrap;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast), border-color var(--vk-transition-fast);
  }
  :host([icon-only]) button {
    padding: 0.4rem;
    aspect-ratio: 1;
  }
  :host([icon-only]) .label { display: none; }
  button:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  button.copied {
    background: var(--vk-color-success-light);
    color: var(--vk-color-success-text);
    border-color: var(--vk-color-success);
  }
  button:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  vk-icon { flex-shrink: 0; }
  .label {
    display: inline-grid;
    line-height: 1.2;
  }
  .label > span { grid-area: 1 / 1; }
  .label-copied { visibility: hidden; }
  button.copied .label-default { visibility: hidden; }
  button.copied .label-copied { visibility: visible; }
`;

/**
 * @vk-component
 * Copy-to-clipboard button with icon; switches to a checkmark when copied.
 * @category forms
 * @attr text string
 * @attr target string - CSS selector
 * @attr label string
 * @attr icon-only boolean - Icon button without visible label
 * @slot default - Main content
 * @event vk-copy - { text: string }
 * @example <vk-copy text="npm run dev" label="Copy command"></vk-copy>
 */
export class VkCopy extends VkBase {
  static tag = 'vk-copy';
  static observedAttributes = ['text', 'target', 'label', 'icon-only'];

  constructor() {
    super();
    this._copyTimer = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    clearTimeout(this._copyTimer);
  }

  _defaultLabel() {
    return this.hasAttribute('icon-only') ? 'Copy to clipboard' : 'Copy';
  }

  _setCopiedState(btn, copied) {
    const icon = btn.querySelector('vk-icon');
    if (copied) {
      btn.classList.add('copied');
      if (icon) icon.setAttribute('name', 'check');
      btn.setAttribute('aria-label', COPIED_LABEL);
    } else {
      btn.classList.remove('copied');
      if (icon) icon.setAttribute('name', 'copy');
      btn.setAttribute('aria-label', this.getAttribute('label') || this._defaultLabel());
    }
  }

  async handleEvent(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    let text = this.getAttribute('text') || '';
    const target = this.getAttribute('target');
    if (target) {
      const el = document.querySelector(target);
      text = el?.textContent || el?.value || text;
    }
    if (!text) text = this.textContent.trim();
    try {
      await navigator.clipboard.writeText(text);
      this._setCopiedState(btn, true);
      this.emit('vk-copy', { text });
      clearTimeout(this._copyTimer);
      this._copyTimer = setTimeout(() => this._setCopiedState(btn, false), 1500);
    } catch { /* ignore */ }
  }

  render() {
    const label = this.getAttribute('label') || this._defaultLabel();
    const showLabel = !this.hasAttribute('icon-only');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button type="button" part="button" aria-label="${escapeHtml(label)}">
        <vk-icon name="copy" size="16" aria-hidden="true"></vk-icon>
        ${showLabel ? `<span class="label" part="label"><span class="label-default">${escapeHtml(label)}</span><span class="label-copied" aria-hidden="true">${COPIED_LABEL}</span></span>` : ''}
      </button>
    `;
  }
}

VkCopy.define();
