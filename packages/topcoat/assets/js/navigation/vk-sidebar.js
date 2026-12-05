import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml, readBreakpoint } from '@slopkit/core/vk-utils.js';
import '@slopkit/layout/vk-scroll-strip.js';

const STRIP_FALLBACKS = { xs: '480px', sm: '640px', md: '768px', sidebar: '880px', lg: '1024px' };

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: var(--vk-sidebar-width, 260px);
    min-width: var(--vk-sidebar-width, 260px);
    height: 100%;
    background: var(--vk-color-surface);
    border-right: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    transition: width var(--vk-transition-base), min-width var(--vk-transition-base);
    overflow: hidden;
  }

  :host([collapsed]:not([data-strip])) {
    width: 60px;
    min-width: 60px;
  }

  .header {
    display: flex;
    align-items: center;
    padding: var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
    min-height: 56px;
    box-sizing: border-box;
  }

  .toggle {
    margin-left: auto;
    display: inline-grid;
    place-items: center;
    width: 32px;
    height: 32px;
    background: none;
    border: none;
    border-radius: var(--vk-radius-sm);
    color: var(--vk-color-text-muted);
    cursor: pointer;
    padding: 0;
  }
  .toggle svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: transform var(--vk-transition-base); }
  :host([collapsed]) .toggle svg { transform: rotate(180deg); }
  .toggle:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .toggle:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: -2px; }
  :host([collapsed]) .toggle { margin-left: 0; }
  :host([collapsed]) .header { justify-content: center; padding-inline: 0; }
  :host([collapsed]) .header slot { display: none; }

  .nav {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: var(--vk-spacing-sm);
  }

  .heading {
    margin: 0;
    padding: var(--vk-spacing-sm) var(--vk-spacing-sm) var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    color: var(--vk-color-text-muted);
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  ::slotted(a) {
    --vk-icon-size: 18px;
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    min-height: 34px;
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm);
    box-sizing: border-box;
    border-radius: var(--vk-radius-sm);
    color: var(--vk-color-text-secondary);
    font-weight: var(--vk-font-weight-medium);
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: background-color var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  ::slotted(a:hover) { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  ::slotted(a:focus-visible) { outline: 2px solid var(--vk-color-primary); outline-offset: -2px; }
  ::slotted(a[aria-current]:not([aria-current="false"])) {
    background: var(--vk-color-surface-alt);
    color: var(--vk-color-text);
    box-shadow: inset 2px 0 0 0 var(--vk-color-primary);
  }

  ::slotted(:is(h2, h3, h4)) {
    margin: var(--vk-spacing-sm) 0 0;
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    color: var(--vk-color-text-muted);
  }
  ::slotted(hr) { width: 100%; border: 0; border-top: 1px solid var(--vk-color-border); margin: var(--vk-spacing-xs) 0; }
  :host([collapsed]:not([data-strip])) :is(.heading) { display: none; }
  :host([collapsed]:not([data-strip])) ::slotted(:is(h2, h3, h4)) { display: none; }
  :host([collapsed]:not([data-strip])) ::slotted(a) { justify-content: center; padding-inline: 0; }

  /* Phone: one horizontal scrolling row */
  :host([data-strip]) {
    width: 100%;
    min-width: 0;
    contain: inline-size;
    height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--vk-color-border);
  }
  :host([data-strip]) .header,
  :host([data-strip]) .heading,
  :host([data-strip]) ::slotted(:is(h2, h3, h4, hr)) { display: none; }
  :host([data-strip]) .nav { padding: var(--vk-spacing-xs) 0; overflow: visible; }
  :host([data-strip]) .list {
    flex-direction: row;
    gap: 2px;
    width: max-content;
    min-width: 100%;
    padding: 0 var(--vk-spacing-xs);
    box-sizing: border-box;
  }
  :host([data-strip]) ::slotted(a) { flex: none; overflow: visible; }

  @media (prefers-reduced-motion: reduce) {
    :host, .toggle svg { transition: none; }
  }
`;

const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6"/></svg>';

/**
 * @vk-component
 * Side navigation: a list of links with the current one marked, collapsible to a rail, and a horizontal scrolling strip on a phone.
 * @category navigation
 * @attr heading string - Small heading above the links (hidden in the phone strip); also names the nav
 * @attr label string - Accessible name of the nav when there is no heading (default "Sidebar")
 * @attr collapsible boolean - Show the collapse button in the header
 * @attr collapsed boolean - Narrow icon rail
 * @attr strip string values=sidebar|lg|md|sm|xs|none default=sidebar - Below this --vk-breakpoint-* the list becomes a horizontal scrolling strip; none keeps it vertical
 * @slot default - Links: <a href>, mark the current one with aria-current="page"; <h3> and <hr> group them. For the collapsed rail, lead each link with a vk-icon and wrap its text in a <span> (hidden in the rail)
 * @slot brand - Logo / title in the header
 * @event vk-toggle - { collapsed: boolean }
 * @css-var --vk-sidebar-width - Expanded width (default 260px)
 * @example <vk-sidebar heading="Rooms"> <a href="?room=community">#community</a> <a href="?room=pot" aria-current="page">#pot</a> <a href="?room=rig">#rig</a> </vk-sidebar>
 */
export class VkSidebar extends VkBase {
  static tag = 'vk-sidebar';
  static observedAttributes = ['collapsed', 'collapsible', 'heading', 'label', 'strip'];

  get collapsed() { return this.hasAttribute('collapsed'); }
  set collapsed(v) { this.toggleAttribute('collapsed', !!v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._bindStrip();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._unbindStrip();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'collapsed') {
      this._syncToggle();
      return;
    }
    if (name === 'strip') this._bindStrip();
    this.render();
  }

  handleEvent(e) {
    if (e.target.closest('.toggle')) {
      this.collapsed = !this.collapsed;
      this.emit('vk-toggle', { collapsed: this.collapsed });
    }
  }

  _stripQuery() {
    const key = this.getAttribute('strip') || 'sidebar';
    if (key === 'none' || !(key in STRIP_FALLBACKS)) return null;
    const px = readBreakpoint(`--vk-breakpoint-${key}`, STRIP_FALLBACKS[key]);
    return window.matchMedia(`(max-width: ${px})`);
  }

  _bindStrip() {
    this._unbindStrip();
    const mq = this._stripQuery();
    if (!mq) {
      this._setStrip(false);
      return;
    }
    this._mq = mq;
    this._onMq = () => this._setStrip(mq.matches);
    mq.addEventListener('change', this._onMq);
    this._setStrip(mq.matches);
  }

  _unbindStrip() {
    if (this._mq && this._onMq) this._mq.removeEventListener('change', this._onMq);
    this._mq = null;
    this._onMq = null;
  }

  _setStrip(on) {
    if (on === this.hasAttribute('data-strip') && this._shadow.firstChild) return;
    this.toggleAttribute('data-strip', on);
    this.render();
    if (on) {
      requestAnimationFrame(() => {
        const cur = this.querySelector(':scope > a[aria-current]:not([aria-current="false"])');
        const viewport = this.$('vk-scroll-strip')?.shadowRoot?.querySelector('.viewport');
        if (!cur || !viewport) return;
        const vr = viewport.getBoundingClientRect();
        const cr = cur.getBoundingClientRect();
        if (cr.left < vr.left || cr.right > vr.right) {
          viewport.scrollLeft += cr.left - vr.left - (vr.width - cr.width) / 2;
        }
      });
    }
  }

  _syncToggle() {
    const btn = this.$('.toggle');
    if (!btn) return;
    const expanded = !this.collapsed;
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    btn.setAttribute('aria-label', expanded ? 'Collapse sidebar' : 'Expand sidebar');
  }

  render() {
    const strip = this.hasAttribute('data-strip');
    const heading = this.getAttribute('heading') || '';
    const uid = (this._uid ||= `vk-sidebar-${Math.random().toString(36).slice(2, 9)}`);
    const label = this.getAttribute('label') || heading || 'Sidebar';
    const hasBrand = !!this.querySelector(':scope > [slot="brand"]');
    const showHeader = hasBrand || this.hasAttribute('collapsible');
    const header = showHeader ? `
      <div class="header" part="header">
        <slot name="brand"></slot>
        ${this.hasAttribute('collapsible') ? `<button class="toggle" part="toggle" type="button">${CHEVRON}</button>` : ''}
      </div>` : '';
    const list = '<div class="list" part="list"><slot></slot></div>';
    const body = strip
      ? `<vk-scroll-strip gutter="active" part="scroll-strip" style="--vk-scroll-fade: var(--vk-color-surface)">${list}</vk-scroll-strip>`
      : list;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${header}
      <nav class="nav" part="nav" ${heading ? `aria-labelledby="${uid}-h"` : `aria-label="${escapeHtml(label)}"`}>
        ${heading ? `<h2 class="heading" part="heading" id="${uid}-h">${escapeHtml(heading)}</h2>` : ''}
        ${body}
      </nav>
    `;
    this._syncToggle();
  }
}

VkSidebar.define();
