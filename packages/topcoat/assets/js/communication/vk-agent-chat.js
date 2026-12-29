import { VkBase } from '@slopkit/core/vk-base.js';

/**
 * The sibling chat artifact, served at the site root (`/chat/`). The npm package
 * does not contain it, so the URL goes through a variable: bundlers resolve
 * `new URL('…', import.meta.url)` at build time and would fail on it.
 */
const moduleUrl = import.meta.url;
const DEFAULT_CHAT_ELEMENTS_URL = new URL('../chat/elements.js', moduleUrl).href;

let chatElementsPromise;

function loadChatElements() {
  // The page may bring its own copy, e.g. bundled from @slopkit/chat.
  if (customElements.get('slopkit-chat')) return Promise.resolve();
  if (!chatElementsPromise) {
    chatElementsPromise = import(
      /* webpackIgnore: true */ /* @vite-ignore */ VkAgentChat.chatElementsUrl
    ).catch((error) => {
      chatElementsPromise = undefined;
      throw error;
    });
  }
  return chatElementsPromise;
}

const styles = `
  :host {
    display: block;
    height: 100%;
    min-height: 0;
    font-family: var(--vk-font-family);
  }

  .frame {
    height: 100%;
    min-height: 0;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
    background: var(--vk-color-surface);
  }

  slopkit-chat {
    display: block;
    height: 100%;
    min-height: 0;
  }

  :host([data-chat-error]) .frame::after {
    content: 'Agent chat could not load (@slopkit/chat).';
    display: block;
    padding: var(--vk-spacing-md);
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }
`;

/**
 * @vk-component
 * Streaming agent chat that wraps the @slopkit/chat element.
 * @category communication
 * @attr disabled boolean - Disable the composer (no token / read-only view).
 * @attr readonly boolean - Alias for disabled.
 * @attr density string values=compact|comfortable - Composer spacing.
 * @event prompt - { text: string }
 * @event stop - {}
 * @event status - { status: string }
 * @example <vk-agent-chat style="height:360px;max-width:420px"></vk-agent-chat>
 */
export class VkAgentChat extends VkBase {
  static tag = 'vk-agent-chat';
  static observedAttributes = ['disabled', 'readonly', 'density'];
  static chatElementsUrl = DEFAULT_CHAT_ELEMENTS_URL;

  constructor() {
    super();
    this._source = undefined;
    this._chat = null;
  }

  get disabled() {
    return this.hasAttribute('disabled') || this.hasAttribute('readonly');
  }
  set disabled(value) {
    this.toggleAttribute('disabled', Boolean(value));
  }

  get density() {
    return this.getAttribute('density') || '';
  }
  set density(value) {
    if (value) this.setAttribute('density', value);
    else this.removeAttribute('density');
  }

  connectedCallback() {
    super.connectedCallback();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    this._sync();
  }

  /** Connect a `@slopkit/chat` ChatSource, e.g. `webSocketSource({ url })`. */
  connect(source) {
    this._source = source;
    void this._applySource();
  }

  setItems(items) {
    this._chat?.setItems?.(items);
  }

  appendUpdate(update) {
    this._chat?.appendUpdate?.(update);
  }

  clear() {
    this._chat?.clear?.();
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="frame" part="frame">
        <slopkit-chat part="chat"></slopkit-chat>
      </div>
    `;
    this._chat = this._shadow.querySelector('slopkit-chat');
    this._sync();
    void this._applySource();
  }

  _sync() {
    const chat = this._chat;
    if (!chat) return;
    chat.toggleAttribute('disabled', this.disabled);
    if (this.density) chat.setAttribute('density', this.density);
    else chat.removeAttribute('density');
  }

  async _applySource() {
    try {
      await loadChatElements();
      this.removeAttribute('data-chat-error');
    } catch {
      this.setAttribute('data-chat-error', '');
      return;
    }
    this._sync();
    const chat = this._chat ?? this._shadow.querySelector('slopkit-chat');
    if (chat && this._source !== undefined && typeof chat.connect === 'function') {
      chat.connect(this._source);
    }
  }
}

VkAgentChat.define();
