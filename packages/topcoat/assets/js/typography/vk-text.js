import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: inline;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
    color: inherit;
  }

  :host([as="p"]) { display: block; margin-bottom: var(--vk-spacing-md); }
  :host([as="span"]) { display: inline; }
  :host([as="div"]) { display: block; }
  :host([as="label"]) { display: inline; font-weight: var(--vk-font-weight-medium); }

  :host([size="xs"])  { font-size: var(--vk-font-size-xs); }
  :host([size="sm"])  { font-size: var(--vk-font-size-sm); }
  :host([size="base"]){ font-size: var(--vk-font-size-base); }
  :host([size="lg"])  { font-size: var(--vk-font-size-lg); }
  :host([size="xl"])  { font-size: var(--vk-font-size-xl); }

  :host([weight="normal"])   { font-weight: var(--vk-font-weight-normal); }
  :host([weight="medium"])   { font-weight: var(--vk-font-weight-medium); }
  :host([weight="semibold"]) { font-weight: var(--vk-font-weight-semibold); }
  :host([weight="bold"])     { font-weight: var(--vk-font-weight-bold); }

  :host([color="primary"])   { color: var(--vk-color-primary); }
  :host([color="secondary"]) { color: var(--vk-color-text-secondary); }
  :host([color="muted"])     { color: var(--vk-color-text-muted); }
  :host([color="success"])   { color: var(--vk-color-success); }
  :host([color="warning"])   { color: var(--vk-color-warning); }
  :host([color="danger"])    { color: var(--vk-color-danger); }

  :host([align="left"])   { text-align: left; }
  :host([align="center"]) { text-align: center; }
  :host([align="right"])  { text-align: right; }

  :host([truncate]) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

/**
 * @vk-component
 * Styled inline or block text.
 * @category typography
 * @attr size string values=xs|sm|base|lg|xl
 * @attr weight string values=normal|medium|semibold|bold
 * @attr color string values=default|secondary|muted|primary|danger|success
 * @attr truncate boolean - Single-line ellipsis
 * @attr as string
 * @attr align string values=left|center|right
 * @slot default - Main content
 * @example <vk-text size="lg" weight="medium">Lead paragraph</vk-text>
 */
export class VkText extends VkBase {
  static tag = 'vk-text';
  static observedAttributes = ['as', 'size', 'weight', 'color', 'align', 'truncate'];

  get as() { return this.getAttribute('as') || 'p'; }
  set as(v) { this.setAttribute('as', v); }

  get size() { return this.getAttribute('size') || 'base'; }
  set size(v) { this.setAttribute('size', v); }

  get weight() { return this.getAttribute('weight') || 'normal'; }
  set weight(v) { this.setAttribute('weight', v); }

  get color() { return this.getAttribute('color') || ''; }
  set color(v) { this.setAttribute('color', v); }

  get align() { return this.getAttribute('align') || ''; }
  set align(v) { this.setAttribute('align', v); }

  get truncate() { return this.hasAttribute('truncate'); }
  set truncate(v) { this.toggleAttribute('truncate', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkText.define();
