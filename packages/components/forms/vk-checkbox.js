import { VkBase } from '../core/vk-base.js';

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

  .box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.15rem;
    height: 1.15rem;
    border: 1.5px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-xs);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: background var(--vk-transition-fast), border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
    flex-shrink: 0;
    line-height: 0;
  }
  :host(:hover) .box { border-color: var(--vk-color-primary); }
  :host(:focus-visible) { outline: none; }
  :host(:focus-visible) .box { box-shadow: var(--vk-shadow-focus); border-color: var(--vk-color-primary); }

  :host([checked]) .box,
  :host([indeterminate]) .box {
    background: var(--vk-color-primary);
    border-color: var(--vk-color-primary);
  }

  .check {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 0.7rem;
    height: 0.7rem;
    color: var(--vk-color-on-primary);
    display: none;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .check svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
    animation: vk-draw var(--vk-duration-base) var(--vk-ease-out) forwards;
  }
  @keyframes vk-draw { to { stroke-dashoffset: 0; } }
  :host([checked]) .check { display: flex; }

  :host([indeterminate]) .check { display: none; }
  :host([indeterminate]) .indet {
    display: block;
    position: absolute;
    inset: 0;
    margin: auto;
    width: 0.6rem;
    height: 2px;
    background: var(--vk-color-on-primary);
    border-radius: 1px;
    pointer-events: none;
  }
  .indet { display: none; }

  :host([disabled]) { opacity: 0.5; cursor: not-allowed; }
`;

/**
 * @vk-component
 * Toggle checkbox with optional indeterminate state.
 * @category forms
 * @attr checked boolean
 * @attr indeterminate boolean
 * @attr disabled boolean
 * @slot default - Label text
 * @event vk-change - { checked: boolean }
 * @example <vk-checkbox checked>Subscribe to newsletter</vk-checkbox>
 */
export class VkCheckbox extends VkBase {
  static tag = 'vk-checkbox';
  static observedAttributes = ['checked', 'indeterminate', 'disabled'];

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { this.toggleAttribute('checked', v); }

  get indeterminate() { return this.hasAttribute('indeterminate'); }
  set indeterminate(v) { this.toggleAttribute('indeterminate', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'checkbox');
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
    this.setAttribute('aria-checked', this.indeterminate ? 'mixed' : String(this.checked));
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
    if (this.indeterminate) {
      this.indeterminate = false;
      this.checked = true;
    } else {
      this.checked = !this.checked;
    }
    this.emit('vk-change', { checked: this.checked });
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="box" part="box">
        <span class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5" pathLength="24"></path></svg></span>
        <span class="indet"></span>
      </div>
      <slot></slot>
    `;
  }
}

VkCheckbox.define();
