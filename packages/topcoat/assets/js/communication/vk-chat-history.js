import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-avatar.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 300px;
    font-family: var(--vk-font-family);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    overflow: hidden;
    box-shadow: var(--vk-shadow-xs);
  }

  :host([variant="elevated"]) {
    border-color: var(--vk-color-border);
    box-shadow: var(--vk-shadow-lg);
  }

  .header {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-bottom: 1px solid var(--vk-color-border);
    background: var(--vk-color-surface);
    flex-shrink: 0;
  }

  .info {
    flex: 1;
    min-width: 0;
  }

  .name {
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
    letter-spacing: var(--vk-tracking-snug);
    line-height: var(--vk-line-height-tight);
  }

  .presence {
    margin-top: var(--vk-spacing-2xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.4;
  }

  .messages {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: var(--vk-spacing-lg);
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-xs);
    background: var(--vk-color-surface-sunken);
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--vk-color-border-strong) transparent;
  }

  .messages::-webkit-scrollbar {
    width: 6px;
  }

  .messages::-webkit-scrollbar-track {
    background: transparent;
  }

  .messages::-webkit-scrollbar-thumb {
    background: var(--vk-color-border-strong);
    border-radius: var(--vk-radius-full);
  }

  .date-divider,
  ::slotted(.date-divider) {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-md);
    margin: var(--vk-spacing-md) 0;
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-muted);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
  }

  .date-divider::before,
  .date-divider::after,
  ::slotted(.date-divider)::before,
  ::slotted(.date-divider)::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--vk-color-border);
  }

  .input-area {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-top: 1px solid var(--vk-color-border);
    background: var(--vk-color-surface);
    flex-shrink: 0;
  }

  .input {
    flex: 1;
    min-width: 0;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    padding: 0.55rem 0.85rem;
    font: inherit;
    font-size: var(--vk-font-size-sm);
    letter-spacing: var(--vk-tracking-snug);
    outline: none;
    background: var(--vk-color-surface-alt);
    color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-inner);
    transition:
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      background var(--vk-transition-base);
  }

  .input:hover {
    border-color: var(--vk-color-border-strong);
  }

  .input:focus {
    border-color: var(--vk-color-primary);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-focus);
  }

  .input::placeholder {
    color: var(--vk-color-text-muted);
  }

  .send-btn {
    width: 38px;
    height: 38px;
    border-radius: var(--vk-radius-lg);
    border: none;
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: var(--vk-shadow-sm);
    transition:
      background var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      transform var(--vk-transition-fast);
  }

  .send-btn svg {
    width: 18px;
    height: 18px;
  }

  .send-btn:hover {
    background: var(--vk-color-primary-hover);
    box-shadow: var(--vk-shadow-md);
  }

  .send-btn:active {
    background: var(--vk-color-primary-active);
    transform: scale(0.96);
  }

  .send-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
  }

  :host([no-input]) .input-area { display: none; }
  :host([no-header]) .header { display: none; }
`;

/**
 * @vk-component
 * Full chat thread with header and input.
 * @category communication
 * @attr name string default=Chat
 * @attr presence string
 * @attr variant string values=outlined|elevated
 * @attr no-input boolean
 * @attr no-header boolean
 * @slot default - vk-chat-bubble children
 * @event vk-send - { text: string }
 * @example <vk-chat-history name="Team"> <vk-chat-bubble name="Ada">Hello</vk-chat-bubble> </vk-chat-history>
 */
export class VkChatHistory extends VkBase {
  static tag = 'vk-chat-history';
  static observedAttributes = ['name', 'presence', 'variant', 'no-input', 'no-header'];

  get name() { return this.getAttribute('name') || 'Chat'; }
  set name(v) { this.setAttribute('name', v); }

  get presence() { return this.getAttribute('presence') || ''; }
  set presence(v) { this.setAttribute('presence', v); }

  get variant() { return this.getAttribute('variant') || 'outlined'; }
  set variant(v) { this.setAttribute('variant', v); }

  get noInput() { return this.hasAttribute('no-input'); }
  set noInput(v) { this.toggleAttribute('no-input', v); }

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'region');
    if (!this.hasAttribute('aria-label')) {
      this.setAttribute('aria-label', `${this.name} conversation`);
    }
    super.connectedCallback();
    this._shadow.addEventListener('keydown', this);
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('keydown', this);
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    if (e.type === 'keydown' && e.key === 'Enter' && !e.shiftKey) {
      const input = e.target.closest('.input');
      if (input) {
        e.preventDefault();
        this._send(input);
      }
    }
    if (e.type === 'click') {
      const btn = e.target.closest('.send-btn');
      if (btn) {
        const input = this._shadow.querySelector('.input');
        this._send(input);
      }
    }
  }

  _send(input) {
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    this.emit('vk-send', { text });
    input.value = '';
  }

  scrollToBottom() {
    requestAnimationFrame(() => {
      const msgs = this._shadow.querySelector('.messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    });
  }

  render() {
    const prevInput = this._shadow.querySelector('.input');
    const draft = prevInput ? prevInput.value : '';

    const name = escapeHtml(this.name);
    const presence = escapeHtml(this.presence);
    const initial = escapeHtml(this.name.charAt(0));

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header">
        <slot name="avatar"><vk-avatar size="sm" initials="${initial}"></vk-avatar></slot>
        <div class="info">
          <div class="name" part="name">${name}</div>
          ${this.presence ? `<div class="presence" part="presence">${presence}</div>` : ''}
        </div>
      </div>
      <div class="messages" part="messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="Messages">
        <slot></slot>
      </div>
      <div class="input-area" part="input-area">
        <input class="input" part="input" type="text" placeholder="Type a message..." aria-label="Message input">
        <button class="send-btn" part="send-btn" type="button" aria-label="Send">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m22 2-7 20-4-9-9-4Z"/>
            <path d="M22 2 11 13"/>
          </svg>
        </button>
      </div>
    `;

    if (draft) {
      const input = this._shadow.querySelector('.input');
      if (input) input.value = draft;
    }
    this.scrollToBottom();
  }
}

VkChatHistory.define();
