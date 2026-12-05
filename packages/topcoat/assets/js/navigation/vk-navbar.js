import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml, readBreakpoint } from '@slopkit/core/vk-utils.js';

const MENU_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6L6 18M6 6l12 12"/></svg>';

function getStyles() {
  const bpMd = readBreakpoint('--vk-breakpoint-md', '768px');
  return `
  :host {
    --vk-navbar-height: 60px;
    display: block;
    position: relative;
    font-family: var(--vk-font-family);
    background: color-mix(in srgb, var(--vk-color-surface) 88%, transparent);
    backdrop-filter: blur(12px) saturate(160%);
    -webkit-backdrop-filter: blur(12px) saturate(160%);
    border-bottom: 1px solid var(--vk-color-border);
    container-type: inline-size;
  }
  :host([sticky]) { position: sticky; top: 0; z-index: 500; }

  .inner {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-lg);
    height: var(--vk-navbar-height);
    padding: 0 var(--vk-spacing-lg);
    max-width: var(--vk-navbar-max-width, 100%);
    margin: 0 auto;
    box-sizing: border-box;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    flex: none;
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    text-decoration: none;
  }
  a.brand:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  ::slotted(a[slot="brand"]) { color: inherit; text-decoration: none; }

  .nav {
    display: flex;
    align-items: stretch;
    align-self: stretch;
    gap: var(--vk-spacing-md);
    flex: 1;
    min-width: 0;
  }

  ::slotted(a) {
    display: inline-flex;
    align-items: center;
    padding: 0 var(--vk-spacing-2xs);
    color: var(--vk-color-text-secondary);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    text-decoration: none;
    white-space: nowrap;
    box-shadow: inset 0 0 0 0 var(--vk-color-primary);
    transition: color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  ::slotted(a:hover) { color: var(--vk-color-text); }
  ::slotted(a:focus-visible) { outline: 2px solid var(--vk-color-primary); outline-offset: -2px; }
  ::slotted(a[aria-current]:not([aria-current="false"])) {
    color: var(--vk-color-text);
    box-shadow: inset 0 -2px 0 0 var(--vk-color-primary);
  }

  .actions {
    order: 1;
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    margin-left: auto;
    flex: none;
  }

  /* Before the link list in DOM order (Tab reaches the open panel next), at the end visually. */
  .hamburger {
    order: 2;
    display: none;
    place-items: center;
    width: 44px;
    height: 44px;
    margin-right: calc(-1 * var(--vk-spacing-sm));
    background: none;
    border: none;
    color: var(--vk-color-text);
    cursor: pointer;
    padding: 0;
    border-radius: var(--vk-radius-sm);
  }
  .hamburger svg {
    width: 22px; height: 22px;
    fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
  }
  .hamburger:hover { background: var(--vk-color-surface-hover); }
  .hamburger:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: -2px; }

  @container (max-width: ${bpMd}) {
    .inner { gap: var(--vk-spacing-sm); padding: 0 var(--vk-spacing-md); }
    .nav { display: none; }
    .actions { margin-left: auto; }
    .hamburger { display: inline-grid; }
    :host([mobile-open]) .nav {
      display: flex;
      flex-direction: column;
      gap: 0;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      margin-top: 1px;
      background: var(--vk-color-surface);
      border-bottom: 1px solid var(--vk-color-border);
      padding: var(--vk-spacing-xs) 0;
      box-shadow: var(--vk-shadow-md);
      z-index: 100;
      animation: vk-navbar-drop var(--vk-duration-fast) var(--vk-ease-out);
    }
    :host([mobile-open]) ::slotted(a) {
      min-height: 44px;
      padding: 0 var(--vk-spacing-md);
      font-size: var(--vk-font-size-base);
    }
    :host([mobile-open]) ::slotted(a[aria-current]:not([aria-current="false"])) {
      background: var(--vk-color-surface-alt);
      box-shadow: inset 2px 0 0 0 var(--vk-color-primary);
    }
  }

  @keyframes vk-navbar-drop {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([mobile-open]) .nav { animation: none; }
  }
`;
}

/**
 * @vk-component
 * Top navigation bar: brand, page links with the current one underlined, an actions area, and a menu button on narrow widths.
 * @category navigation
 * @attr brand-href string default=/ - Link wrapped around the brand slot (skipped when the brand is itself an <a>)
 * @attr sticky boolean - Stick to the top of the viewport while scrolling
 * @attr label string default=Main - Accessible name of the link list (<nav aria-label>)
 * @attr mobile-open boolean - Narrow widths: show the link list as a panel under the bar (set by the menu button)
 * @slot brand - Logo / brand (an <a href> here is used as the brand link)
 * @slot default - Page links: <a href>, mark the current page with aria-current="page"
 * @slot actions - End of the bar, always visible: sign-in button, account avatar
 * @event vk-toggle - { open: boolean } when the menu button opens or closes the panel
 * @example <vk-navbar sticky> <a slot="brand" href="/">App</a> <a href="/" aria-current="page">Home</a> <a href="/docs">Docs</a> <vk-button slot="actions" size="sm"><a href="/sign-in">Sign in</a></vk-button> </vk-navbar>
 */
export class VkNavbar extends VkBase {
  static tag = 'vk-navbar';
  static observedAttributes = ['mobile-open', 'brand-href', 'label'];

  get mobileOpen() { return this.hasAttribute('mobile-open'); }
  set mobileOpen(v) { this.toggleAttribute('mobile-open', !!v); }

  get sticky() { return this.hasAttribute('sticky'); }
  set sticky(v) { this.toggleAttribute('sticky', !!v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'mobile-open') {
      this._syncToggle();
      return;
    }
    this.render();
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    document.addEventListener('click', this._onDocClick);
    document.addEventListener('keydown', this._onKeydown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    document.removeEventListener('click', this._onDocClick);
    document.removeEventListener('keydown', this._onKeydown);
  }

  handleEvent(e) {
    if (e.target.closest('.hamburger')) {
      this.mobileOpen = !this.mobileOpen;
      this.emit('vk-toggle', { open: this.mobileOpen });
    }
  }

  _syncToggle() {
    const btn = this.$('.hamburger');
    if (!btn) return;
    const open = this.mobileOpen;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    btn.innerHTML = open ? CLOSE_ICON : MENU_ICON;
  }

  _onDocClick = (e) => {
    if (this.mobileOpen && !e.composedPath().includes(this)) this.mobileOpen = false;
  };

  _onKeydown = (e) => {
    if (e.key === 'Escape' && this.mobileOpen) {
      this.mobileOpen = false;
      this.$('.hamburger')?.focus();
    }
  };

  render() {
    const navId = (this._navId ||= `vk-navbar-nav-${Math.random().toString(36).slice(2, 9)}`);
    const brandIsLink = !!this.querySelector(':scope > a[slot="brand"]');
    const href = escapeHtml(this.getAttribute('brand-href') || '/');
    const label = escapeHtml(this.getAttribute('label') || 'Main');
    const brand = brandIsLink
      ? '<div class="brand" part="brand"><slot name="brand"></slot></div>'
      : `<a class="brand" part="brand" href="${href}"><slot name="brand">SlopKit UI</slot></a>`;
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="inner" part="inner">
        ${brand}
        <button class="hamburger" part="hamburger" type="button" aria-controls="${navId}"></button>
        <nav class="nav" part="nav" id="${navId}" aria-label="${label}">
          <slot></slot>
        </nav>
        <div class="actions" part="actions"><slot name="actions"></slot></div>
      </div>
    `;
    this._syncToggle();
  }
}

VkNavbar.define();
