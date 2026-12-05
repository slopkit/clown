import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-avatar.js';
import '@slopkit/media/vk-icon.js';
import '@slopkit/communication/vk-reactions.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    color: var(--vk-color-text);
    --_avatar: var(--vk-room-message-avatar-size, 2rem);
  }

  .day {
    margin: var(--vk-spacing-md) 0 var(--vk-spacing-2xs);
    text-align: center;
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-muted);
  }

  article {
    display: grid;
    grid-template-columns: var(--_avatar) minmax(0, 1fr);
    column-gap: 0.75rem;
    padding: 0.625rem 0;
  }
  :host([continuation]) article { padding-top: 0; }

  .gutter {
    position: relative;
    min-width: 0;
  }
  .gutter vk-avatar,
  .gutter ::slotted([slot="avatar"]) {
    --vk-avatar-size: var(--_avatar);
    display: block;
    width: var(--_avatar);
    height: var(--_avatar);
  }
  :host([continuation]) .gutter .avatar { display: none; }

  /* Continuation rows show the time in the gutter on hover/focus. */
  .gutter-time {
    display: none;
    padding-top: 0.2rem;
    font-family: var(--vk-font-mono);
    font-size: 0.6875rem;
    line-height: 1.4;
    color: var(--vk-color-text-muted);
    text-align: center;
    white-space: nowrap;
  }
  :host([continuation]:hover) .gutter-time,
  :host([continuation]:focus-within) .gutter-time { display: block; }

  .main { min-width: 0; }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 var(--vk-spacing-sm);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-muted);
  }
  .author {
    color: var(--vk-color-text);
    font-size: var(--vk-font-size-base);
    font-weight: var(--vk-font-weight-semibold);
  }
  .author ::slotted(a) { color: inherit; text-decoration: none; }
  .author ::slotted(a:hover) { text-decoration: underline; }
  time { font-family: var(--vk-font-mono); font-size: var(--vk-font-size-xs); }
  .time-link { color: inherit; text-decoration: none; }
  .time-link:hover { text-decoration: underline; }
  .time-link:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }

  :host([continuation]) .head {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .reply {
    margin: var(--vk-spacing-2xs) 0 0.375rem;
    padding: 0.125rem 0 0.125rem 0.625rem;
    border-left: 2px solid var(--vk-color-border-strong);
    font-size: var(--vk-font-size-sm);
    line-height: 1.45;
    color: var(--vk-color-text-muted);
    overflow-wrap: anywhere;
  }
  .reply:not(.has) { display: none; }

  .body {
    margin-top: 0.125rem;
    font-size: var(--vk-room-message-font-size, 0.90625rem);
    line-height: 1.55;
    color: var(--vk-color-text-secondary);
    overflow-wrap: anywhere;
  }

  .edited {
    margin-top: 0.125rem;
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
  }

  .thread:not(.has) { display: none; }
  .thread { margin-top: 0.375rem; }
  .thread ::slotted(a) {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-primary);
    text-decoration: none;
  }
  .thread ::slotted(a:hover) { text-decoration: underline; }
  .thread ::slotted(a:focus-visible) {
    outline: 2px solid var(--vk-color-primary);
    outline-offset: 2px;
  }
  .thread-line { display: inline-flex; align-items: center; gap: 0.375rem; color: var(--vk-color-primary); }
  .thread-line vk-icon { --vk-icon-size: 0.875rem; flex: none; }

  .reactions:not(.has) { display: none; }
  .reactions { margin-top: 0.375rem; }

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

function initialsOf(name) {
  const clean = (name || '').replace(/^[@#]/, '').trim();
  return clean.slice(0, 2) || '?';
}

/*
 * Body content: slot the event's `formatted_body` HTML into the element's
 * light DOM as-is (it renders without JS and is not re-parsed). This element
 * does NOT sanitise — the server must already have run the Matrix HTML
 * allow-list (p, a, code, pre, blockquote, ul/ol/li, img, del, strong/em,
 * h1–h6, …) before rendering. Light-DOM styles for those tags live in
 * slopkit-ui.css; `<mx-reply>` fallbacks inside the body are hidden — put the
 * reply excerpt in `slot="reply"` instead.
 *
 * Day separators: set `day="Today"` on the first message of a new day; the
 * label is rendered above that message (no separate element needed).
 */

/**
 * @vk-component
 * Flat, read-only Matrix room message (avatar, name, time, formatted body, reply quote, thread link, reactions, edited, day separator); the body is the server's ALREADY-SANITISED formatted_body HTML in light DOM and is never sanitised again.
 * @category communication
 * @attr author string - Sender display name (or use the author slot)
 * @attr avatar string - Avatar image URL; falls back to initials from author
 * @attr time string - Display time, e.g. 16:20
 * @attr datetime string - Machine-readable timestamp for the time element (ISO 8601)
 * @attr href string - Permalink to the event; wraps the time
 * @attr day string - Day separator label rendered above this message, e.g. Today
 * @attr edited boolean default=false - Shows "(edited)" after the body
 * @attr continuation boolean default=false - Same sender as the previous message: hides avatar and name (still announced to screen readers); time shows in the gutter on hover
 * @slot default - Message body: pre-sanitised Matrix formatted_body HTML (p, a, code, pre, blockquote, ul/ol, img, del, strong/em, h1-h6); mx-reply is hidden
 * @slot avatar - Custom avatar element
 * @slot author - Custom author markup, e.g. a profile link
 * @slot reply - Reply quote, e.g. `<span slot="reply">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span>`
 * @slot thread - Thread link, e.g. `<a slot="thread" href="…">3 replies in thread</a>`
 * @slot reactions - A vk-reactions element
 * @example <vk-room-message author="kuba" time="14:52" datetime="2026-12-05T14:52:00Z" day="Today"><span slot="reply">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span><p>Does <code>pot clean</code> still need <code>--force</code>?</p><vk-reactions slot="reactions"><span data-count="2">👀</span></vk-reactions></vk-room-message>
 */
export class VkRoomMessage extends VkBase {
  static tag = 'vk-room-message';
  static observedAttributes = ['author', 'avatar', 'time', 'datetime', 'href', 'day', 'edited', 'continuation'];

  connectedCallback() {
    super.connectedCallback();
    if (!this._mo) this._mo = new MutationObserver(() => this._syncSlots());
    this._mo.observe(this, { childList: true });
  }

  disconnectedCallback() {
    this._mo?.disconnect();
  }

  _has(name) {
    return [...this.children].some((el) => el.getAttribute('slot') === name);
  }

  _syncSlots() {
    for (const name of ['reply', 'thread', 'reactions']) {
      this.$(`.${name}`)?.classList.toggle('has', this._has(name));
    }
  }

  render() {
    const author = this.getAttribute('author') || '';
    const avatar = this.getAttribute('avatar') || '';
    const time = this.getAttribute('time') || '';
    const datetime = this.getAttribute('datetime') || '';
    const href = this.getAttribute('href') || '';
    const day = this.getAttribute('day') || '';

    const timeEl = time
      ? `<time${datetime ? ` datetime="${escapeHtml(datetime)}"` : ''}>${escapeHtml(time)}</time>`
      : '';
    const timeHtml = timeEl && href
      ? `<a class="time-link" part="time" href="${escapeHtml(href)}">${timeEl}</a>`
      : timeEl ? `<span part="time">${timeEl}</span>` : '';
    const avatarHtml = avatar
      ? `<vk-avatar src="${escapeHtml(avatar)}" alt="" initials="${escapeHtml(initialsOf(author))}"></vk-avatar>`
      : `<vk-avatar initials="${escapeHtml(initialsOf(author))}"></vk-avatar>`;

    this._shadow.innerHTML = `
      <style>${styles}</style>
      ${day ? `<div class="day" part="day">${escapeHtml(day)}</div>` : ''}
      <article part="message" aria-labelledby="head">
        <div class="gutter">
          <div class="avatar" part="avatar" aria-hidden="true"><slot name="avatar">${avatarHtml}</slot></div>
          ${time ? `<div class="gutter-time" aria-hidden="true">${escapeHtml(time)}</div>` : ''}
        </div>
        <div class="main">
          <div class="head" id="head" part="head">
            <span class="author" part="author"><slot name="author">${escapeHtml(author)}</slot></span>
            ${timeHtml}
          </div>
          <div class="reply" part="reply"><slot name="reply"></slot></div>
          <div class="body" part="body"><slot></slot></div>
          ${this.hasAttribute('edited') ? '<div class="edited" part="edited">(edited)</div>' : ''}
          <div class="thread" part="thread"><span class="thread-line"><vk-icon name="message_square" aria-hidden="true"></vk-icon><slot name="thread"></slot></span></div>
          <div class="reactions" part="reactions"><slot name="reactions"></slot></div>
        </div>
      </article>
    `;
    this._syncSlots();
  }
}

VkRoomMessage.define();
