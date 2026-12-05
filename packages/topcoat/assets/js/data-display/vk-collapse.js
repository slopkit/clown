import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    font-family: var(--vk-font-family);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    width: 100%;
    padding: var(--vk-spacing-md);
    background: transparent;
    border: none;
    user-select: none;
    font: inherit;
    font-weight: var(--vk-font-weight-medium);
    font-size: var(--vk-font-size-base);
    letter-spacing: var(--vk-tracking-snug);
    text-align: left;
    color: var(--vk-color-text);
    cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .header:hover { background: var(--vk-color-surface-hover); }
  .header:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  :host([open]) .header { color: var(--vk-color-primary); }

  .indicator {
    display: inline-flex;
    flex-shrink: 0;
    transition: transform var(--vk-duration-base) var(--vk-ease-out);
    color: var(--vk-color-text-muted);
  }
  :host([open]) .indicator { transform: rotate(180deg); color: var(--vk-color-primary); }

  .content {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--vk-duration-base) var(--vk-ease-out);
  }
  :host([open]) .content { grid-template-rows: 1fr; }

  .inner { overflow: hidden; }

  .body {
    padding: 0 var(--vk-spacing-md) var(--vk-spacing-md);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
    color: var(--vk-color-text-secondary);
  }
`;

/**
 * @vk-component
 * Single collapsible panel.
 * @category data-display
 * @attr open boolean
 * @attr summary string
 * @slot default - Main content
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-collapse summary="Details" open>Hidden content here.</vk-collapse>
 */
export class VkCollapse extends VkBase {
  static tag = 'vk-collapse';
  static observedAttributes = ['open', 'summary'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get summary() { return this.getAttribute('summary') || ''; }
  set summary(v) { this.setAttribute('summary', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    // Toggling `open` is driven by CSS (:host([open])) so the height/indicator
    // animations can play — re-rendering here would replace the DOM and kill them.
    if (name === 'open') { this._syncOpen(); return; }
    this.render();
  }

  handleEvent(e) {
    if (e.target.closest('.header')) {
      this.open = !this.open;
      this.emit(this.open ? 'vk-open' : 'vk-close');
    }
  }

  _syncOpen() {
    const header = this.$('.header');
    const content = this.$('.content');
    if (header) header.setAttribute('aria-expanded', String(this.open));
    if (content) content.toggleAttribute('inert', !this.open);
  }

  render() {
    const summaryHtml = this.summary
      ? escapeHtml(this.summary)
      : '<slot name="summary"></slot>';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button class="header" part="header" type="button" id="header" aria-controls="body" aria-expanded="${this.open}">
        <span>${summaryHtml}</span>
        <span class="indicator" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
      </button>
      <div class="content" id="body" part="body" role="region" aria-labelledby="header" ${this.open ? '' : 'inert'}>
        <div class="inner"><div class="body"><slot></slot></div></div>
      </div>
    `;
  }
}

VkCollapse.define();
