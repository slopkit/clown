import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml, readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpMd = readBreakpoint('--vk-breakpoint-md', '768px');
  return `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    background: color-mix(in srgb, var(--vk-color-surface) 80%, transparent);
    backdrop-filter: blur(12px) saturate(160%);
    -webkit-backdrop-filter: blur(12px) saturate(160%);
    border-bottom: 1px solid var(--vk-color-border);
    container-type: inline-size;
  }
  :host([sticky]) { position: sticky; top: 0; z-index: 500; }

  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--vk-navbar-height, 60px);
    padding: 0 var(--vk-spacing-lg);
    max-width: var(--vk-navbar-max-width, 100%);
    margin: 0 auto;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    text-decoration: none;
  }

  .nav {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
  }

  .hamburger {
    display: none;
    background: none;
    border: none;
    color: var(--vk-color-text);
    cursor: pointer;
    padding: 4px;
    font-size: 1.5rem;
    line-height: 1;
    border-radius: var(--vk-radius-sm);
  }
  .hamburger:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }

  @container (max-width: ${bpMd}) {
    .nav { display: none; }
    .hamburger { display: block; }
    :host([mobile-open]) .nav {
      display: flex;
      flex-direction: column;
      position: absolute;
      top: var(--vk-navbar-height, 56px);
      left: 0;
      right: 0;
      background: var(--vk-color-surface);
      border-bottom: 1px solid var(--vk-color-border);
      padding: var(--vk-spacing-md);
      box-shadow: var(--vk-shadow-md);
      z-index: 100;
    }
    :host([mobile-open]) .inner {
      position: relative;
      flex-wrap: wrap;
    }
  }
`;
}

/**
 * @vk-component
 * Top navigation bar with mobile menu.
 * @category navigation
 * @attr mobile-open boolean
 * @slot brand - Logo / brand
 * @slot default - Nav links
 * @example <vk-navbar brand-href="/"> <span slot="brand">App</span> <a href="#">Home</a> </vk-navbar>
 */
export class VkNavbar extends VkBase {
  static tag = 'vk-navbar';
  static observedAttributes = ['mobile-open'];

  get mobileOpen() { return this.hasAttribute('mobile-open'); }
  set mobileOpen(v) { this.toggleAttribute('mobile-open', v); }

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
    const hamburger = e.target.closest('.hamburger');
    if (hamburger) {
      this.mobileOpen = !this.mobileOpen;
      hamburger.setAttribute('aria-expanded', this.mobileOpen ? 'true' : 'false');
    }
  }

  _onDocClick = (e) => {
    if (this.mobileOpen && !this.contains(e.target)) this.mobileOpen = false;
  };

  _onKeydown = (e) => {
    if (e.key === 'Escape' && this.mobileOpen) {
      this.mobileOpen = false;
      const hamburger = this.$('.hamburger');
      if (hamburger) hamburger.focus();
    }
  };

  render() {
    const navId = (this._navId ||= `vk-navbar-nav-${Math.random().toString(36).slice(2, 9)}`);
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="inner">
        <a class="brand" part="brand" href="${escapeHtml(this.getAttribute('brand-href') || '/')}">
          <slot name="brand">SlopKit UI</slot>
        </a>
        <nav class="nav" part="nav" id="${navId}" aria-label="Primary">
          <slot></slot>
        </nav>
        <button class="hamburger" part="hamburger" type="button" aria-label="Toggle navigation menu" aria-controls="${navId}" aria-expanded="${this.mobileOpen ? 'true' : 'false'}">
          <span aria-hidden="true">&#9776;</span>
        </button>
      </div>
    `;
  }
}

VkNavbar.define();
