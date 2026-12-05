import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .spinner {
    width: var(--vk-spinner-size, var(--size, 24px));
    height: var(--vk-spinner-size, var(--size, 24px));
    color: var(--vk-spinner-color, var(--vk-color-primary));
  }

  .spinner svg {
    width: 100%;
    height: 100%;
    transform-origin: center;
    animation: vk-spin-rotate 1.8s linear infinite;
  }

  .spinner circle {
    fill: none;
    stroke: currentColor;
    stroke-width: var(--vk-spinner-sw, 5);
    stroke-linecap: round;
    transform-origin: center;
    animation: vk-spin-dash 1.5s var(--vk-ease, cubic-bezier(0.4, 0, 0.2, 1)) infinite;
  }

  :host([size="sm"]) { --size: 16px; --vk-spinner-sw: 6; }
  :host([size="md"]) { --size: 24px; --vk-spinner-sw: 5; }
  :host([size="lg"]) { --size: 40px; --vk-spinner-sw: 4.5; }
  :host([size="xl"]) { --size: 56px; --vk-spinner-sw: 4; }

  :host([color="primary"]) .spinner { --vk-spinner-color: var(--vk-color-primary); }
  :host([color="success"]) .spinner { --vk-spinner-color: var(--vk-color-success); }
  :host([color="warning"]) .spinner { --vk-spinner-color: var(--vk-color-warning); }
  :host([color="danger"])  .spinner { --vk-spinner-color: var(--vk-color-danger); }

  :host([overlay]) {
    position: absolute;
    inset: 0;
    background: color-mix(in srgb, var(--vk-color-surface) 65%, transparent);
    backdrop-filter: blur(2px);
    z-index: 10;
  }

  @keyframes vk-spin-rotate {
    to { transform: rotate(360deg); }
  }

  @keyframes vk-spin-dash {
    0% {
      stroke-dasharray: 1 150;
      stroke-dashoffset: 0;
    }
    50% {
      stroke-dasharray: 90 150;
      stroke-dashoffset: -28;
    }
    100% {
      stroke-dasharray: 90 150;
      stroke-dashoffset: -125;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner svg { animation-duration: 3s; }
    .spinner circle {
      animation: none;
      stroke-dasharray: 70 150;
    }
  }
`;

/**
 * @vk-component
 * Loading spinner indicator.
 * @category feedback
 * @attr size string values=sm|md|lg|xl
 * @attr color string values=primary|success|warning|danger
 * @attr overlay boolean - Full-area overlay mode
 * @attr label string
 * @slot default - Main content
 * @example <vk-spinner></vk-spinner> <vk-spinner size="sm" color="success"></vk-spinner>
 */
export class VkSpinner extends VkBase {
  static tag = 'vk-spinner';
  static observedAttributes = ['size', 'color', 'overlay', 'label'];

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get color() { return this.getAttribute('color') || 'primary'; }
  set color(v) { this.setAttribute('color', v); }

  get overlay() { return this.hasAttribute('overlay'); }
  set overlay(v) { this.toggleAttribute('overlay', v); }

  get label() { return this.getAttribute('label') || 'Loading…'; }
  set label(v) { this.setAttribute('label', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="spinner" part="spinner" role="status" aria-live="polite" aria-busy="true">
        <svg viewBox="0 0 50 50" part="svg" aria-hidden="true">
          <circle cx="25" cy="25" r="20"></circle>
        </svg>
        <span class="sr-only">${escapeHtml(this.label)}</span>
      </div>
    `;
  }
}

VkSpinner.define();
