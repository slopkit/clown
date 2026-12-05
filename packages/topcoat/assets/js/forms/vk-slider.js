import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); }
  label { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-medium); color: var(--vk-color-text); }
  .row { display: flex; align-items: center; gap: var(--vk-spacing-md); }
  input[type="range"] {
    flex: 1; height: 4px; appearance: none; background: var(--vk-color-border);
    border-radius: var(--vk-radius-full); outline: none;
  }
  input[type="range"]::-webkit-slider-thumb {
    appearance: none; width: 1rem; height: 1rem; border-radius: 50%;
    background: var(--vk-color-primary); border: 2px solid var(--vk-color-surface);
    box-shadow: var(--vk-shadow-sm); cursor: pointer;
  }
  .value {
    min-width: 2.5rem; text-align: right; font-variant-numeric: tabular-nums;
    color: var(--vk-color-text-secondary); font-size: var(--vk-font-size-sm);
  }
  :host([disabled]) { opacity: 0.55; pointer-events: none; }
`;

/**
 * @vk-component
 * Numeric range input for tool parameters.
 * @category forms
 * @attr min number
 * @attr max number
 * @attr step number
 * @attr value number
 * @attr label string
 * @attr disabled boolean
 * @slot default - Main content
 * @event vk-change - { value: number }
 * @example <vk-slider label="Opacity" min="0" max="100" value="75"></vk-slider>
 */
export class VkSlider extends VkBase {
  static tag = 'vk-slider';
  static observedAttributes = ['label', 'min', 'max', 'step', 'value', 'disabled'];

  get value() { return Number(this.getAttribute('value') ?? this.getAttribute('min') ?? 0); }
  set value(v) { this.setAttribute('value', String(v)); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('input', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'value') {
      const input = this.$('input');
      if (input && input.value !== (newVal ?? '')) input.value = newVal ?? '';
      const valEl = this.$('.value');
      if (valEl) valEl.textContent = newVal ?? '';
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    const input = e.target.closest('input');
    if (!input) return;
    this.value = Number(input.value);
    const valEl = this.$('.value');
    if (valEl) valEl.textContent = input.value;
    this.emit('vk-change', { value: this.value });
  }

  render() {
    const min = this.getAttribute('min') ?? '0';
    const max = this.getAttribute('max') ?? '100';
    const step = this.getAttribute('step') ?? '1';
    const val = this.getAttribute('value') ?? min;
    const label = this.getAttribute('label') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${label ? `<label>${escapeHtml(label)}</label>` : ''}
      <div class="row">
        <input type="range" part="input" min="${escapeHtml(min)}" max="${escapeHtml(max)}" step="${escapeHtml(step)}"
          value="${escapeHtml(val)}" ${this.hasAttribute('disabled') ? 'disabled' : ''}
          aria-valuemin="${escapeHtml(min)}" aria-valuemax="${escapeHtml(max)}" aria-valuenow="${escapeHtml(val)}">
        <span class="value" part="value">${escapeHtml(val)}</span>
      </div>
    `;
  }
}

VkSlider.define();
