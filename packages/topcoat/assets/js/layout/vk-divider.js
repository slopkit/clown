import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    position: relative;
  }

  :host([orientation="vertical"]) {
    display: inline-block;
    width: auto;
    height: 100%;
    min-height: 1em;
    vertical-align: middle;
  }

  .divider {
    display: flex;
    align-items: center;
    width: 100%;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
    gap: var(--vk-spacing-md);
  }

  :host([orientation="vertical"]) .divider {
    flex-direction: column;
    width: auto;
    height: 100%;
  }

  .line {
    flex: 1;
    border-top: 1px solid var(--vk-color-border);
    min-width: 1em;
  }

  :host([orientation="vertical"]) .line {
    flex: 1 0 auto;
    border-top: none;
    border-left: 1px solid var(--vk-color-border);
    min-width: 0;
    min-height: 1em;
  }

  :host([variant="dashed"]) .line { border-style: dashed; }
  :host([variant="dotted"]) .line { border-style: dotted; }

  .label {
    white-space: nowrap;
    color: var(--vk-color-text-muted);
    padding: 0 var(--vk-spacing-sm);
  }
`;

/**
 * @vk-component
 * Visual separator with optional label.
 * @category layout
 * @attr orientation string values=horizontal|vertical default=horizontal
 * @attr variant string values=solid|dashed
 * @slot default - Optional center label
 * @example <vk-divider>Section</vk-divider>
 */
export class VkDivider extends VkBase {
  static tag = 'vk-divider';
  static observedAttributes = ['orientation', 'variant'];

  get orientation() { return this.getAttribute('orientation') || 'horizontal'; }
  set orientation(v) { this.setAttribute('orientation', v); }

  get variant() { return this.getAttribute('variant') || 'solid'; }
  set variant(v) { this.setAttribute('variant', v); }

  render() {
    const hasLabel = this.textContent.trim() !== '';
    const lines = hasLabel
      ? `<span class="line" aria-hidden="true"></span>
         <span class="label" part="label"><slot></slot></span>
         <span class="line" aria-hidden="true"></span>`
      : `<span class="line" aria-hidden="true"></span>`;

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="divider" part="divider" role="separator" aria-orientation="${this.orientation}">
        ${lines}
      </div>
    `;
  }
}

VkDivider.define();
