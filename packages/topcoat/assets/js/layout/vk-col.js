import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpSm = readBreakpoint('--vk-breakpoint-sm', '640px');
  return `
  :host {
    display: block;
    box-sizing: border-box;
    min-width: 0;
    flex: var(--vk-col-ratio, 1) 1 0%;
  }

  @container (max-width: ${bpSm}) {
    :host([ratio-sm]) {
      flex: var(--vk-col-ratio-sm, var(--vk-col-ratio, 1)) 1 0%;
    }
  }
`;
}

function parseRatio(value, fallback = 1) {
  const n = parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return n;
}

/**
 * @vk-component
 * Proportional column for use inside vk-row. Width is relative to sibling ratios (e.g. ratio="99" and ratio="34" → 99:34 split).
 * @category layout
 * @attr ratio number default=1 - Proportional weight (any positive number)
 * @attr ratio-sm number - Ratio override below --vk-breakpoint-sm row width (container query)
 * @slot default - Main content
 * @example <vk-row gap="md"> <vk-col ratio="99">Main</vk-col> <vk-col ratio="34">Sidebar</vk-col> </vk-row>
 */
export class VkCol extends VkBase {
  static tag = 'vk-col';
  static observedAttributes = ['ratio', 'ratio-sm'];

  get ratio() { return this.getAttribute('ratio') || '1'; }
  set ratio(v) { this.setAttribute('ratio', v); }

  get ratioSm() { return this.getAttribute('ratio-sm') || ''; }
  set ratioSm(v) { this.setAttribute('ratio-sm', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this.render();
  }

  connectedCallback() {
    super.connectedCallback();
  }

  _syncRatio() {
    this.style.setProperty('--vk-col-ratio', String(parseRatio(this.ratio)));
    if (this.hasAttribute('ratio-sm')) {
      this.style.setProperty('--vk-col-ratio-sm', String(parseRatio(this.ratioSm)));
    } else {
      this.style.removeProperty('--vk-col-ratio-sm');
    }
  }

  render() {
    this._syncRatio();
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <slot></slot>
    `;
  }
}

VkCol.define();
