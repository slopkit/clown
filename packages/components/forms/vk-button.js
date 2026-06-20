import { VkBase } from '../core/vk-base.js';
import { groupButtonStyles } from '../core/vk-group-item-styles.js';

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }
  :host([block]) { display: flex; }
  :host([block]) button { width: 100%; }

  button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    width: 100%;
    padding: var(--vk-pad-y, 0.5rem) var(--vk-pad-x, 0.95rem);
    border: 1px solid transparent;
    border-radius: var(--vk-radius-md);
    font-family: var(--vk-font-family);
    font-size: var(--vk-btn-font, var(--vk-font-size-sm));
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    line-height: 1.4;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      transform var(--vk-transition-fast),
      color var(--vk-transition-fast);
  }

  button:active { transform: translateY(0.5px) scale(0.99); }
  button:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  /* Primary */
  :host([variant="primary"]) button {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255,255,255,0.14);
  }
  :host([variant="primary"]) button:hover { background: var(--vk-color-primary-hover); box-shadow: var(--vk-shadow-sm), inset 0 1px 0 rgba(255,255,255,0.14); }
  :host([variant="primary"]) button:active { background: var(--vk-color-primary-active); }

  /* Secondary */
  :host button,
  :host([variant="secondary"]) button {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }
  :host([variant="secondary"]) button:hover { background: var(--vk-color-surface-hover); border-color: var(--vk-color-border-strong); }

  /* Subtle (tinted) */
  :host([variant="subtle"]) button {
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
    border-color: transparent;
    box-shadow: none;
  }
  :host([variant="subtle"]) button:hover { background: color-mix(in srgb, var(--vk-color-primary-light) 80%, var(--vk-color-primary) 8%); }

  /* Ghost */
  :host([variant="ghost"]) button {
    background: transparent;
    color: var(--vk-color-text);
    border-color: transparent;
    box-shadow: none;
  }
  :host([variant="ghost"]) button:hover { background: var(--vk-color-surface-hover); }

  /* Danger */
  :host([variant="danger"]) button {
    background: var(--vk-color-danger);
    color: #fff;
    border-color: transparent;
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255,255,255,0.14);
  }
  :host([variant="danger"]) button:hover { background: var(--vk-color-danger-hover); }
  :host([variant="danger"]) button:focus-visible {
    box-shadow: 0 0 0 var(--vk-ring-width) color-mix(in srgb, var(--vk-color-danger) 38%, transparent);
  }

  /* Sizes */
  :host([size="sm"]) { --vk-pad-y: 0.3rem; --vk-pad-x: 0.7rem; --vk-btn-font: var(--vk-font-size-xs); }
  :host([size="md"]) { --vk-pad-y: 0.5rem; --vk-pad-x: 0.95rem; }
  :host([size="lg"]) { --vk-pad-y: 0.7rem; --vk-pad-x: 1.35rem; --vk-btn-font: var(--vk-font-size-base); }

  :host([icon]) button { padding: var(--vk-pad-y, 0.5rem); aspect-ratio: 1; }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    pointer-events: none;
    box-shadow: none;
    transform: none;
  }

  ::slotted(vk-icon), ::slotted(svg) { flex-shrink: 0; }

  ${groupButtonStyles}
`;

const BUTTON_TYPES = ['button', 'submit', 'reset'];

/**
 * @vk-component
 * Primary action button with variants and sizes.
 * @category forms
 * @attr variant string values=primary|secondary|subtle|ghost|danger default=primary
 * @attr size string values=sm|md|lg default=md
 * @attr type string values=button|submit|reset default=button
 * @attr disabled boolean
 * @attr loading boolean - Shows spinner and disables
 * @attr block boolean - Full width
 * @attr icon boolean
 * @slot default - Main content
 * @example <vk-button variant="primary">Save</vk-button> <vk-button variant="danger" size="sm">Delete</vk-button>
 */
export class VkButton extends VkBase {
  static tag = 'vk-button';
  static observedAttributes = ['variant', 'size', 'disabled', 'loading', 'block', 'icon', 'type'];

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get loading() { return this.hasAttribute('loading'); }
  set loading(v) { this.toggleAttribute('loading', v); }

  get type() {
    const t = this.getAttribute('type');
    return BUTTON_TYPES.includes(t) ? t : 'button';
  }
  set type(v) { this.setAttribute('type', v); }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this);
  }

  handleEvent(e) {
    // The native <button> lives in the shadow root, so its implicit
    // submit/reset behavior cannot reach a form in the light DOM. Forward it.
    if (e.type !== 'click') return;
    if (this.disabled || this.loading) return;
    const type = this.type;
    if (type !== 'submit' && type !== 'reset') return;
    const form = this.closest('form') || this.closest('vk-form');
    if (!form) return;
    if (type === 'submit') {
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else if (typeof form.submit === 'function') form.submit();
    } else if (typeof form.reset === 'function') {
      form.reset();
    }
  }

  render() {
    const loadingHtml = this.loading
      ? '<vk-spinner size="sm" style="--vk-spinner-size: 1em; --vk-spinner-color: currentColor" aria-hidden="true"></vk-spinner>'
      : '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button type="${this.type}" ${(this.disabled || this.loading) ? 'disabled' : ''} ${this.loading ? 'aria-busy="true"' : ''} part="button">
        ${loadingHtml}
        <slot></slot>
      </button>
    `;
  }
}

VkButton.define();
