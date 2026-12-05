import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex;
    align-items: flex-start;
    gap: var(--vk-spacing-sm);
    width: 100%;
    box-sizing: border-box;
    padding: 0.875rem 1rem 0.875rem 1.125rem;
    border-radius: var(--vk-radius-md);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    line-height: 1.55;
    border: 1px solid transparent;
    /* Accent bar drawn as an inset shadow so it can't clip content */
    box-shadow: inset 3px 0 0 0 var(--vk-accent, var(--vk-color-info));
  }

  :host([variant="info"]) {
    background: var(--vk-color-info-light);
    border-color: color-mix(in srgb, var(--vk-color-info) 30%, transparent);
    color: var(--vk-color-info-text);
    --vk-accent: var(--vk-color-info);
  }
  :host([variant="success"]) {
    background: var(--vk-color-success-light);
    border-color: color-mix(in srgb, var(--vk-color-success) 30%, transparent);
    color: var(--vk-color-success-text);
    --vk-accent: var(--vk-color-success);
  }
  :host([variant="warning"]) {
    background: var(--vk-color-warning-light);
    border-color: color-mix(in srgb, var(--vk-color-warning) 30%, transparent);
    color: var(--vk-color-warning-text);
    --vk-accent: var(--vk-color-warning);
  }
  :host([variant="danger"]) {
    background: var(--vk-color-danger-light);
    border-color: color-mix(in srgb, var(--vk-color-danger) 30%, transparent);
    color: var(--vk-color-danger-text);
    --vk-accent: var(--vk-color-danger);
  }

  .content { flex: 1; min-width: 0; }
  ::slotted(strong), ::slotted(b) { font-weight: var(--vk-font-weight-semibold); }
  .dismiss {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    margin: -2px -2px 0 0;
    border-radius: var(--vk-radius-sm);
    background: none;
    border: none;
    cursor: pointer;
    color: inherit;
    opacity: 0.7;
    line-height: 1;
    font-size: var(--vk-font-size-lg);
    transition: opacity var(--vk-transition-fast), background var(--vk-transition-fast);
  }
  .dismiss:hover { opacity: 1; background: color-mix(in srgb, currentColor 12%, transparent); }
  .dismiss:focus-visible {
    opacity: 1;
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }
`;

/**
 * @vk-component
 * Inline alert banner with semantic variants.
 * @category feedback
 * @attr variant string values=info|success|warning|danger default=info
 * @attr dismissible boolean
 * @slot default - Main content
 * @event vk-dismiss - {}
 * @example <vk-alert variant="success" dismissible>Saved successfully.</vk-alert>
 */
export class VkAlert extends VkBase {
  static tag = 'vk-alert';
  static observedAttributes = ['variant', 'dismissible'];

  get variant() { return this.getAttribute('variant') || 'info'; }
  set variant(v) { this.setAttribute('variant', v); }

  get dismissible() { return this.hasAttribute('dismissible'); }
  set dismissible(v) { this.toggleAttribute('dismissible', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    if (e.target.closest('.dismiss')) {
      this.emit('vk-dismiss');
      this.remove();
    }
  }

  /**
   * Map the visual variant to the appropriate live-region semantics.
   * danger/warning are urgent (assertive) -> role="alert".
   * info/success are advisory (polite) -> role="status".
   */
  _applyRole() {
    const assertive = this.variant === 'danger' || this.variant === 'warning';
    this.setAttribute('role', assertive ? 'alert' : 'status');
    this.setAttribute('aria-live', assertive ? 'assertive' : 'polite');
  }

  render() {
    this._applyRole();
    const dismissBtn = this.dismissible
      ? '<button class="dismiss" part="dismiss" type="button" aria-label="Dismiss">&times;</button>'
      : '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="content" part="content"><slot></slot></div>
      ${dismissBtn}
    `;
  }
}

VkAlert.define();
