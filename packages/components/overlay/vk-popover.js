import { VkBase } from '../core/vk-base.js';

const styles = `
  :host {
    display: inline-block;
    position: relative;
  }

  .trigger {
    cursor: pointer;
  }

  .popover {
    position: absolute;
    z-index: 1000;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-lg);
    padding: var(--vk-spacing-md);
    min-width: 200px;
    display: none;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-secondary);
    line-height: var(--vk-line-height);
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

  :host([placement="bottom-start"]) .popover { top: 100%; left: 0; margin-top: 4px; }
  :host([placement="bottom"])       .popover { top: 100%; left: 50%; transform: translateX(-50%); margin-top: 4px; }
  :host([placement="bottom-end"])   .popover { top: 100%; right: 0; margin-top: 4px; }
  :host([placement="top-start"])    .popover { bottom: 100%; left: 0; margin-bottom: 4px; }
  :host([placement="top"])          .popover { bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 4px; }
  :host([placement="top-end"])      .popover { bottom: 100%; right: 0; margin-bottom: 4px; }
  :host([placement="left"])         .popover { right: 100%; top: 50%; transform: translateY(-50%); margin-right: 4px; }
  :host([placement="right"])        .popover { left: 100%; top: 50%; transform: translateY(-50%); margin-left: 4px; }
`;

/**
 * @vk-component
 * Floating popover anchored to trigger.
 * @category overlay
 * @attr open boolean
 * @attr placement string values=top|bottom|left|right
 * @attr trigger string values=click|hover
 * @slot default - Trigger
 * @slot content - Popover body
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-popover placement="bottom" trigger="click"> <vk-button slot="trigger">Menu</vk-button> <div slot="content">Popover content</div> </vk-popover>
 */
export class VkPopover extends VkBase {
  static tag = 'vk-popover';
  static observedAttributes = ['open', 'placement', 'trigger'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get placement() { return this.getAttribute('placement') || 'bottom-start'; }
  set placement(v) { this.setAttribute('placement', v); }

  get trigger() { return this.getAttribute('trigger') || 'click'; }
  set trigger(v) { this.setAttribute('trigger', v); }

  connectedCallback() {
    super.connectedCallback();
    if (this.trigger === 'hover') {
      this.addEventListener('mouseenter', this._onMouseEnter);
      this.addEventListener('mouseleave', this._onMouseLeave);
      this.addEventListener('focusin', this._onMouseEnter);
      this.addEventListener('focusout', this._onFocusOut);
    } else {
      this.addEventListener('click', this._onTrigger);
      document.addEventListener('click', this._onDocClick);
    }
    document.addEventListener('keydown', this._onKeydown);
    this._syncTrigger();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('mouseenter', this._onMouseEnter);
    this.removeEventListener('mouseleave', this._onMouseLeave);
    this.removeEventListener('focusin', this._onMouseEnter);
    this.removeEventListener('focusout', this._onFocusOut);
    this.removeEventListener('click', this._onTrigger);
    document.removeEventListener('click', this._onDocClick);
    document.removeEventListener('keydown', this._onKeydown);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'open' && oldVal !== newVal) this._syncTrigger();
  }

  _onTrigger = (e) => {
    if (e.target.closest('.popover')) return;
    this.open = !this.open;
    this.emit(this.open ? 'vk-open' : 'vk-close');
  };

  _onDocClick = (e) => {
    if (this.open && !this.contains(e.target)) {
      this.open = false;
      this.emit('vk-close');
    }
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
      const focusable = this.querySelector('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      (focusable || this).focus?.();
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
      ><slot name="trigger"><slot></slot></slot></div>
      <div class="popover" part="popover" id="vk-popover-panel" role="group">
        <slot name="content"></slot>
      </div>
    `;
  }
}

VkPopover.define();
