import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpMd = readBreakpoint('--vk-breakpoint-md', '768px');
  return `
  :host {
    display: block;
    position: relative;
    height: 100%;
    font-family: var(--vk-font-family);
    container-type: inline-size;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    width: var(--vk-sidebar-width, 280px);
    background: var(--vk-color-surface);
    border-right: 1px solid var(--vk-color-border);
    z-index: 1000;
    display: flex;
    flex-direction: column;
    transition: transform var(--vk-transition-base);
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    .sidebar { transition: none; }
  }

  :host([side="right"]) .sidebar {
    left: auto;
    right: 0;
    border-right: none;
    border-left: 1px solid var(--vk-color-border);
  }

  :host([mode="overlay"]) .sidebar {
    position: fixed;
  }
  :host([mode="overlay"]) .sidebar.visible {
    transform: translateX(0);
  }

  :host([mode="overlay"]:not([side="right"])) .sidebar {
    transform: translateX(-100%);
  }
  :host([mode="overlay"][side="right"]) .sidebar {
    transform: translateX(100%);
  }

  :host([mode="overlay"][open]) .sidebar.visible {
    transform: translateX(0);
  }

  .backdrop {
    position: fixed;
    inset: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 999;
    display: none;
  }
  :host([mode="overlay"][open]) .backdrop { display: block; }

  :host([mode="push"]) {
    padding-left: var(--vk-sidebar-width, 280px);
  }
  :host([mode="push"][side="right"]) {
    padding-left: 0;
    padding-right: var(--vk-sidebar-width, 280px);
  }

  :host([mode="push"]) .sidebar {
    position: fixed;
  }
  :host([mode="push"]:not([side="right"])) .sidebar { left: 0; }
  :host([mode="push"][side="right"]) .sidebar { right: 0; left: auto; }

  @container (max-width: ${bpMd}) {
    :host([mode="push"]) {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }
    :host([mode="push"]) .sidebar {
      transform: translateX(-100%);
    }
    :host([mode="push"][side="right"]) .sidebar {
      transform: translateX(100%);
    }
    :host([mode="push"][open]) .sidebar {
      transform: translateX(0);
    }
    :host([mode="push"][open]) .backdrop {
      display: block;
    }
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
  }

  .title {
    color: var(--vk-color-text);
  }

  .close-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text-muted);
    cursor: pointer;
    font-size: 1.25rem;
    padding: var(--vk-spacing-xs);
    line-height: 1;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .close-btn:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .close-btn:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }

  .body {
    flex: 1;
    overflow-y: auto;
    padding: var(--vk-spacing-sm);
  }
`;
}

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

/**
 * @vk-component
 * Persistent or overlay sidebar navigation.
 * @category overlay
 * @attr open boolean
 * @attr mode string values=push|overlay
 * @attr side string values=left|right
 * @attr width string
 * @slot default - Main content
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-drawer-sidebar mode="push" side="left">Nav items</vk-drawer-sidebar>
 */
export class VkDrawerSidebar extends VkBase {
  static tag = 'vk-drawer-sidebar';
  static observedAttributes = ['open', 'mode', 'side', 'width'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get mode() { return this.getAttribute('mode') || 'push'; }
  set mode(v) { this.setAttribute('mode', v); }

  get side() { return this.getAttribute('side') || 'left'; }
  set side(v) { this.setAttribute('side', v); }

  get width() { return this.getAttribute('width') || '280px'; }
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
    this._unlockScroll();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'open' && oldVal !== newVal && this.isConnected) {
      this.open ? this._onOpen() : this._onClose();
    }
  }

  handleEvent(e) {
    if (e.type === 'keydown') {
      if (!this.open) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      } else if (e.key === 'Tab' && this.mode === 'overlay') {
        this._trapTab(e);
      }
      return;
    }
    if (e.target.closest('.close-btn') || e.target.closest('.backdrop')) {
      this.close();
    }
  }

  show() {
    if (this.open) return;
    this.open = true;
    this.emit('vk-open');
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.emit('vk-close');
  }

  toggle() { this.open ? this.close() : this.show(); }

  _onOpen() {
    if (this.mode !== 'overlay') return;
    this._previouslyFocused = document.activeElement;
    this._lockScroll();
    requestAnimationFrame(() => {
      const focusables = this._getFocusable();
      (focusables[0] || this.$('.sidebar'))?.focus();
    });
  }

  _onClose() {
    this._unlockScroll();
    const target = this._previouslyFocused;
    this._previouslyFocused = null;
    if (target && typeof target.focus === 'function') target.focus();
  }

  _lockScroll() {
    if (this._scrollLocked) return;
    this._prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  _unlockScroll() {
    if (!this._scrollLocked) return;
    document.body.style.overflow = this._prevBodyOverflow || '';
    this._scrollLocked = false;
  }

  _getFocusable() {
    const visible = (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
    const inShadow = [...this._shadow.querySelectorAll(FOCUSABLE)].filter(visible);
    const inLight = [...this.querySelectorAll(FOCUSABLE)].filter(visible);
    return [...inShadow, ...inLight];
  }

  _trapTab(e) {
    const focusables = this._getFocusable();
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this._shadow.activeElement || document.activeElement;
    if (!focusables.includes(active)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  render() {
    this.style.setProperty('--vk-sidebar-width', this.width);
    const isOverlay = this.mode === 'overlay';
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="backdrop" part="backdrop"></div>
      <div
        class="sidebar ${this.open ? 'visible' : ''}"
        part="panel"
        ${isOverlay ? 'role="dialog" aria-modal="true"' : 'role="navigation"'}
        aria-labelledby="vk-sidebar-title"
        tabindex="-1"
      >
        <div class="header">
          <span class="title" id="vk-sidebar-title"><slot name="title"><strong>Navigation</strong></slot></span>
          <button class="close-btn" part="close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="body">
          <slot></slot>
        </div>
      </div>
      <slot name="content"></slot>
    `;
  }
}

VkDrawerSidebar.define();
