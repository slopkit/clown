import { VkBase } from '@slopkit/core/vk-base.js';
import { animateOverlayClose, CLOSING_ATTR, resolveOpenAttributeChange } from '@slopkit/core/vk-overlay-motion.js';
import { focusableIn, lockScroll, trapTab, unlockScroll } from '@slopkit/core/vk-overlay-focus.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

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
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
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
    box-shadow: var(--vk-shadow-xl);
    display: flex;
    flex-direction: column;
    z-index: 1;
    max-width: var(--width, 420px);
    width: 88vw;
    height: 100%;
  }

  :host([side="left"])  { justify-content: flex-start; }
  :host([side="right"]) { justify-content: flex-end; }
  :host([side="left"])  .panel { border-right: 1px solid var(--vk-color-border); }
  :host([side="right"]) .panel { border-left: 1px solid var(--vk-color-border); }

  :host([side="left"][open]):not([data-closing])  .panel { animation: vk-slide-l-in var(--vk-duration-slow) var(--vk-ease-out) both; }
  :host([side="right"][open]):not([data-closing]) .panel { animation: vk-slide-r-in var(--vk-duration-slow) var(--vk-ease-out) both; }
  :host([side="left"][data-closing])  .panel { animation: vk-slide-l-out var(--vk-duration-base) var(--vk-ease) forwards; }
  :host([side="right"][data-closing]) .panel { animation: vk-slide-r-out var(--vk-duration-base) var(--vk-ease) forwards; }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .panel { animation: none; }
  }

  @keyframes vk-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes vk-fade-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes vk-slide-l-in { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  @keyframes vk-slide-r-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes vk-slide-l-out { from { transform: translateX(0); } to { transform: translateX(-100%); } }
  @keyframes vk-slide-r-out { from { transform: translateX(0); } to { transform: translateX(100%); } }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-lg);
    border-bottom: 1px solid var(--vk-color-border);
  }

  .title {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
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
    padding: var(--vk-spacing-lg);
    overflow-y: auto;
    flex: 1;
    color: var(--vk-color-text-secondary);
    line-height: var(--vk-line-height);
  }
`;

/**
 * @vk-component
 * Side drawer panel.
 * @category overlay
 * @attr open boolean
 * @attr side string values=left|right
 * @attr width string default=360px
 * @slot default - Main content
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-drawer side="right" open>Drawer content</vk-drawer>
 */
export class VkDrawer extends VkBase {
  static tag = 'vk-drawer';
  static observedAttributes = ['open', 'side', 'width'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get side() { return this.getAttribute('side') || 'right'; }
  set side(v) { this.setAttribute('side', v); }

  get width() { return this.getAttribute('width') || '400px'; }
  set width(v) { this.setAttribute('width', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    document.addEventListener('keydown', this);
    if (this.open) this._onOpen();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    document.removeEventListener('keydown', this);
    unlockScroll(this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'open') {
      const action = resolveOpenAttributeChange(this, name, oldVal, newVal, () => this.close());
      if (action === 'open' && this.isConnected) this._onOpen();
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    if (this.hasAttribute(CLOSING_ATTR)) return;
    if (e.type === 'keydown') {
      if (!this.open) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      } else if (e.key === 'Tab') {
        trapTab(this, e);
      }
      return;
    }
    if (e.target.closest('.backdrop') || e.target.closest('.close')) {
      this.close();
    }
  }

  show() {
    if (this.open) return;
    this.open = true;
    this.emit('vk-open');
  }

  close() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-close');
      },
    });
  }

  _onOpen() {
    this._previouslyFocused = document.activeElement;
    lockScroll(this);
    requestAnimationFrame(() => {
      const focusables = focusableIn(this);
      (focusables[0] || this.$('.panel'))?.focus();
    });
  }

  _onClose() {
    unlockScroll(this);
    const target = this._previouslyFocused;
    this._previouslyFocused = null;
    if (target && typeof target.focus === 'function') target.focus();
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
        aria-labelledby="vk-drawer-title"
        tabindex="-1"
        style="--width: ${escapeHtml(this.width)}"
      >
        <div class="header">
          <span class="title" id="vk-drawer-title"><slot name="title">Drawer</slot></span>
          <button class="close" part="close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="body"><slot></slot></div>
      </div>
    `;
  }
}

VkDrawer.define();
