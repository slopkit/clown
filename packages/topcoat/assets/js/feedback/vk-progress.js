import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  .track {
    width: 100%;
    height: var(--height, 8px);
    background: var(--vk-color-surface-sunken);
    box-shadow: var(--vk-shadow-inner);
    border-radius: var(--vk-radius-full);
    overflow: hidden;
  }

  .bar {
    height: 100%;
    background: linear-gradient(90deg, var(--vk-color-primary), var(--vk-color-primary-hover));
    border-radius: var(--vk-radius-full);
    transition: width var(--vk-transition-slow);
    width: 0%;
    position: relative;
    overflow: hidden;
  }

  :host([variant="success"]) .bar { background: linear-gradient(90deg, var(--vk-color-success), color-mix(in srgb, var(--vk-color-success) 75%, #000 6%)); }
  :host([variant="warning"]) .bar { background: linear-gradient(90deg, var(--vk-color-warning), color-mix(in srgb, var(--vk-color-warning) 75%, #000 6%)); }
  :host([variant="danger"])  .bar { background: linear-gradient(90deg, var(--vk-color-danger), var(--vk-color-danger-hover)); }

  :host([size="sm"]) { --height: 5px; }
  :host([size="md"]) { --height: 9px; }
  :host([size="lg"]) { --height: 14px; }

  .label {
    display: flex;
    justify-content: space-between;
    margin-bottom: var(--vk-spacing-xs);
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-medium);
  }
  .label span:last-child { color: var(--vk-color-text-secondary); font-variant-numeric: tabular-nums; }

  :host([indeterminate]) .bar {
    width: 40%;
    animation: indeterminate 1.5s ease-in-out infinite;
  }

  @keyframes indeterminate {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(350%); }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar { transition: none; }
    :host([indeterminate]) .bar {
      width: 100%;
      animation: none;
    }
  }
`;

/**
 * @vk-component
 * Progress bar with optional label.
 * @category feedback
 * @attr value number default=0
 * @attr max number default=100
 * @attr label string
 * @attr indeterminate boolean
 * @attr variant string values=primary|success|warning|danger default=primary
 * @attr size string values=sm|md|lg default=md
 * @slot default - Main content
 * @example <vk-progress value="65" label="Uploading"></vk-progress>
 */
export class VkProgress extends VkBase {
  static tag = 'vk-progress';
  static observedAttributes = ['value', 'max', 'variant', 'size', 'indeterminate', 'label'];

  get value() { return parseFloat(this.getAttribute('value')) || 0; }
  set value(v) { this.setAttribute('value', v); }

  get max() { return parseFloat(this.getAttribute('max')) || 100; }
  set max(v) { this.setAttribute('max', v); }

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get indeterminate() { return this.hasAttribute('indeterminate'); }
  set indeterminate(v) { this.toggleAttribute('indeterminate', v); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  render() {
    const max = this.max > 0 ? this.max : 100;
    const clampedValue = Math.min(Math.max(this.value, 0), max);
    const pct = this.indeterminate ? 0 : (clampedValue / max) * 100;
    const labelHtml = this.label
      ? `<div class="label" part="label"><span>${escapeHtml(this.label)}</span><span>${Math.round(pct)}%</span></div>`
      : '';

    // aria-valuenow is omitted for indeterminate progress (value unknown).
    const accessibleName = escapeHtml(this.label || 'Progress');
    const valueNow = this.indeterminate ? '' : ` aria-valuenow="${clampedValue}"`;

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${labelHtml}
      <div class="track" part="track" role="progressbar" aria-label="${accessibleName}"${valueNow} aria-valuemin="0" aria-valuemax="${max}">
        <div class="bar" part="bar" style="width:${pct}%"></div>
      </div>
    `;
  }
}

VkProgress.define();
