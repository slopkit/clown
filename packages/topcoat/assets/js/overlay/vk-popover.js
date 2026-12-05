import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: inline-block;
    position: relative;
  }

  :host([anchor-mode]) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1000;
    pointer-events: none;
    width: 0 !important;
    height: 0 !important;
    max-width: none !important;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    overflow: visible;
  }

  .trigger {
    position: relative;
    display: inline-block;
    cursor: pointer;
  }

  :host([anchor-mode]) .trigger {
    position: fixed;
    inset: 0;
    width: 0;
    height: 0;
    overflow: visible;
    pointer-events: none;
  }

  :host([anchor-mode]) slot[name="trigger"]::slotted(*) {
    display: none;
  }

  .popover {
    position: absolute;
    z-index: 1001;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-lg);
    padding: var(--vk-spacing-md);
    min-width: 200px;
    max-width: min(360px, calc(100vw - 16px));
    display: none;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
    line-height: var(--vk-line-height);
    pointer-events: auto;
  }

  :host([arrow]) .popover::before {
    content: "";
    position: absolute;
    width: 9px;
    height: 9px;
    background: var(--vk-color-surface);
    border-top: 1px solid var(--vk-color-border);
    border-left: 1px solid var(--vk-color-border);
    pointer-events: none;
  }

  .popover[data-side="bottom"]::before {
    top: -5px;
    left: var(--vk-popover-arrow-x, 50%);
    transform: translateX(-50%) rotate(45deg);
  }
  .popover[data-side="top"]::before {
    bottom: -5px;
    left: var(--vk-popover-arrow-x, 50%);
    transform: translateX(-50%) rotate(225deg);
  }
  .popover[data-side="left"]::before {
    right: -5px;
    top: var(--vk-popover-arrow-y, 50%);
    transform: translateY(-50%) rotate(135deg);
  }
  .popover[data-side="right"]::before {
    left: -5px;
    top: var(--vk-popover-arrow-y, 50%);
    transform: translateY(-50%) rotate(-45deg);
  }

  :host([anchor-mode]) .popover {
    position: fixed;
  }

  :host([open]) .popover {
    display: block;
    animation: vk-fade var(--vk-duration-base) var(--vk-ease-out);
  }

  @media (prefers-reduced-motion: reduce) {
    :host([open]) .popover { animation: none; }
  }

  @keyframes vk-fade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  :host([placement="bottom-start"]:not([anchor-mode])) .popover { top: 100%; left: 0; margin-top: 4px; }
  :host([placement="bottom"]:not([anchor-mode]))       .popover { top: 100%; left: 50%; transform: translateX(-50%); margin-top: 4px; }
  :host([placement="bottom-end"]:not([anchor-mode]))   .popover { top: 100%; right: 0; margin-top: 4px; }
  :host([placement="top-start"]:not([anchor-mode]))    .popover { bottom: 100%; left: 0; margin-bottom: 4px; }
  :host([placement="top"]:not([anchor-mode]))          .popover { bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 4px; }
  :host([placement="top-end"]:not([anchor-mode]))      .popover { bottom: 100%; right: 0; margin-bottom: 4px; }
  :host([placement="left"]:not([anchor-mode]))         .popover { right: 100%; top: 50%; transform: translateY(-50%); margin-right: 4px; }
  :host([placement="right"]:not([anchor-mode]))        .popover { left: 100%; top: 50%; transform: translateY(-50%); margin-left: 4px; }
`;

const GAP = 8;

/**
 * @vk-component
 * Floating popover anchored to trigger, coordinates, or DOM element.
 * @category overlay
 * @attr open boolean
 * @attr placement string values=top|bottom|left|right|top-start|bottom-start|…
 * @attr trigger string values=click|hover default=click
 * @attr anchor-x number — viewport X (px); ignores trigger positioning
 * @attr anchor-y number — viewport Y (px)
 * @attr anchor-offset-x number — X offset inside anchorElement (px)
 * @attr anchor-offset-y number — Y offset inside anchorElement (px)
 * @attr anchor-rect string — JSON `{ top, left, width, height }` in viewport px
 * @attr dismissible boolean default=true — close on outside click
 * @attr arrow boolean — draw a wedge pointing at the anchor
 * @slot trigger - Click/hover target (optional with programmatic anchor)
 * @slot content - Popover body
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-popover placement="bottom" trigger="click"><vk-button slot="trigger">Menu</vk-button><div slot="content">Popover content</div></vk-popover>
 */
export class VkPopover extends VkBase {
  static tag = 'vk-popover';
  static observedAttributes = ['open', 'placement', 'trigger', 'anchor-x', 'anchor-y', 'anchor-offset-x', 'anchor-offset-y', 'anchor-rect', 'dismissible'];

  /** @type {Element|null} */
  _anchorElement = null;

  /** @type {(() => void)|null} */
  _reposition = null;

  get open() { return this.hasAttribute('open'); }
  set open(v) {
    this.toggleAttribute('open', v);
    if (v) this._schedulePosition();
  }

  get placement() { return this.getAttribute('placement') || 'bottom-start'; }
  set placement(v) { this.setAttribute('placement', v); }

  get trigger() { return this.getAttribute('trigger') || 'click'; }
  set trigger(v) { this.setAttribute('trigger', v); }

  /** Re-run placement immediately — call after the anchor moves (layout swap). */
  reposition() { this._positionPopover(); }

  get anchorElement() { return this._anchorElement; }
  set anchorElement(el) {
    this._anchorElement = el instanceof Element ? el : null;
    this._syncAnchorMode();
    this._syncTopLayer();
    if (this.open) this._schedulePosition();
  }

  get dismissible() {
    return !this.hasAttribute('dismissible') || this.getAttribute('dismissible') !== 'false';
  }
  set dismissible(v) {
    this.setAttribute('dismissible', v === false || v === 'false' ? 'false' : 'true');
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this._hasProgrammaticAnchor()) {
      if (this.trigger === 'hover') {
        this.addEventListener('mouseenter', this._onMouseEnter);
        this.addEventListener('mouseleave', this._onMouseLeave);
        this.addEventListener('focusin', this._onMouseEnter);
        this.addEventListener('focusout', this._onFocusOut);
      } else {
        this.addEventListener('click', this._onTrigger);
      }
    }
    document.addEventListener('click', this._onDocClick, true);
    document.addEventListener('keydown', this._onKeydown);
    this._reposition = () => { if (this.open) this._positionPopover(); };
    window.addEventListener('scroll', this._reposition, true);
    window.addEventListener('resize', this._reposition);
    this._syncAnchorMode();
    this._syncTopLayer();
    if (this.open) this._schedulePosition();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('mouseenter', this._onMouseEnter);
    this.removeEventListener('mouseleave', this._onMouseLeave);
    this.removeEventListener('focusin', this._onMouseEnter);
    this.removeEventListener('focusout', this._onFocusOut);
    this.removeEventListener('click', this._onTrigger);
    document.removeEventListener('click', this._onDocClick, true);
    document.removeEventListener('keydown', this._onKeydown);
    if (this._reposition) {
      window.removeEventListener('scroll', this._reposition, true);
      window.removeEventListener('resize', this._reposition);
    }
    if (typeof this.hidePopover === 'function' && this.matches(':popover-open')) {
      try { this.hidePopover(); } catch { /* already closed */ }
    }
    this.removeAttribute('popover');
  }

  attributeChangedCallback(name, oldVal, newVal) {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (['anchor-x', 'anchor-y', 'anchor-offset-x', 'anchor-offset-y', 'anchor-rect', 'placement', 'open'].includes(name)) {
      this._syncAnchorMode();
      this._syncTopLayer();
      if (this.open) this._schedulePosition();
    }
    if (name === 'open') this._syncTrigger();
  }

  _hasProgrammaticAnchor() {
    return this._anchorElement != null
      || this.hasAttribute('anchor-rect')
      || (this.hasAttribute('anchor-x') && this.hasAttribute('anchor-y'));
  }

  _syncAnchorMode() {
    this.toggleAttribute('anchor-mode', this._hasProgrammaticAnchor());
  }

  /**
   * Promote the host to the top layer while an anchored popover is open. This
   * keeps the fixed panel relative to the viewport even when an ancestor has a
   * transform (dock intro animation, drag preview, etc.).
   */
  _syncTopLayer() {
    const wanted =
      this.open &&
      this._hasProgrammaticAnchor() &&
      typeof this.showPopover === 'function';
    if (wanted) {
      if (!this.hasAttribute('popover')) this.setAttribute('popover', 'manual');
      if (!this.matches(':popover-open')) {
        try { this.showPopover(); } catch { /* unsupported context */ }
      }
      return;
    }
    if (typeof this.hidePopover === 'function' && this.matches(':popover-open')) {
      try { this.hidePopover(); } catch { /* already closed */ }
    }
    this.removeAttribute('popover');
  }

  _getAnchorRect() {
    if (this._anchorElement) {
      const rect = this._anchorElement.getBoundingClientRect();
      if (this.hasAttribute('anchor-offset-x') && this.hasAttribute('anchor-offset-y')) {
        const ox = parseFloat(this.getAttribute('anchor-offset-x') || '0');
        const oy = parseFloat(this.getAttribute('anchor-offset-y') || '0');
        const left = rect.left + ox;
        const top = rect.top + oy;
        return { top, left, width: 0, height: 0, bottom: top, right: left };
      }
      return rect;
    }
    const raw = this.getAttribute('anchor-rect');
    if (raw) {
      try {
        const r = JSON.parse(raw);
        if (typeof r.top === 'number' && typeof r.left === 'number') {
          const w = r.width ?? 0;
          const h = r.height ?? 0;
          return { top: r.top, left: r.left, width: w, height: h, bottom: r.top + h, right: r.left + w };
        }
      } catch { /* ignore */ }
    }
    if (this.hasAttribute('anchor-x') && this.hasAttribute('anchor-y')) {
      const x = parseFloat(this.getAttribute('anchor-x') || '0');
      const y = parseFloat(this.getAttribute('anchor-y') || '0');
      return { top: y, left: x, width: 0, height: 0, bottom: y, right: x };
    }
    return null;
  }

  _schedulePosition() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => this._positionPopover());
    });
  }

  _positionPopover() {
    const pop = this.$('.popover');
    if (!pop || !this.open) return;

    if (!this._hasProgrammaticAnchor()) {
      pop.dataset.side = this.placement.split('-')[0];
      pop.style.top = '';
      pop.style.left = '';
      pop.style.right = '';
      pop.style.bottom = '';
      pop.style.transform = '';
      return;
    }

    const rect = this._getAnchorRect();
    if (!rect) return;

    pop.style.transform = '';
    pop.style.right = 'auto';
    pop.style.bottom = 'auto';

    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let placement = this.placement;

    /** @type {{ top: number, left: number }} */
    let pos = { top: 0, left: 0 };

    const place = (p) => {
      switch (p) {
        case 'top':
        case 'top-start':
          pos = { top: rect.top - ph - GAP, left: p === 'top' ? rect.left + rect.width / 2 - pw / 2 : rect.left };
          break;
        case 'top-end':
          pos = { top: rect.top - ph - GAP, left: rect.right - pw };
          break;
        case 'bottom':
        case 'bottom-start':
          pos = { top: rect.bottom + GAP, left: p === 'bottom' ? rect.left + rect.width / 2 - pw / 2 : rect.left };
          break;
        case 'bottom-end':
          pos = { top: rect.bottom + GAP, left: rect.right - pw };
          break;
        case 'left':
          pos = { top: rect.top + rect.height / 2 - ph / 2, left: rect.left - pw - GAP };
          break;
        case 'right':
          pos = { top: rect.top + rect.height / 2 - ph / 2, left: rect.right + GAP };
          break;
        default:
          pos = { top: rect.bottom + GAP, left: rect.left };
      }
    };

    place(placement);

    // Flip vertically if clipped
    if (pos.top + ph > vh - GAP && placement.startsWith('bottom')) {
      placement = placement.replace('bottom', 'top');
      place(placement);
    } else if (pos.top < GAP && placement.startsWith('top')) {
      placement = placement.replace('top', 'bottom');
      place(placement);
    }

    pos.left = Math.max(GAP, Math.min(pos.left, vw - pw - GAP));
    pos.top = Math.max(GAP, Math.min(pos.top, vh - ph - GAP));

    pop.style.top = `${pos.top}px`;
    pop.style.left = `${pos.left}px`;

    const side = placement.split('-')[0];
    pop.dataset.side = side;
    if (side === 'top' || side === 'bottom') {
      const center = rect.left + rect.width / 2;
      const x = Math.max(12, Math.min(center - pos.left, pw - 12));
      pop.style.setProperty('--vk-popover-arrow-x', `${x}px`);
    } else {
      const center = rect.top + rect.height / 2;
      const y = Math.max(12, Math.min(center - pos.top, ph - 12));
      pop.style.setProperty('--vk-popover-arrow-y', `${y}px`);
    }
  }

  _onTrigger = (e) => {
    if (this._hasProgrammaticAnchor()) return;
    if (e.target.closest('.popover')) return;
    this.open = !this.open;
    this.emit(this.open ? 'vk-open' : 'vk-close');
  };

  _onDocClick = (e) => {
    if (!this.open || !this.dismissible) return;
    const path = e.composedPath();
    if (path.includes(this)) return;
    this.open = false;
    this.emit('vk-close');
  };

  _onMouseEnter = () => {
    if (!this.open) { this.open = true; this.emit('vk-open'); }
  };

  _onMouseLeave = () => {
    if (this.open) { this.open = false; this.emit('vk-close'); }
  };

  _onFocusOut = (e) => {
    if (this.open && !this.contains(e.relatedTarget)) {
      this.open = false;
      this.emit('vk-close');
    }
  };

  _onKeydown = (e) => {
    if (e.key === 'Escape' && this.open) {
      this.open = false;
      this.emit('vk-close');
    }
  };

  _syncTrigger() {
    const trigger = this.$('.trigger');
    if (trigger) trigger.setAttribute('aria-expanded', this.open ? 'true' : 'false');
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div
        class="trigger"
        part="trigger"
        aria-haspopup="true"
        aria-expanded="${this.open ? 'true' : 'false'}"
        aria-controls="vk-popover-panel"
      ><slot name="trigger"><slot></slot></slot>
        <div class="popover" part="popover" id="vk-popover-panel" role="dialog">
          <slot name="content"></slot>
        </div>
      </div>
    `;
    const panel = this.$('.popover');
    const label = this.getAttribute('aria-label');
    if (panel && label) panel.setAttribute('aria-label', label);
    this._syncAnchorMode();
    if (this.open) this._schedulePosition();
  }
}

VkPopover.define();
