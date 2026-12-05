import { VkBase } from '@slopkit/core/vk-base.js';

const TONE_TOKENS = {
  info: 'var(--vk-color-info)',
  success: 'var(--vk-color-success)',
  warning: 'var(--vk-color-warning)',
  danger: 'var(--vk-color-danger)',
  primary: 'var(--vk-color-primary)',
};

const styles = `
  :host {
    position: fixed;
    z-index: 10000;
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-sm);
    pointer-events: none;
    max-width: 400px;
    width: 100%;
  }

  :host([position="top-right"])    { top: var(--vk-spacing-lg); right: var(--vk-spacing-lg); }
  :host([position="top-left"])     { top: var(--vk-spacing-lg); left: var(--vk-spacing-lg); }
  :host([position="bottom-right"]) { bottom: var(--vk-spacing-lg); right: var(--vk-spacing-lg); }
  :host([position="bottom-left"])  { bottom: var(--vk-spacing-lg); left: var(--vk-spacing-lg); }
  :host([position="top-center"])   { top: var(--vk-spacing-lg); left: 50%; transform: translateX(-50%); }
  :host([position="bottom-center"]){ bottom: var(--vk-spacing-lg); left: 50%; transform: translateX(-50%); }

  .toast {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: 0.7rem 1rem;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: inset 3px 0 0 0 var(--vk-tone, var(--vk-color-primary)), var(--vk-shadow-lg);
    color: var(--vk-color-text);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    line-height: 1.45;
    pointer-events: auto;
    animation: slideIn var(--vk-transition-slow) both;
  }

  .toast.dismissing {
    animation: slideOut var(--vk-duration-base) var(--vk-ease) forwards;
  }

  .dismiss {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.4rem;
    height: 1.4rem;
    border-radius: var(--vk-radius-sm);
    background: none;
    border: none;
    cursor: pointer;
    color: var(--vk-color-text-muted);
    font-size: 1.1rem;
    line-height: 1;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .dismiss:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .dismiss:focus-visible {
    color: var(--vk-color-text);
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(-8px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes slideOut {
    from { opacity: 1; transform: translateY(0); }
    to   { opacity: 0; transform: translateX(12px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .toast { animation: none; }
  }
`;

/**
 * @vk-component
 * Toast notification container. Call .show() on the element.
 * @category feedback
 * @attr position string values=top-right|top-left|bottom-right|bottom-left
 * @slot default - Main content
 * @event vk-show - { message, variant }
 * @event vk-dismiss - {}
 * @example <vk-toast id="toast"></vk-toast> <script> document.getElementById("toast").show("Done!", { variant: "success" }); </script>
 */
export class VkToast extends VkBase {
  static tag = 'vk-toast';
  static observedAttributes = ['position'];
  _timers = new Map();

  get position() { return this.getAttribute('position') || 'top-right'; }
  set position(v) { this.setAttribute('position', v); }

  connectedCallback() {
    super.connectedCallback();
    // The container itself is a polite live region; urgent toasts mark
    // themselves assertive individually via role="alert".
    if (!this.hasAttribute('role')) this.setAttribute('role', 'region');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Notifications');
    if (!this.hasAttribute('aria-live')) this.setAttribute('aria-live', 'polite');
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    for (const timer of this._timers.values()) clearTimeout(timer);
    this._timers.clear();
  }

  show(message, { duration = 3000, variant = 'info' } = {}) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    // role="alert" is implicitly assertive; danger toasts interrupt politely
    // queued ones so users hear failures promptly.
    toast.setAttribute('role', variant === 'danger' ? 'alert' : 'status');

    const text = document.createElement('span');
    text.className = 'message';
    text.setAttribute('part', 'message');
    text.textContent = message;
    toast.append(text);

    toast.style.setProperty('--vk-tone', TONE_TOKENS[variant] || TONE_TOKENS.info);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'dismiss';
    closeBtn.type = 'button';
    closeBtn.setAttribute('part', 'dismiss');
    closeBtn.setAttribute('aria-label', 'Dismiss');
    closeBtn.textContent = '\u00d7';
    closeBtn.addEventListener('click', () => this._dismiss(toast));
    toast.append(closeBtn);

    this._shadow.append(toast);
    this.emit('vk-show', { message, variant });

    if (duration > 0) {
      const timer = setTimeout(() => this._dismiss(toast), duration);
      this._timers.set(toast, timer);
    }

    return toast;
  }

  _dismiss(toast) {
    if (!toast || !toast.isConnected) return;
    if (this._timers.has(toast)) {
      clearTimeout(this._timers.get(toast));
      this._timers.delete(toast);
    }
    toast.classList.add('dismissing');
    // animationend may not fire if the animation is suppressed (reduced
    // motion / display change), so guarantee removal with a safety timeout.
    const remove = () => toast.remove();
    toast.addEventListener('animationend', remove, { once: true });
    setTimeout(remove, 400);
    this.emit('vk-dismiss');
  }

  render() {
    this._shadow.innerHTML = `<style>${styles}</style>`;
  }
}

VkToast.define();
