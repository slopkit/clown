import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-xs);
    overflow: clip;
    transition:
      box-shadow var(--vk-transition-base),
      border-color var(--vk-transition-base),
      transform var(--vk-transition-base);
  }

  :host([variant="outlined"]) { box-shadow: none; }
  :host([variant="elevated"]) { border-color: transparent; box-shadow: var(--vk-shadow-md); }
  :host([variant="filled"])   { border-color: transparent; background: var(--vk-color-surface-alt); box-shadow: none; }

  :host([hoverable]) { cursor: pointer; }
  :host([hoverable]:hover) {
    transform: translateY(-2px);
    box-shadow: var(--vk-shadow-lg);
    border-color: var(--vk-color-border-strong);
  }

  :host([fill]) {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
  }

  :host([fill]) .body {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  :host([padding="none"])  { --vk-card-pad: 0; }
  :host([padding="sm"])    { --vk-card-pad: var(--vk-spacing-md); }
  :host([padding="md"])    { --vk-card-pad: var(--vk-spacing-lg); }
  :host([padding="lg"])    { --vk-card-pad: var(--vk-spacing-xl); }

  .header {
    padding: var(--vk-card-pad, var(--vk-spacing-lg));
    padding-bottom: var(--vk-spacing-sm);
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  .body {
    padding: var(--vk-card-pad, var(--vk-spacing-lg));
    color: var(--vk-color-text-secondary);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
  }

  :host([data-has-header]) .body {
    padding-top: 0;
  }

  :host([data-has-footer]) .body {
    padding-bottom: var(--vk-spacing-sm);
  }

  .footer {
    padding: var(--vk-card-pad, var(--vk-spacing-lg));
    padding-top: var(--vk-spacing-md);
    margin-top: auto;
    border-top: 1px solid var(--vk-color-border);
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
  }

  .header[hidden],
  .footer[hidden] {
    display: none;
  }
`;

function slotHasContent(slot) {
  return slot?.assignedNodes({ flatten: true }).some(
    (n) => n.nodeType === Node.ELEMENT_NODE
      || (n.nodeType === Node.TEXT_NODE && n.textContent.trim()),
  );
}

/**
 * @vk-component
 * Content card with header, body, and footer slots.
 * @category data-display
 * @attr variant string values=outlined|elevated|filled
 * @attr padding string values=none|sm|md|lg default=md
 * @attr hoverable boolean - Lift on hover
 * @attr fill boolean - Stretch body to fill available card height
 * @slot default - Body
 * @slot header - Card title area
 * @slot footer - Actions area
 * @example <vk-card variant="elevated" hoverable> <span slot="header">Title</span> Card body content. <span slot="footer"><vk-button size="sm">Action</vk-button></span> </vk-card>
 */
export class VkCard extends VkBase {
  static tag = 'vk-card';
  static observedAttributes = ['variant', 'padding', 'hoverable'];

  get variant() { return this.getAttribute('variant') || 'outlined'; }
  set variant(v) { this.setAttribute('variant', v); }

  get padding() { return this.getAttribute('padding') || 'md'; }
  set padding(v) { this.setAttribute('padding', v); }

  constructor() {
    super();
    this._shadow.addEventListener('slotchange', () => this._updateSections());
  }

  connectedCallback() {
    super.connectedCallback();
    queueMicrotask(() => this._updateSections());
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header" hidden><slot name="header"></slot></div>
      <div class="body" part="body"><slot></slot></div>
      <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
    `;
    this._updateSections();
  }

  _updateSections() {
    for (const name of ['header', 'footer']) {
      const slot = this._shadow.querySelector(`slot[name="${name}"]`);
      const wrap = this._shadow.querySelector(`.${name}`);
      const has = slotHasContent(slot);
      this.toggleAttribute(`data-has-${name}`, has);
      if (wrap) wrap.hidden = !has;
    }
  }
}

VkCard.define();
