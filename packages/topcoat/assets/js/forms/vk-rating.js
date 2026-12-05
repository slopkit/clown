import { VkBase } from '@slopkit/core/vk-base.js';

const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.27l5.18 3.13-1.37-5.9 4.58-3.96-6.03-.52L12 4.5 9.64 10.02l-6.03.52 4.58 3.96-1.37 5.9z"/></svg>`;

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-family: var(--vk-font-family);
    font-size: var(--vk-rating-size, 24px);
  }

  :host([size="sm"]) { --vk-rating-size: 18px; }
  :host([size="md"]) { --vk-rating-size: 24px; }
  :host([size="lg"]) { --vk-rating-size: 32px; }
  :host([size="xl"]) { --vk-rating-size: 40px; }

  .star {
    position: relative;
    display: inline-flex;
    cursor: pointer;
    color: var(--vk-color-border-strong);
    line-height: 0;
    user-select: none;
    transition: transform var(--vk-duration-fast) var(--vk-ease-spring), color var(--vk-transition-fast);
  }
  .star svg {
    display: block;
    width: 1em;
    height: 1em;
    fill: currentColor;
  }
  .star.filled {
    color: var(--vk-color-warning);
    filter: drop-shadow(0 1px 1px color-mix(in srgb, var(--vk-color-warning) 35%, transparent));
  }

  :host(:focus-visible) {
    outline: none;
    border-radius: var(--vk-radius-sm);
    box-shadow: var(--vk-shadow-focus);
  }

  .star .overlay {
    position: absolute;
    inset: 0;
    width: 50%;
    overflow: hidden;
    color: var(--vk-color-warning);
  }
  .star .overlay svg { width: 1em; height: 1em; }

  :host(:not([readonly])) .star:hover {
    transform: scale(1.18);
  }
  :host(:not([readonly])) .star:hover ~ .star {
    color: var(--vk-color-border-strong);
  }

  :host([readonly]) .star { cursor: default; }

  .value {
    margin-left: var(--vk-spacing-sm);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-secondary);
    line-height: 1;
  }
`;

/**
 * @vk-component
 * Star rating control with keyboard support.
 * @category forms
 * @attr value number default=0
 * @attr max number default=5
 * @attr readonly boolean
 * @attr show-value boolean
 * @attr size string values=sm|md|lg|xl default=md
 * @slot default - Main content
 * @event vk-change - { value: number }
 * @example <vk-rating value="3.5" show-value></vk-rating>
 */
export class VkRating extends VkBase {
  static tag = 'vk-rating';
  static observedAttributes = ['value', 'max', 'size', 'readonly', 'show-value'];

  get value() { return parseFloat(this.getAttribute('value')) || 0; }
  set value(v) { this.setAttribute('value', v); }

  get max() { return parseInt(this.getAttribute('max'), 10) || 5; }
  set max(v) { this.setAttribute('max', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(v) { this.toggleAttribute('readonly', v); }

  get showValue() { return this.hasAttribute('show-value'); }
  set showValue(v) { this.toggleAttribute('show-value', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this.removeEventListener('keydown', this);
  }

  _setValue(newVal) {
    const clamped = Math.max(0, Math.min(this.max, newVal));
    if (clamped === this.value) return;
    this.value = clamped;
    this.emit('vk-change', { value: clamped });
  }

  handleEvent(e) {
    if (this.readonly) return;
    if (e.type === 'keydown') {
      this._onKeydown(e);
      return;
    }
    const star = e.target.closest('.star');
    if (!star) return;
    const idx = parseInt(star.dataset.index, 10);
    if (Number.isNaN(idx)) return;
    const rect = star.getBoundingClientRect();
    const newVal = (e.clientX - rect.left) < rect.width / 2 ? idx + 0.5 : idx + 1;
    this._setValue(newVal);
  }

  _onKeydown(e) {
    let handled = true;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp': this._setValue(this.value + 0.5); break;
      case 'ArrowLeft':
      case 'ArrowDown': this._setValue(this.value - 0.5); break;
      case 'Home': this._setValue(0); break;
      case 'End': this._setValue(this.max); break;
      default: handled = false;
    }
    if (handled) e.preventDefault();
  }

  _syncA11y() {
    const val = this.value;
    const max = this.max;
    const valueText = `${val} of ${max} stars`;
    if (this.readonly) {
      this.setAttribute('role', 'img');
      this.removeAttribute('tabindex');
      this.removeAttribute('aria-valuenow');
      this.setAttribute('aria-label', this.getAttribute('label') || `Rating: ${valueText}`);
    } else {
      this.setAttribute('role', 'slider');
      this.setAttribute('tabindex', '0');
      this.setAttribute('aria-valuemin', '0');
      this.setAttribute('aria-valuemax', String(max));
      this.setAttribute('aria-valuenow', String(val));
      this.setAttribute('aria-valuetext', valueText);
      if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', this.getAttribute('label') || 'Rating');
    }
  }

  render() {
    const val = this.value;
    const max = this.max;
    let html = `<style>${styles}</style>`;

    for (let i = 0; i < max; i++) {
      const filled = val >= i + 1;
      const half = !filled && val > i;
      const cls = filled ? 'star filled' : 'star';
      const overlay = half ? `<span class="overlay">${STAR}</span>` : '';
      html += `<span class="${cls}" part="star" data-index="${i}">${STAR}${overlay}</span>`;
    }

    if (this.showValue) {
      html += `<span class="value" part="value">${val.toFixed(1)} / ${max}</span>`;
    }

    this._shadow.innerHTML = html;
    this._syncA11y();
  }
}

VkRating.define();
