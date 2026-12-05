import { VkBase } from '@slopkit/core/vk-base.js';
import { groupButtonStyles } from '@slopkit/core/vk-group-item-styles.js';

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
  }

  button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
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

  :host([variant="ghost"]) button,
  :host(:not([variant])) button {
    background: transparent;
    color: var(--vk-color-text);
    border-color: transparent;
    box-shadow: none;
  }
  :host([variant="ghost"]) button:hover,
  :host(:not([variant])) button:hover {
    background: var(--vk-color-surface-hover);
  }

  :host([variant="secondary"]) button {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }
  :host([variant="secondary"]) button:hover {
    background: var(--vk-color-surface-hover);
  }

  :host([variant="subtle"]) button {
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
    border-color: transparent;
    box-shadow: none;
  }
  :host([variant="subtle"]) button:hover {
    background: color-mix(in srgb, var(--vk-color-primary-light) 80%, var(--vk-color-primary) 8%);
  }

  :host([pressed]) button,
  :host([pressed]) button:hover {
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
    border-color: color-mix(in srgb, var(--vk-color-primary) 24%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vk-color-primary) 18%, transparent);
  }

  :host([variant="subtle"][pressed]) button,
  :host([variant="subtle"][pressed]) button:hover {
    background: color-mix(in srgb, var(--vk-color-primary-light) 70%, var(--vk-color-primary) 12%);
  }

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

  ::slotted(vk-icon), ::slotted(svg) {
    flex-shrink: 0;
    pointer-events: none;
  }

  ${groupButtonStyles}
`;

/**
 * @vk-component
 * Toggle button with on/off pressed state.
 * @category forms
 * @attr pressed boolean
 * @attr variant string values=ghost|secondary|subtle default=ghost
 * @attr size string values=sm|md|lg default=md
 * @attr icon boolean - Square icon-only padding
 * @attr disabled boolean
 * @attr label-on string - Accessible label when pressed (icon-only)
 * @attr label-off string - Accessible label when not pressed (icon-only)
 * @slot default - Label or icon content
 * @event vk-change - { pressed: boolean }
 * @example <vk-toggle-button pressed label-off="Pin" label-on="Unpin"><vk-icon name="pin" size="18"></vk-icon></vk-toggle-button>
 */
export class VkToggleButton extends VkBase {
  static tag = 'vk-toggle-button';
  static observedAttributes = ['pressed', 'variant', 'size', 'icon', 'disabled', 'label-on', 'label-off'];

  /** @type {HTMLButtonElement|null} */
  _button = null;

  get pressed() { return this.hasAttribute('pressed'); }
  set pressed(v) { this.toggleAttribute('pressed', v); }

  get variant() { return this.getAttribute('variant') || 'ghost'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  connectedCallback() {
    super.connectedCallback();
  }

  disconnectedCallback() {
    this._unwireButton();
    super.disconnectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (['pressed', 'disabled', 'label-on', 'label-off'].includes(name)) {
      this._syncButton();
    }
  }

  _wireButton() {
    this._unwireButton();
    const btn = this.$('button');
    if (!btn) return;
    this._button = btn;
    btn.addEventListener('click', this._onClick);
  }

  _unwireButton() {
    this._button?.removeEventListener('click', this._onClick);
    this._button = null;
  }

  _onClick = () => {
    if (this.disabled) return;
    const next = !this.pressed;
    this.pressed = next;
    this.emit('vk-change', { pressed: next });
  };

  _accessibleLabel() {
    const on = this.getAttribute('label-on') || '';
    const off = this.getAttribute('label-off') || '';
    if (on || off) return this.pressed ? on || off : off || on;
    return this.getAttribute('aria-label') || '';
  }

  _syncButton() {
    const btn = this._button || this.$('button');
    if (!btn) return;
    btn.setAttribute('aria-pressed', this.pressed ? 'true' : 'false');
    btn.disabled = this.disabled;
    const label = this._accessibleLabel();
    if (label) btn.setAttribute('aria-label', label);
    else btn.removeAttribute('aria-label');
  }

  render() {
    this._unwireButton();
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button type="button" part="button" aria-pressed="${this.pressed ? 'true' : 'false'}" ${this.disabled ? 'disabled' : ''}>
        <slot></slot>
      </button>
    `;
    this._wireButton();
    this._syncButton();
  }
}

VkToggleButton.define();
