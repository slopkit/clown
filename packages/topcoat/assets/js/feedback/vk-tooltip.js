import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

let tooltipId = 0;

const styles = `
  :host {
    display: inline-block;
    position: relative;
    font-family: var(--vk-font-family);
  }

  .tooltip {
    position: absolute;
    z-index: 1000;
    padding: 0.35rem 0.6rem;
    background: var(--vk-neutral-900);
    color: var(--vk-neutral-50);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    border-radius: var(--vk-radius-md);
    box-shadow: var(--vk-shadow-lg);
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--vk-transition-fast), transform var(--vk-duration-fast) var(--vk-ease-out);
    line-height: 1.4;
  }
  [data-vk-theme="dark"] .tooltip { background: var(--vk-neutral-700); }

  /* Arrow */
  .tooltip::after {
    content: '';
    position: absolute;
    width: 7px;
    height: 7px;
    background: inherit;
    transform: rotate(45deg);
  }

  :host(:hover) .tooltip,
  :host([active]) .tooltip {
    opacity: 1;
  }

  /* Escape hides the tooltip even while hovered/focused until re-triggered */
  :host([dismissed]) .tooltip { opacity: 0; }

  :host([position="top"]) .tooltip {
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%) translateY(4px);
    margin-bottom: 7px;
  }
  :host([position="top"]:hover) .tooltip,
  :host([position="top"][active]) .tooltip { transform: translateX(-50%) translateY(0); }
  :host([position="top"]) .tooltip::after { bottom: -3px; left: 50%; margin-left: -3.5px; }

  :host([position="bottom"]) .tooltip {
    top: 100%;
    left: 50%;
    transform: translateX(-50%) translateY(-4px);
    margin-top: 7px;
  }
  :host([position="bottom"]:hover) .tooltip,
  :host([position="bottom"][active]) .tooltip { transform: translateX(-50%) translateY(0); }
  :host([position="bottom"]) .tooltip::after { top: -3px; left: 50%; margin-left: -3.5px; }

  :host([position="left"]) .tooltip {
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-right: 7px;
  }
  :host([position="left"]) .tooltip::after { right: -3px; top: 50%; margin-top: -3.5px; }

  :host([position="right"]) .tooltip {
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    margin-left: 7px;
  }
  :host([position="right"]) .tooltip::after { left: -3px; top: 50%; margin-top: -3.5px; }

  :host([size="sm"]) .tooltip { font-size: 0.625rem; }
  :host([size="lg"]) .tooltip { font-size: var(--vk-font-size-sm); padding: var(--vk-spacing-sm) var(--vk-spacing-md); }
`;

/**
 * @vk-component
 * Tooltip on hover and keyboard focus.
 * @category feedback
 * @attr label string - Tooltip text
 * @attr position string values=top|bottom|left|right
 * @attr size string values=sm|md|lg default=md
 * @attr text string
 * @slot default - Trigger element
 * @example <vk-tooltip label="Helpful tip" position="top"> <vk-button variant="ghost">Hover me</vk-button> </vk-tooltip>
 */
export class VkTooltip extends VkBase {
  static tag = 'vk-tooltip';
  static observedAttributes = ['position', 'size', 'label', 'text'];

  constructor() {
    super();
    this._tooltipId = `vk-tooltip-${++tooltipId}`;
    this._onFocusIn = this._onFocusIn.bind(this);
    this._onFocusOut = this._onFocusOut.bind(this);
    this._onPointerEnter = this._onPointerEnter.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  get position() { return this.getAttribute('position') || 'top'; }
  set position(v) { this.setAttribute('position', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get label() { return this.getAttribute('label') || this.getAttribute('text') || ''; }
  set label(v) { this.setAttribute('label', v); }

  connectedCallback() {
    // Reflect a default position so the CSS positioning rules apply.
    if (!this.hasAttribute('position')) this.setAttribute('position', 'top');
    super.connectedCallback();
    this.addEventListener('focusin', this._onFocusIn);
    this.addEventListener('focusout', this._onFocusOut);
    this.addEventListener('pointerenter', this._onPointerEnter);
    this.addEventListener('keydown', this._onKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('focusin', this._onFocusIn);
    this.removeEventListener('focusout', this._onFocusOut);
    this.removeEventListener('pointerenter', this._onPointerEnter);
    this.removeEventListener('keydown', this._onKeyDown);
  }

  _onFocusIn() {
    this.removeAttribute('dismissed');
    this.setAttribute('active', '');
  }

  _onFocusOut() {
    this.removeAttribute('active');
    this.removeAttribute('dismissed');
  }

  _onPointerEnter() {
    this.removeAttribute('dismissed');
  }

  _onKeyDown(e) {
    if (e.key === 'Escape' && (this.hasAttribute('active') || this.matches(':hover'))) {
      this.removeAttribute('active');
      this.setAttribute('dismissed', '');
    }
  }

  /** Point the slotted trigger at the tooltip for assistive tech. */
  _linkTrigger() {
    const trigger = this.querySelector(
      'a[href], button, input, select, textarea, [tabindex], [role]'
    ) || this.firstElementChild;
    if (trigger && !trigger.getAttribute('aria-describedby')) {
      trigger.setAttribute('aria-describedby', this._tooltipId);
    }
  }

  render() {
    const label = this.label;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
      <div class="tooltip" part="tooltip" id="${this._tooltipId}" role="tooltip">${escapeHtml(label)}</div>
    `;
    this._linkTrigger();
  }
}

VkTooltip.define();
