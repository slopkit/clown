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

  :host([block]) { display: block; min-width: 0; }
  .box { display: flex; align-items: flex-start; background: var(--vk-color-surface-sunken); border-radius: var(--vk-radius-md); }
  .box pre {
    flex: 1; min-width: 0; margin: 0; padding: 0.5rem 0.75rem; color: var(--vk-color-text);
    font-family: var(--vk-font-mono); font-size: var(--vk-font-size-sm); line-height: 1.5;
    white-space: pre-wrap; overflow-wrap: anywhere; user-select: all;
  }
  .box button { flex: none; width: 2rem; height: 2rem; margin: 0.125rem; padding: 0; border-color: transparent; background: none; }
  .box button:hover { background: var(--vk-color-surface-hover); }
  @media (pointer: coarse) { .box button { width: 2.5rem; height: 2.5rem; } }
  .said { margin: 0; padding-top: 0.25rem; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); color: var(--vk-color-text-secondary); }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

/**
 * @vk-component
 * Copy-to-clipboard button with icon; switches to a checkmark when copied. With `block` it also shows the text, for a command, an address or a token, and selects it where the browser does not let the page copy.
 * @category forms
 * @attr text string
 * @attr target string - CSS selector
 * @attr label string
 * @attr icon-only boolean - Icon button without visible label
 * @attr block boolean - The text in a box, with the button in its corner
 * @slot default - Main content
 * @event vk-copy - { text: string }
 * @event vk-copy-error - { text: string } the browser refused, as it does without a secure connection
 * @example <vk-copy text="npm run dev" label="Copy command"></vk-copy> <vk-copy block text="npm run dev" label="Copy the command"></vk-copy>
 */
export class VkCopy extends VkBase {
  static tag = 'vk-copy';
  static observedAttributes = ['text', 'target', 'label', 'icon-only', 'block'];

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

  get text() { return this.getAttribute('text') || ''; }
  set text(v) { this.setAttribute('text', v ?? ''); }

  get block() { return this.hasAttribute('block'); }
  set block(v) { this.toggleAttribute('block', Boolean(v)); }

  _defaultLabel() {
    return this.block || this.hasAttribute('icon-only') ? 'Copy to clipboard' : 'Copy';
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

  _text() {
    const target = this.getAttribute('target') && document.querySelector(this.getAttribute('target'));
    return target?.textContent || target?.value || this.text || this.textContent.trim();
  }

  /** Under the box of `block`, to be heard and, when the reader has to do something, seen. */
  _say(words, seen = false) {
    const said = this.$('.said');
    if (!said) return;
    said.textContent = words;
    said.classList.toggle('sr-only', !seen);
  }

  /** The browser refused, so the reader copies: the text is selected for it. */
  _select() {
    const pre = this.$('pre');
    if (!pre) return;
    const all = document.createRange();
    all.selectNodeContents(pre);
    const selection = getSelection();
    selection?.removeAllRanges();
    selection?.addRange(all);
    this._say('Your browser does not let this page copy. The text is selected: press Ctrl+C, or Cmd+C on a Mac.', true);
  }

  async handleEvent(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const text = this._text();
    try {
      await navigator.clipboard.writeText(text);
      this._setCopiedState(btn, true);
      this._say(COPIED_LABEL);
      this.emit('vk-copy', { text });
      clearTimeout(this._copyTimer);
      this._copyTimer = setTimeout(() => {
        this._setCopiedState(btn, false);
        this._say('');
      }, 1500);
    } catch {
      this._select();
      this.emit('vk-copy-error', { text });
    }
  }

  render() {
    const label = this.getAttribute('label') || this._defaultLabel();
    const icon = '<vk-icon name="copy" size="16" aria-hidden="true"></vk-icon>';
    if (this.block) {
      this._shadow.innerHTML = `
        <style>${styles}</style>
        <div class="box" part="box"><pre part="text">${escapeHtml(this._text())}</pre><button type="button" part="button" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${icon}</button></div>
        <p class="said sr-only" role="status"></p>
      `;
      return;
    }
    const showLabel = !this.hasAttribute('icon-only');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button type="button" part="button" aria-label="${escapeHtml(label)}">
        ${icon}
        ${showLabel ? `<span class="label" part="label"><span class="label-default">${escapeHtml(label)}</span><span class="label-copied" aria-hidden="true">${COPIED_LABEL}</span></span>` : ''}
      </button>
    `;
  }
}

VkCopy.define();
