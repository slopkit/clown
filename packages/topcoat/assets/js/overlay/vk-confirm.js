import { VkBase } from '@slopkit/core/vk-base.js';
import { animateOverlayClose, CLOSING_ATTR, resolveOpenAttributeChange } from '@slopkit/core/vk-overlay-motion.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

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
    max-width: 420px;
    display: flex;
    flex-direction: column;
    z-index: 1;
    overflow: clip;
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
    padding: var(--vk-spacing-lg);
    padding-bottom: var(--vk-spacing-sm);
  }

  .title {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-lg);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  .body {
    padding: 0 var(--vk-spacing-lg) var(--vk-spacing-md);
    color: var(--vk-color-text-secondary);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg) var(--vk-spacing-lg);
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.45rem 0.95rem;
    border-radius: var(--vk-radius-md);
    border: 1px solid transparent;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    line-height: 1.4;
    cursor: pointer;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      color var(--vk-transition-fast);
  }

  .btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .btn-cancel {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }

  .btn-cancel:hover {
    background: var(--vk-color-surface-hover);
  }

  .btn-confirm {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  .btn-confirm:hover {
    background: var(--vk-color-primary-hover);
  }

  :host([variant="danger"]) .btn-confirm {
    background: var(--vk-color-danger);
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  :host([variant="danger"]) .btn-confirm:hover {
    background: var(--vk-color-danger-hover);
  }

  :host([variant="danger"]) .btn-confirm:focus-visible {
    box-shadow: 0 0 0 var(--vk-ring-width) color-mix(in srgb, var(--vk-color-danger) 38%, transparent);
  }
`;

/**
 * @vk-component
 * Confirmation dialog preset (replaces window.confirm).
 * @category overlay
 * @attr open boolean
 * @attr title string
 * @attr message string
 * @attr confirm-label string default=Confirm
 * @attr cancel-label string default=Cancel
 * @attr variant string values=default|danger default=default - Confirm button styling
 * @slot default - Optional message content (overrides message attribute)
 * @event vk-confirm - {}
 * @event vk-cancel - {}
 * @example <vk-confirm title="Delete?" message="This cannot be undone." variant="danger" confirm-label="Delete"></vk-confirm>
 */
export class VkConfirm extends VkBase {
  static tag = 'vk-confirm';
  static observedAttributes = ['open', 'title', 'message', 'confirm-label', 'cancel-label', 'variant'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get title() { return this.getAttribute('title') || ''; }
  set title(v) { this.setAttribute('title', v); }

  get message() { return this.getAttribute('message') || ''; }
  set message(v) { this.setAttribute('message', v); }

  get confirmLabel() { return this.getAttribute('confirm-label') || 'Confirm'; }
  set confirmLabel(v) { this.setAttribute('confirm-label', v); }

  get cancelLabel() { return this.getAttribute('cancel-label') || 'Cancel'; }
  set cancelLabel(v) { this.setAttribute('cancel-label', v); }

  get variant() {
    const v = this.getAttribute('variant') || 'default';
    return v === 'danger' ? 'danger' : 'default';
  }

  set variant(v) { this.setAttribute('variant', v); }

  connectedCallback() {
    if (!this._rendered) {
      this.render();
      this._rendered = true;
    }
    this._shadow.addEventListener('click', this);
    document.addEventListener('keydown', this);
    if (this.open) this._onOpen();
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
    document.removeEventListener('keydown', this);
    this._unlockScroll();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'open') {
      const action = resolveOpenAttributeChange(this, name, oldVal, newVal, () => this.cancel());
      if (action === 'open' && this.isConnected) this._onOpen();
      return;
    }
    if (this.isConnected && this._rendered) {
      this.render();
    }
  }

  handleEvent(e) {
    if (this.hasAttribute(CLOSING_ATTR)) return;
    if (e.type === 'keydown') {
      if (!this.open) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.cancel();
      } else if (e.key === 'Tab') {
        this._trapTab(e);
      }
      return;
    }
    if (e.target.closest('.backdrop')) {
      this.cancel();
      return;
    }
    if (e.target.closest('.btn-cancel')) {
      this.cancel();
      return;
    }
    if (e.target.closest('.btn-confirm')) {
      this.confirm();
    }
  }

  confirm() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-confirm');
      },
    });
  }

  cancel() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-cancel');
      },
    });
  }

  _onOpen() {
    this._previouslyFocused = document.activeElement;
    this._lockScroll();
    requestAnimationFrame(() => {
      const focusables = this._getFocusable();
      (focusables[focusables.length - 1] || this.$('.panel'))?.focus();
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
    return [...this._shadow.querySelectorAll(FOCUSABLE)].filter(visible);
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
    const title = this.title || 'Confirm';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="backdrop" part="backdrop"></div>
      <div
        class="panel"
        part="panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="vk-confirm-title"
        aria-describedby="vk-confirm-body"
        tabindex="-1"
      >
        <div class="header">
          <div class="title" id="vk-confirm-title">${escapeHtml(title)}</div>
        </div>
        <div class="body" id="vk-confirm-body"><slot>${escapeHtml(this.message)}</slot></div>
        <div class="footer">
          <button class="btn btn-cancel" part="cancel" type="button">${escapeHtml(this.cancelLabel)}</button>
          <button class="btn btn-confirm" part="confirm" type="button">${escapeHtml(this.confirmLabel)}</button>
        </div>
      </div>
    `;
  }
}

VkConfirm.define();
