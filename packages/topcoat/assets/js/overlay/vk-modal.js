import { VkBase } from '@slopkit/core/vk-base.js';
import { createOverlayLifecycle } from '@slopkit/core/vk-overlay-lifecycle.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

// The overlay lifecycle shared with the other modal elements. Stated here so
// the differences from the common behaviour read next to the markup.
const lifecycle = createOverlayLifecycle({
  focusTarget: 'first',
  focusScope: { light: true },
  trapTab: true,
  restoreFocus: true,
  lockScroll: true,
  animated: true,
  animationSelectors: ['.backdrop', '.panel'],
  dismissOnEscape: true,
  dismissOnBackdrop: true,
  closeSelectors: ['.close'],
  events: {
    connect: [],
    attribute: [],
    show: ['vk-open'],
    close: ['vk-close'],
  },
});

const styles = `
  :host {
    display: none;
  }

  :host([open]),
  :host([data-closing]) {
    display: flex;
    position: fixed;
    inset: 0;
    z-index: 1000;
    align-items: center;
    justify-content: center;
    padding: var(--vk-spacing-md);
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(6px) saturate(120%);
    -webkit-backdrop-filter: blur(6px) saturate(120%);
  }

  :host([open]):not([data-closing]) .backdrop {
    animation: vk-fade-in var(--vk-duration-base) var(--vk-ease) both;
  }

  :host([data-closing]) .backdrop {
    animation: vk-fade-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  .panel {
    position: relative;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-xl);
    width: 100%;
    max-width: var(--max-width, 520px);
    max-height: min(85vh, 720px);
    display: flex;
    flex-direction: column;
    z-index: 1;
    overflow: visible;
  }

  :host([open]):not([data-closing]) .panel {
    animation: vk-pop-in var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  :host([data-closing]) .panel {
    animation: vk-pop-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .panel { animation: none; }
  }

  @keyframes vk-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes vk-fade-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes vk-pop-in {
    from { opacity: 0; transform: translateY(8px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes vk-pop-out {
    from { opacity: 1; transform: translateY(0) scale(1); }
    to   { opacity: 0; transform: translateY(8px) scale(0.97); }
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-lg);
    padding-bottom: var(--vk-spacing-md);
  }

  .title {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-xl);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    background: none;
    border: none;
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text-muted);
    cursor: pointer;
    font-size: 1.4rem;
    line-height: 1;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .close:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .close:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }

  .body {
    padding: 0 var(--vk-spacing-lg);
    overflow-x: visible;
    overflow-y: auto;
    flex: 1;
    color: var(--vk-color-text-secondary);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-lg);
    margin-top: var(--vk-spacing-md);
  }
  .footer:empty { display: none; }
`;

/**
 * @vk-component
 * Dialog modal with focus trap and backdrop.
 * @category overlay
 * @attr open boolean
 * @attr max-width string - CSS max-width
 * @slot title - Dialog title
 * @slot default - Body content
 * @slot footer - Action buttons
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-button id="openModal">Open</vk-button> <vk-modal id="modal"> <span slot="title">Confirm</span> Are you sure? </vk-modal>
 */
export class VkModal extends VkBase {
  static tag = 'vk-modal';
  static observedAttributes = ['open', 'max-width'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get maxWidth() { return this.getAttribute('max-width') || '560px'; }
  set maxWidth(v) { this.setAttribute('max-width', v); }

  connectedCallback() {
    super.connectedCallback();
    lifecycle.connect(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    lifecycle.disconnect(this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (lifecycle.attributeChanged(this, name, oldVal, newVal)) return;
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  show() {
    lifecycle.show(this);
  }

  close() {
    lifecycle.close(this);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="backdrop" part="backdrop"></div>
      <div
        class="panel"
        part="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vk-modal-title"
        tabindex="-1"
        style="--max-width: ${escapeHtml(this.maxWidth)}"
      >
        <div class="header">
          <span class="title" id="vk-modal-title"><slot name="title">Dialog</slot></span>
          <button class="close" part="close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="body"><slot></slot></div>
        <div class="footer"><slot name="footer"></slot></div>
      </div>
    `;
  }
}

VkModal.define();
