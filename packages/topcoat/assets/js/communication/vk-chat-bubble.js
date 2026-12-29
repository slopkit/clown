import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-avatar.js';
import '@slopkit/typography/vk-text.js';

const styles = `
  :host {
    display: flex;
    gap: var(--vk-spacing-sm);
    max-width: 85%;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    margin-bottom: var(--vk-spacing-sm);
  }

  :host([side="right"]) {
    margin-left: auto;
    flex-direction: row-reverse;
  }

  .avatar {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
  }
  :host([size="sm"]) .avatar { width: 24px; height: 24px; }

  .body {
    display: flex;
    flex-direction: column;
  }

  .bubble {
    padding: 0.55rem 0.85rem;
    border-radius: var(--vk-radius-lg);
    border-top-left-radius: var(--vk-radius-xs);
    background: var(--vk-color-surface-alt);
    border: 1px solid var(--vk-color-border);
    color: var(--vk-color-text);
    line-height: 1.5;
    word-wrap: break-word;
    box-shadow: var(--vk-shadow-xs);
  }

  :host([side="right"]) .bubble {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    border-color: transparent;
    border-radius: var(--vk-radius-lg);
    border-top-left-radius: var(--vk-radius-lg);
    border-top-right-radius: var(--vk-radius-xs);
  }

  :host([variant="outlined"]) .bubble {
    background: transparent;
    border-color: var(--vk-color-border);
  }
  :host([variant="outlined"][side="right"]) .bubble {
    background: transparent;
    color: var(--vk-color-primary);
    border-color: var(--vk-color-primary);
  }

  .meta {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    margin-top: 2px;
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
  }
  :host([side="right"]) .meta { justify-content: flex-end; }

  .status {
    font-size: 10px;
  }
  .status.sent { color: var(--vk-color-text-muted); }
  .status.delivered { color: var(--vk-color-text-muted); }
  .status.read { color: var(--vk-color-primary); }

  .tail {
    position: relative;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;

const STATUS_LABELS = {
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Read',
};

/**
 * @vk-component
 * Individual chat message bubble.
 * @category communication
 * @attr side string values=left|right default=left
 * @attr name string
 * @attr time string
 * @attr status string values=sent|delivered|read
 * @attr variant string values=filled|outlined
 * @attr size string values=sm|md default=md - Avatar size
 * @slot default - Message text
 * @slot avatar - Custom avatar
 * @example <vk-chat-bubble name="Ada" time="9:02 AM">Hello!</vk-chat-bubble> <vk-chat-bubble side="right" status="read">Hi there</vk-chat-bubble>
 */
export class VkChatBubble extends VkBase {
  static tag = 'vk-chat-bubble';
  static observedAttributes = ['side', 'time', 'status', 'name', 'variant', 'size'];

  get side() { return this.getAttribute('side') || 'left'; }
  set side(v) { this.setAttribute('side', v); }

  get time() { return this.getAttribute('time') || ''; }
  set time(v) { this.setAttribute('time', v); }

  get status() { return this.getAttribute('status') || ''; }
  set status(v) { this.setAttribute('status', v); }

  get name() { return this.getAttribute('name') || ''; }
  set name(v) { this.setAttribute('name', v); }

  get variant() { return this.getAttribute('variant') || 'filled'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  connectedCallback() {
    super.connectedCallback();
    // A listitem outside a list is an ARIA error; only claim the role in one.
    if (!this.hasAttribute('role') && this.parentElement?.matches('ul, ol, [role="list"]')) {
      this.setAttribute('role', 'listitem');
    }
  }

  render() {
    const name = escapeHtml(this.name);
    const time = escapeHtml(this.time);
    const initial = escapeHtml((this.name || '?').charAt(0));

    const timeHtml = this.time ? `<span class="time">${time}</span>` : '';
    const statusIcon = this.status === 'read' ? '&#10003;&#10003;'
      : this.status === 'delivered' ? '&#10003;&#10003;'
      : this.status === 'sent' ? '&#10003;' : '';
    const statusLabel = STATUS_LABELS[this.status] || '';
    const statusHtml = statusIcon
      ? `<span class="status ${escapeHtml(this.status)}" part="status">` +
        `<span aria-hidden="true">${statusIcon}</span>` +
        `<span class="sr-only">${escapeHtml(statusLabel)}</span></span>`
      : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="avatar" part="avatar">
        <slot name="avatar">
          <vk-avatar size="sm" initials="${initial}"></vk-avatar>
        </slot>
      </div>
      <div class="body">
        ${this.name ? `<vk-text size="xs" color="muted" part="name">${name}</vk-text>` : ''}
        <div class="bubble" part="bubble"><slot></slot></div>
        <div class="meta" part="meta">${timeHtml}${statusHtml}</div>
      </div>
    `;
  }
}

VkChatBubble.define();
