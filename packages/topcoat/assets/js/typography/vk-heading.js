import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpXs = readBreakpoint('--vk-breakpoint-xs', '480px');
  return `
  :host {
    display: block;
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-heading);
    line-height: var(--vk-line-height-tight);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    margin: 0 0 var(--vk-spacing-sm) 0;
    text-wrap: balance;
  }

  /* The real heading element inherits all typographic styling from the host
     so semantics (h1–h6) are exposed without double margins/sizing. */
  h1, h2, h3, h4, h5, h6 {
    margin: 0;
    font: inherit;
    color: inherit;
    line-height: inherit;
    letter-spacing: inherit;
    text-align: inherit;
    text-wrap: inherit;
  }

  :host([level="1"]) { font-size: var(--vk-font-size-4xl); }
  :host([level="2"]) { font-size: var(--vk-font-size-3xl); }
  :host([level="3"]) { font-size: var(--vk-font-size-2xl); letter-spacing: var(--vk-tracking-snug); }
  :host([level="4"]) { font-size: var(--vk-font-size-xl); letter-spacing: var(--vk-tracking-snug); }
  :host([level="5"]) { font-size: var(--vk-font-size-lg); letter-spacing: var(--vk-tracking-snug); }
  :host([level="6"]) { font-size: var(--vk-font-size-base); letter-spacing: var(--vk-tracking-snug); text-transform: uppercase; }

  :host([align="left"])   { text-align: left; }
  :host([align="center"]) { text-align: center; }
  :host([align="right"])  { text-align: right; }

  :host([color="primary"])   { color: var(--vk-color-primary); }
  :host([color="secondary"]) { color: var(--vk-color-text-secondary); }
  :host([color="muted"])     { color: var(--vk-color-text-muted); }

  @container (max-width: ${bpXs}) {
    :host([level="1"]) { font-size: var(--vk-font-size-3xl); }
    :host([level="2"]) { font-size: var(--vk-font-size-2xl); }
  }
`;
}

/**
 * @vk-component
 * Semantic heading with display typography.
 * @category typography
 * @attr level number default=2 - Heading level 1–6
 * @attr align string values=left|center|right
 * @attr color string values=default|secondary|muted|primary
 * @slot default - Main content
 * @example <vk-heading level="1">Page title</vk-heading>
 */
export class VkHeading extends VkBase {
  static tag = 'vk-heading';
  static observedAttributes = ['level', 'align', 'color'];

  get level() { return this.getAttribute('level') || '1'; }
  set level(v) { this.setAttribute('level', v); }

  get align() { return this.getAttribute('align') || ''; }
  set align(v) { this.setAttribute('align', v); }

  get color() { return this.getAttribute('color') || ''; }
  set color(v) { this.setAttribute('color', v); }

  render() {
    const lvl = Math.min(6, Math.max(1, parseInt(this.level, 10) || 1));
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <h${lvl} part="heading"><slot></slot></h${lvl}>
    `;
  }
}

VkHeading.define();
