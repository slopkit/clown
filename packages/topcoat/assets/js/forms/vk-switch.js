import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    cursor: pointer;
    color: var(--vk-color-text);
    -webkit-tap-highlight-color: transparent;
  }

  .track {
    position: relative;
    width: 2.5rem;
    height: 1.4rem;
    border-radius: var(--vk-radius-full);
    background: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-inner);
    transition: background var(--vk-transition-base);
    flex-shrink: 0;
  }

  :host([checked]) .track {
    background: var(--vk-color-primary);
  }
  :host(:focus-visible) { outline: none; }
  :host(:focus-visible) .track { box-shadow: var(--vk-shadow-focus); }

  .thumb {
    position: absolute;
    top: 0.15rem;
    left: 0.15rem;
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    background: var(--vk-switch-thumb, var(--vk-color-on-primary));
    box-shadow: var(--vk-shadow-sm);
    transition: transform var(--vk-duration-base) var(--vk-ease-spring);
  }

  :host([checked]) .thumb {
    transform: translateX(1.1rem);
  }

  :host([disabled]) { opacity: 0.5; cursor: not-allowed; }

  :host([size="sm"]) .track { width: 2rem; height: 1.15rem; }
  :host([size="sm"]) .thumb { width: 0.9rem; height: 0.9rem; top: 0.125rem; left: 0.125rem; }
  :host([size="sm"][checked]) .thumb { transform: translateX(0.85rem); }
`;

/**
 * @vk-component
 * On/off toggle switch.
 * @category forms
 * @attr checked boolean
 * @attr disabled boolean
 * @attr size string values=sm|md
 * @slot default - Label text
 * @event vk-change - { checked: boolean }
 * @example <vk-switch checked>Notifications</vk-switch>
 */
export class VkSwitch extends VkBase {
  static tag = 'vk-switch';
  static observedAttributes = ['checked', 'disabled', 'size'];

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { this.toggleAttribute('checked', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'switch');
    this._syncState();
    this.addEventListener('click', this);
    this.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this);
    this.removeEventListener('keydown', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    super.attributeChangedCallback(name, oldVal, newVal);
    this._syncState();
  }

  _syncState() {
    this.setAttribute('aria-checked', String(this.checked));
    if (this.disabled) {
      this.setAttribute('aria-disabled', 'true');
      this.setAttribute('tabindex', '-1');
    } else {
      this.removeAttribute('aria-disabled');
      this.setAttribute('tabindex', '0');
    }
  }

  handleEvent(e) {
    if (e.type === 'keydown') {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
    }
    if (this.disabled) return;
    this.checked = !this.checked;
    this.emit('vk-change', { checked: this.checked });
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="track" part="track">
        <div class="thumb"></div>
      </div>
      <slot></slot>
    `;
  }
}

VkSwitch.define();
