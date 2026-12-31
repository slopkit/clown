import { VkBase } from '@slopkit/core/vk-base.js';
import { createOverlayLifecycle } from '@slopkit/core/vk-overlay-lifecycle.js';
import { isScrollLocked, lockScroll, unlockScroll } from '@slopkit/core/vk-overlay-focus.js';
import '@slopkit/layout/vk-resize-handle.js';
import '@slopkit/forms/vk-toggle-button.js';
import '@slopkit/forms/vk-button.js';
import '@slopkit/media/vk-icon.js';

// The overlay lifecycle shared with the other modal elements. vk-dock keeps
// non-animated close, an open attribute set directly, overlay-only Escape,
// focus save and Tab trap with dismissible gating on Escape and backdrop
// clicks, its own _syncMode scroll lock and unlock on pin or mode changes, and
// its pin, media-query, resize, scroll, storage, bounds and data-intro work.
const lifecycle = createOverlayLifecycle({
  lockScroll: false,
  guard: (host) => host._effectiveMode() === 'overlay',
  openAttribute: 'direct',
  animated: false,
  dismissOnEscape: (host) => host.dismissible && host._effectiveMode() === 'overlay',
  dismissOnBackdrop: (host) => host.dismissible,
  closeSelectors: [],
  onClick: (host, event) => {
    const close = event.composedPath().find((el) => el instanceof Element
      && host._shadow.contains(el)
      && (el.getAttribute('data-action')
        ?? el.closest('[data-action]')?.getAttribute('data-action')) === 'close');
    if (close) host.close();
  },
  listeners: [
    { target: 'host', type: 'vk-change', handler: (host, event) => host._handlePinChange(event) },
    { target: (host) => host._mq, type: 'change', handler: (host) => host._syncMode() },
    { target: 'window', type: 'resize', handler: (host) => host._syncMode() },
    { target: 'window', type: 'scroll', handler: (host) => host._syncContainedBounds(), options: true },
    { target: 'window', type: 'resize', handler: (host) => host._syncContainedBounds() },
  ],
  onBeforeOpen: (host) => {
    host.setAttribute('data-intro', '');
    host._syncMode();
    setTimeout(() => host.removeAttribute('data-intro'), 400);
  },
  onClose: (host) => {
    host._clearPush();
    unlockScroll(host);
  },
  onClosed: (host) => {
    host._saveStorage();
    host._syncMode();
  },
  onDisconnect: (host) => {
    host._resetHostPosition();
    host._clearPush();
    unlockScroll(host);
    host._mounted = false;
  },
});

const styles = `
  :host {
    position: fixed;
    z-index: 1000;
    pointer-events: none;
    font-family: var(--vk-font-family);
    --vk-dock-panel-width: 400px;
  }

  :host([placement="right"]) { right: 0; }
  :host([placement="left"]) { left: 0; }

  :host(:not([open])) {
    top: 50%;
    transform: translateY(-50%);
  }

  :host([open][data-mode="push"]:not([data-push-contained])) {
    top: 0;
    bottom: 0;
    width: var(--vk-dock-panel-width, 400px) !important;
    min-width: var(--vk-dock-min-width, 280px) !important;
    max-width: var(--vk-dock-max-width, var(--vk-breakpoint-sm)) !important;
    pointer-events: auto;
    transform: none;
  }

  :host([open][data-mode="push"][data-push-contained]) {
    bottom: auto;
    pointer-events: auto;
    transform: none;
  }

  :host([open][data-mode="push"][data-push-contained]) .root {
    flex-direction: row;
    align-items: stretch;
  }

  :host([open][data-mode="push"][data-push-contained][placement="right"]) .root {
    justify-content: flex-end;
  }

  :host([open][data-mode="push"][data-push-contained][placement="left"]) .root {
    justify-content: flex-start;
  }

  :host([open][data-mode="push"][data-push-contained]) .panel {
    width: var(--vk-dock-panel-width, 400px);
    min-width: var(--vk-dock-min-width, 280px);
    max-width: min(var(--vk-dock-max-width, var(--vk-breakpoint-sm)), 100%);
    flex-shrink: 0;
    height: 100%;
  }

  :host([open][data-mode="overlay"]:not([data-contained])) {
    inset: 0;
    width: auto;
    height: auto;
    pointer-events: auto;
    transform: none;
  }

  :host([open][data-mode="overlay"][data-contained]) {
    inset: auto;
    width: auto;
    height: auto;
    pointer-events: auto;
    transform: none;
  }

  .tab {
    pointer-events: auto;
    display: none;
  }

  :host(:not([open])) .tab {
    display: block;
  }

  .root {
    display: none;
    height: 100%;
    width: 100%;
  }

  :host([open]) .root {
    display: flex;
    height: 100%;
  }

  :host([open][data-mode="overlay"]) .root {
    flex-direction: row;
    align-items: stretch;
  }

  :host([open][data-mode="overlay"][placement="right"]) .root {
    justify-content: flex-end;
  }

  .backdrop {
    flex: 1;
    min-width: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    display: none;
    animation: vk-dock-fade var(--vk-duration-base) var(--vk-ease) both;
  }

  :host([open][data-mode="overlay"]) .backdrop {
    display: block;
  }

  @keyframes vk-dock-fade { from { opacity: 0; } to { opacity: 1; } }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .panel { animation: none !important; }
  }

  .panel {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xl);
    border-left: 1px solid var(--vk-color-border);
    pointer-events: auto;
    color: var(--vk-color-text);
    min-width: 0;
  }

  :host([open][data-mode="overlay"]) .panel {
    width: var(--vk-dock-panel-width, 400px);
    min-width: var(--vk-dock-min-width, 280px);
    max-width: min(var(--vk-dock-max-width, var(--vk-breakpoint-sm)), 100%);
    flex-shrink: 0;
  }

  :host([placement="left"]) .panel {
    border-left: none;
    border-right: 1px solid var(--vk-color-border);
  }

  :host([open][data-mode="overlay"][data-intro][placement="right"]) .panel {
    animation: vk-dock-slide-r var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  :host([open][data-mode="overlay"][data-intro][placement="left"]) .panel {
    animation: vk-dock-slide-l var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  @keyframes vk-dock-slide-r { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes vk-dock-slide-l { from { transform: translateX(-100%); } to { transform: translateX(0); } }

  .header {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-bottom: 1px solid var(--vk-color-border);
    flex-shrink: 0;
  }

  .header-title {
    flex: 1;
    min-width: 0;
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  .header-title ::slotted(*) {
    margin: 0;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    flex-shrink: 0;
  }

  .body {
    flex: 1;
    overflow-y: auto;
    padding: var(--vk-spacing-lg);
    color: var(--vk-color-text-secondary);
    line-height: var(--vk-line-height);
    min-height: 0;
  }

  .footer {
    flex-shrink: 0;
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-top: 1px solid var(--vk-color-border);
  }

  .footer:empty {
    display: none;
    padding: 0;
    border: none;
  }

  .handle-wrap {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-50%);
    z-index: 2;
    display: none;
  }

  :host([resizable][open]) .handle-wrap {
    display: block;
  }

  :host([placement="left"]) .handle-wrap {
    left: auto;
    right: 0;
    transform: translateX(50%);
  }

  .handle-wrap vk-resize-handle {
    height: 100%;
  }
`;

/**
 * @vk-component
 * Viewport-docked panel with push/overlay modes, resize, and pin toggle.
 * @category overlay
 * @attr open boolean
 * @attr pinned boolean default=true on wide viewports
 * @attr unpinned boolean — explicit unpinned state (overrides default)
 * @attr placement string values=left|right default=right
 * @attr width number default=400 — panel width in px
 * @attr mode string values=push|overlay — auto-derived from pinned + breakpoint when omitted
 * @attr breakpoint number default=--vk-breakpoint-lg (1024)
 * @attr push-target string default=document — CSS selector for push reflow target
 * @attr resizable boolean default=true
 * @attr min-width number default=280
 * @attr max-width number default=640
 * @attr storage-key string — persist width + pinned in sessionStorage
 * @attr dismissible boolean default=true — backdrop click closes in overlay mode
 * @slot tab - Collapsed edge trigger when closed
 * @slot header
 * @slot default - Body
 * @slot footer
 * @event vk-open - {}
 * @event vk-close - {}
 * @event vk-pin - {}
 * @event vk-unpin - {}
 * @event vk-resize - { width: number }
 * @event vk-push-change - { active: boolean, width: number }
 * @example <vk-dock open pinned placement="right" width="400"><div slot="header">Panel</div><p>Body</p></vk-dock>
 */
export class VkDock extends VkBase {
  static tag = 'vk-dock';
  static observedAttributes = [
    'open', 'pinned', 'unpinned', 'placement', 'width', 'mode', 'breakpoint',
    'push-target', 'resizable', 'min-width', 'max-width', 'dismissible',
  ];

  /** @type {boolean} */
  _mounted = false;

  /** @type {number} */
  _widthPx = 400;

  /** @type {Element[]} */
  _pushEls = [];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get pinned() {
    if (this.hasAttribute('unpinned')) return false;
    if (this.hasAttribute('pinned')) return true;
    return window.innerWidth >= this.breakpoint;
  }

  set pinned(v) {
    if (v) {
      this.setAttribute('pinned', '');
      this.removeAttribute('unpinned');
    } else {
      this.removeAttribute('pinned');
      this.setAttribute('unpinned', '');
    }
  }

  get placement() {
    const p = this.getAttribute('placement') || 'right';
    return p === 'left' ? 'left' : 'right';
  }
  set placement(v) { this.setAttribute('placement', v); }

  get width() { return this._widthPx; }
  set width(v) {
    this._widthPx = this._clampWidth(Number(v) || this._widthPx);
    this.setAttribute('width', String(this._widthPx));
    this._applyWidth();
  }

  get breakpoint() {
    const attr = this.getAttribute('breakpoint');
    if (attr != null && attr !== '') {
      const n = parseInt(attr, 10);
      if (Number.isFinite(n)) return n;
    }
    const token = getComputedStyle(this).getPropertyValue('--vk-breakpoint-lg').trim();
    const fromToken = parseInt(token, 10);
    return Number.isFinite(fromToken) && fromToken > 0 ? fromToken : 1024;
  }

  /** Viewport width used for pin/push eligibility (parent frame when same-origin iframe). */
  _pinViewportWidth() {
    try {
      if (window.parent !== window) {
        return window.parent.innerWidth;
      }
    } catch { /* cross-origin iframe */ }
    return window.innerWidth;
  }

  _canPin() {
    if (this.breakpoint <= 0) return true;
    return this._pinViewportWidth() >= this.breakpoint;
  }

  get dismissible() {
    return !this.hasAttribute('dismissible') || this.getAttribute('dismissible') !== 'false';
  }

  get resizable() {
    return !this.hasAttribute('resizable') || this.getAttribute('resizable') !== 'false';
  }

  connectedCallback() {
    this._restoreStorage();
    super.connectedCallback();
    this._mq = window.matchMedia(`(max-width: ${this.breakpoint - 1}px)`);
    lifecycle.connect(this);
    this._syncMode();
  }

  disconnectedCallback() {
    lifecycle.disconnect(this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'open') {
      lifecycle.attributeChanged(this, name, oldVal, newVal);
      if (newVal !== null || !this.isConnected) {
        this._syncMode();
        if (this._mounted) this._syncMode();
      }
      if (!this._mounted) super.attributeChangedCallback(name, oldVal, newVal);
      return;
    }
    if (VkDock.observedAttributes.includes(name)) this._syncMode();
    if (name === 'width' && newVal) {
      this._widthPx = this._clampWidth(parseInt(newVal, 10) || 400);
    }
    if (!this._mounted) {
      super.attributeChangedCallback(name, oldVal, newVal);
    } else {
      this._applyWidth();
      this._syncMode();
    }
  }

  show() {
    lifecycle.show(this);
  }

  close() {
    lifecycle.close(this);
  }

  _handlePinChange(e) {
    const toggle = e.composedPath().find(
      (el) => el.getAttribute?.('data-action') === 'toggle-pin',
    );
    if (!toggle || !this._shadow.contains(toggle)) return;
    this._setPinned(!!e.detail?.pressed);
  }

  _setPinned(v) {
    const was = this.pinned;
    if (was === v) return;
    this.pinned = v;
    this.emit(v ? 'vk-pin' : 'vk-unpin');
    this._syncMode();
    this._saveStorage();
  }

  _effectiveMode() {
    if (!this._canPin()) return 'overlay';
    const mode = this.getAttribute('mode');
    return mode === 'push' || mode === 'overlay' ? mode : this.pinned ? 'push' : 'overlay';
  }

  _clampWidth(px) {
    // `full-width` lifts the default half-viewport cap so a panel can be
    // dragged out to the whole viewport.
    const max = Math.min(
      parseInt(this.getAttribute('max-width') || '640', 10),
      Math.floor(window.innerWidth * (this.hasAttribute('full-width') ? 1 : 0.5)),
    );
    return Math.min(max, Math.max(parseInt(this.getAttribute('min-width') || '280', 10), px));
  }

  _resolvePushTarget() {
    const sel = this.getAttribute('push-target') || 'document';
    if (sel === 'document' || sel === 'html') return document.documentElement;
    try {
      return document.querySelector(sel);
    } catch {
      return document.documentElement;
    }
  }

  _hasCustomPushTarget() {
    const sel = this.getAttribute('push-target');
    return Boolean(sel && sel !== 'document' && sel !== 'html');
  }

  _applyContainedHostBounds(el) {
    const rect = el.getBoundingClientRect();
    this.style.top = `${rect.top}px`;
    this.style.left = `${rect.left}px`;
    this.style.width = `${rect.width}px`;
    this.style.height = `${Math.max(0, rect.height)}px`;
    this.style.right = 'auto';
    this.style.bottom = 'auto';
  }

  _resetHostPosition() {
    this.toggleAttribute('data-contained', false);
    this.toggleAttribute('data-push-contained', false);
    for (const prop of ['top', 'left', 'right', 'bottom', 'width', 'height']) {
      this.style.removeProperty(prop);
    }
  }

  _syncContainedBounds() {
    if (!this.open || !this._hasCustomPushTarget()) return;
    const el = this._resolvePushTarget();
    if (!el || el === document.documentElement) return;
    const overlay = this._effectiveMode() === 'overlay';
    this.toggleAttribute('data-contained', overlay);
    this.toggleAttribute('data-push-contained', !overlay);
    this._applyContainedHostBounds(el);
  }

  _syncMode() {
    const mode = this._effectiveMode();
    this.setAttribute('data-mode', mode);
    this.setAttribute('placement', this.placement);
    this.toggleAttribute('resizable', this.resizable);

    const wasOverlay = isScrollLocked(this);

    if (this.open && mode === 'push') {
      this._applyPush(true);
      unlockScroll(this);
    } else {
      this._clearPush();
      if (!(this.open && mode === 'overlay')) unlockScroll(this);
      else if (!wasOverlay && !this._hasCustomPushTarget()) lockScroll(this);
    }

    this._applyWidth();
    this._syncPinToggle();
    this._resetHostPosition();
    if (this.open && this._hasCustomPushTarget()) this._syncContainedBounds();
  }

  _applyPush(active) {
    this._clearPush();
    if (!active) return;

    const target = this._resolvePushTarget();
    this._pushEls = target === document.documentElement ? [document.body] : target ? [target] : [];
    if (!this._pushEls.length) return;

    for (const el of this._pushEls) {
      el.classList.add('vk-dock-push');
      el.dataset.vkDockPlacement = this.placement;
      el.style.setProperty('--vk-dock-width', `${this._widthPx}px`);
    }
    this.emit('vk-push-change', { active: true, width: this._widthPx });
  }

  _clearPush() {
    if (!this._pushEls.length) return;

    for (const el of this._pushEls) {
      el.style.setProperty('transition', 'none');
      el.classList.remove('vk-dock-push');
      delete el.dataset.vkDockPlacement;
      el.style.removeProperty('--vk-dock-width');
      requestAnimationFrame(() => el.style.removeProperty('transition'));
    }

    this.emit('vk-push-change', { active: false, width: this._widthPx });
    this._pushEls = [];
  }

  _applyWidth() {
    const min = parseInt(this.getAttribute('min-width') || '280', 10);
    const max = parseInt(this.getAttribute('max-width') || '640', 10);
    this.style.setProperty('--vk-dock-panel-width', `${this._widthPx}px`);
    this.style.setProperty('--vk-dock-min-width', `${min}px`);
    this.style.setProperty('--vk-dock-max-width', `${max}px`);
    if (this._pushEls.length) {
      for (const el of this._pushEls) {
        el.style.setProperty('--vk-dock-width', `${this._widthPx}px`);
      }
    }
  }

  /** @param {{ detail?: { delta?: number } }} e */
  _onHandleResize = (e) => {
    const delta = e.detail?.delta ?? 0;
    if (!delta) return;
    const sign = this.placement === 'right' ? -1 : 1;
    this._widthPx = this._clampWidth(this._widthPx + sign * delta);
    this.setAttribute('width', String(this._widthPx));
    this._applyWidth();
    this._syncContainedBounds();
  };

  _onHandleResizeEnd = () => {
    this.emit('vk-resize', { width: this._widthPx });
    this._saveStorage();
  };

  _syncPinToggle() {
    const toggle = this.$('vk-toggle-button[data-action="toggle-pin"]');
    if (!toggle) return;
    const canPin = this._canPin();
    const pinned = this.pinned;
    toggle.hidden = toggle.disabled = !canPin && !pinned;
    if (toggle.pressed !== pinned) toggle.pressed = pinned;
  }

  _restoreStorage() {
    const key = this.getAttribute('storage-key');
    if (!key) return;
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (typeof data.width === 'number') this._widthPx = data.width;
      if (
        typeof data.pinned === 'boolean'
        && !this.hasAttribute('pinned')
        && !this.hasAttribute('unpinned')
      ) {
        this.pinned = data.pinned;
      }
    } catch { /* ignore */ }
  }

  _saveStorage() {
    const key = this.getAttribute('storage-key');
    if (!key) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        width: this._widthPx,
        pinned: this.pinned,
      }));
    } catch { /* ignore */ }
  }

  render() {
    if (this._mounted) {
      this._syncMode();
      return;
    }

    this._widthPx = this._clampWidth(parseInt(this.getAttribute('width') || '400', 10));

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="tab" part="tab"><slot name="tab"></slot></div>
      <div class="root" part="root">
        <div class="backdrop" part="backdrop"></div>
        <div
          class="panel"
          part="panel"
          role="complementary"
          aria-expanded="${this.open ? 'true' : 'false'}"
          tabindex="-1"
        >
          <div class="handle-wrap" part="handle-wrap">
            <vk-resize-handle direction="horizontal" aria-label="Resize panel"></vk-resize-handle>
          </div>
          <div class="header" part="header">
            <div class="header-title"><slot name="header"></slot></div>
            <div class="header-actions">
              <vk-toggle-button
                size="sm"
                variant="ghost"
                icon
                data-action="toggle-pin"
                label-off="Pin panel"
                label-on="Unpin panel"
              ><vk-icon name="pin" size="18"></vk-icon></vk-toggle-button>
              <vk-button size="sm" variant="ghost" icon data-action="close" aria-label="Close">
                <vk-icon name="close" size="18"></vk-icon>
              </vk-button>
            </div>
          </div>
          <div class="body" part="body"><slot></slot></div>
          <div class="footer" part="footer"><slot name="footer"></slot></div>
        </div>
      </div>
    `;

    const handle = this.$('vk-resize-handle');
    handle?.addEventListener('vk-resize', this._onHandleResize);
    handle?.addEventListener('vk-resize-end', this._onHandleResizeEnd);
    this.$('.tab')?.addEventListener('click', () => {
      if (!this.open) this.show();
    });

    this._mounted = true;
    this._syncMode();
  }
}

VkDock.define();
