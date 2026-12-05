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

  .circle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.15rem;
    height: 1.15rem;
    border: 1.5px solid var(--vk-color-border-strong);
    border-radius: 50%;
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
    flex-shrink: 0;
  }
  :host(:hover) .circle { border-color: var(--vk-color-primary); }
  :host(:focus-visible) { outline: none; }
  :host(:focus-visible) .circle { box-shadow: var(--vk-shadow-focus); border-color: var(--vk-color-primary); }

  :host([checked]) .circle {
    border-color: var(--vk-color-primary);
  }

  .dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: var(--vk-color-primary);
    transform: scale(0);
    transition: transform var(--vk-duration-base) var(--vk-ease-spring);
  }
  :host([checked]) .dot { transform: scale(1); }

  :host([disabled]) { opacity: 0.5; cursor: not-allowed; }
`;

/**
 * @vk-component
 * Radio button for grouped selection.
 * @category forms
 * @attr name string - Group name
 * @attr value string
 * @attr checked boolean
 * @attr disabled boolean
 * @slot default - Label text
 * @event vk-change - { value: string }
 * @example <vk-radio name="plan" value="monthly" checked>Monthly</vk-radio> <vk-radio name="plan" value="yearly">Yearly</vk-radio>
 */
export class VkRadio extends VkBase {
  static tag = 'vk-radio';
  static observedAttributes = ['checked', 'disabled', 'name', 'value'];

  get checked() { return this.hasAttribute('checked'); }
  set checked(v) { this.toggleAttribute('checked', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get name() { return this.getAttribute('name') || ''; }
  set name(v) { this.setAttribute('name', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'radio');
    this._syncState();
    this._updateGroupTabIndex();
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
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }

  // All radios sharing this name within the same tree (document or shadow root).
  // Match on the live `name` property to avoid attribute-selector injection.
  _group() {
    const name = this.name;
    if (!name) return [this];
    const root = this.getRootNode();
    return Array.from(root.querySelectorAll('vk-radio')).filter(r => r.name === name);
  }

  // Roving tabindex: only one radio in the group is a tab stop.
  _updateGroupTabIndex() {
    const group = this._group();
    const anyChecked = group.some(r => r.checked && !r.disabled);
    let firstEnabled = group.find(r => !r.disabled);
    group.forEach(r => {
      const tabbable = !r.disabled && (anyChecked ? r.checked : r === firstEnabled);
      r.setAttribute('tabindex', tabbable ? '0' : '-1');
    });
  }

  _select() {
    if (this.disabled) return;
    this._group().forEach(r => { if (r !== this) r.checked = false; });
    const changed = !this.checked;
    this.checked = true;
    this._updateGroupTabIndex();
    if (changed) this.emit('vk-change', { value: this.value });
  }

  handleEvent(e) {
    if (e.type === 'click') {
      this._select();
      return;
    }
    // keydown
    if (this.disabled) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this._select();
      return;
    }
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const prev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
    if (!next && !prev) return;
    e.preventDefault();
    const group = this._group().filter(r => !r.disabled);
    if (group.length < 2) return;
    let idx = group.indexOf(this);
    if (idx === -1) return;
    idx = (idx + (next ? 1 : -1) + group.length) % group.length;
    const target = group[idx];
    target._select();
    target.focus();
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="circle" part="circle">
        <div class="dot"></div>
      </div>
      <slot></slot>
    `;
  }
}

VkRadio.define();
