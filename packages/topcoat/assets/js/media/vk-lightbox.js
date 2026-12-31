import { VkBase } from '@slopkit/core/vk-base.js';
import { createOverlayLifecycle } from '@slopkit/core/vk-overlay-lifecycle.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

// The overlay lifecycle shared with the other modal elements. vk-lightbox
// keeps arrow-key navigation, nav-button click targets, a slide refresh on
// open, a .stage focus fallback, vk-close with no vk-open, and Escape stopping
// propagation.
const lifecycle = createOverlayLifecycle({
  focusTarget: 'first',
  focusScope: { light: true },
  panelSelector: '.stage',
  trapTab: true,
  restoreFocus: true,
  lockScroll: true,
  animated: true,
  animationSelectors: ['.backdrop', '.stage'],
  fallbackMs: 400,
  dismissOnEscape: true,
  dismissOnBackdrop: true,
  closeSelectors: ['.close'],
  clickTargets: [
    { selector: '.nav-prev', handler: (host) => host.prev() },
    { selector: '.nav-next', handler: (host) => host.next() },
  ],
  keyHandlers: {
    ArrowLeft: (host, event) => {
      event.preventDefault();
      host.prev();
    },
    ArrowRight: (host, event) => {
      event.preventDefault();
      host.next();
    },
  },
  onOpen: (host) => host._updateSlide(),
  events: {
    connect: [],
    attribute: [],
    show: [],
    close: ['vk-close'],
  },
});

const chevronLeft = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>`;
const chevronRight = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>`;

const styles = `
  :host {
    display: none;
  }

  :host([open]),
  :host([data-closing]) {
    display: flex;
    position: fixed;
    inset: 0;
    z-index: 1100;
    align-items: center;
    justify-content: center;
    padding: var(--vk-spacing-md);
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.92);
  }

  :host([open]):not([data-closing]) .backdrop {
    animation: vk-fade-in var(--vk-duration-base) var(--vk-ease) both;
  }

  :host([data-closing]) .backdrop {
    animation: vk-fade-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  .stage {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    max-width: min(96vw, 1200px);
    max-height: 96vh;
    gap: var(--vk-spacing-md);
  }

  :host([open]):not([data-closing]) .stage {
    animation: vk-fade-in var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  :host([data-closing]) .stage {
    animation: vk-fade-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .stage { animation: none; }
  }

  @keyframes vk-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes vk-fade-out { from { opacity: 1; } to { opacity: 0; } }

  .close {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    background: color-mix(in srgb, #fff 12%, transparent);
    border: 1px solid color-mix(in srgb, #fff 18%, transparent);
    border-radius: var(--vk-radius-full);
    color: rgba(255, 255, 255, 0.9);
    cursor: pointer;
    font-size: 1.5rem;
    line-height: 1;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }

  .close:hover {
    background: color-mix(in srgb, #fff 22%, transparent);
    color: #fff;
  }

  .close:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .frame {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }

  .photo {
    display: block;
    max-width: 100%;
    max-height: min(78vh, 900px);
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: var(--vk-radius-md);
    user-select: none;
  }

  .overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .overlay ::slotted(*) {
    pointer-events: auto;
  }

  .nav {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border-radius: var(--vk-radius-full);
    border: 1px solid color-mix(in srgb, #fff 18%, transparent);
    background: color-mix(in srgb, #fff 10%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: rgba(255, 255, 255, 0.92);
    cursor: pointer;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      transform var(--vk-transition-fast);
  }

  .nav:hover {
    background: color-mix(in srgb, #fff 20%, transparent);
    border-color: color-mix(in srgb, #fff 30%, transparent);
    color: #fff;
  }

  .nav:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .nav:active {
    transform: translateY(-50%) scale(0.96);
  }

  .nav-prev { left: var(--vk-spacing-sm); }
  .nav-next { right: var(--vk-spacing-sm); }

  .nav[hidden] { display: none; }

  .caption {
    flex-shrink: 0;
    max-width: min(96vw, 720px);
    margin: 0;
    padding: 0 var(--vk-spacing-md);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    line-height: var(--vk-line-height);
    color: rgba(255, 255, 255, 0.82);
    text-align: center;
  }

  .caption:empty { display: none; }
`;

/**
 * @vk-component
 * Full-screen media lightbox with navigation and optional overlay slot.
 * @category media
 * @attr open boolean
 * @attr index number default=0 - Active item index
 * @attr items string - JSON array of {src, alt?, caption?}
 * @slot default - Optional overlay content (e.g. face boxes) shown over the image
 * @event vk-close - {}
 * @event vk-change - { index, item }
 * @example <vk-lightbox open items='[{"src":"/a.jpg","caption":"Photo A"}]'></vk-lightbox>
 */
export class VkLightbox extends VkBase {
  static tag = 'vk-lightbox';
  static observedAttributes = ['open', 'index', 'items'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get index() {
    const n = parseInt(this.getAttribute('index') || '0', 10);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  set index(v) {
    const items = this._parseItems();
    const max = Math.max(0, items.length - 1);
    const n = parseInt(v, 10);
    const clamped = Number.isFinite(n) ? Math.min(Math.max(0, n), max) : 0;
    this.setAttribute('index', String(clamped));
  }

  get items() { return this.getAttribute('items') || '[]'; }
  set items(v) { this.setAttribute('items', v); }

  connectedCallback() {
    if (!this._rendered) {
      this.render();
      this._rendered = true;
    }
    lifecycle.connect(this);
  }

  disconnectedCallback() {
    lifecycle.disconnect(this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (lifecycle.attributeChanged(this, name, oldVal, newVal)) return;
    if (oldVal === newVal) return;
    if (name === 'index') {
      if (this.isConnected && this._rendered) {
        this._updateSlide();
        this._emitChange();
      }
      return;
    }
    if (name === 'items') {
      if (this.isConnected && this._rendered) {
        this.index = this.index;
        this.render();
      }
    }
  }

  show() {
    lifecycle.show(this);
  }

  close() {
    lifecycle.close(this);
  }

  prev() {
    const items = this._parseItems();
    if (items.length <= 1) return;
    this.index = (this.index - 1 + items.length) % items.length;
  }

  next() {
    const items = this._parseItems();
    if (items.length <= 1) return;
    this.index = (this.index + 1) % items.length;
  }

  _parseItems() {
    try {
      const parsed = JSON.parse(this.items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _currentItem() {
    const items = this._parseItems();
    return items[this.index] ?? null;
  }

  _emitChange() {
    this.emit('vk-change', { index: this.index, item: this._currentItem() });
  }

  _updateSlide() {
    const item = this._currentItem();
    const items = this._parseItems();
    const multi = items.length > 1;
    const img = this.$('.photo');
    const caption = this.$('.caption');
    const prev = this.$('.nav-prev');
    const next = this.$('.nav-next');

    if (img) {
      img.src = item?.src || '';
      img.alt = item?.alt || '';
      img.hidden = !item?.src;
    }
    if (caption) {
      caption.textContent = item?.caption || '';
    }
    if (prev) prev.hidden = !multi;
    if (next) next.hidden = !multi;
  }

  render() {
    const item = this._currentItem();
    const items = this._parseItems();
    const multi = items.length > 1;

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="backdrop" part="backdrop"></div>
      <div
        class="stage"
        part="stage"
        role="dialog"
        aria-modal="true"
        aria-label="Image lightbox"
        tabindex="-1"
      >
        <button class="close" part="close" type="button" aria-label="Close">&times;</button>
        <div class="frame" part="frame">
          <button class="nav nav-prev" part="prev" type="button" aria-label="Previous image" ${multi ? '' : 'hidden'}>${chevronLeft}</button>
          <img
            class="photo"
            part="photo"
            src="${escapeHtml(item?.src || '')}"
            alt="${escapeHtml(item?.alt || '')}"
            ${item?.src ? '' : 'hidden'}
          >
          <div class="overlay" part="overlay"><slot></slot></div>
          <button class="nav nav-next" part="next" type="button" aria-label="Next image" ${multi ? '' : 'hidden'}>${chevronRight}</button>
        </div>
        <p class="caption" part="caption">${escapeHtml(item?.caption || '')}</p>
      </div>
    `;
  }
}

VkLightbox.define();
