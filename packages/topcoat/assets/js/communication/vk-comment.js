import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-avatar.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    color: var(--vk-color-text);
    --_avatar: var(--vk-comment-avatar-size, 1.375rem);
  }

  article { padding: var(--vk-spacing-md) 0 var(--vk-spacing-2xs); }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem var(--vk-spacing-sm);
    min-width: 0;
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-muted);
  }

  .avatar { flex: none; display: inline-flex; }
  .avatar vk-avatar,
  .avatar ::slotted([slot="avatar"]) {
    --vk-avatar-size: var(--_avatar);
    width: var(--_avatar);
    height: var(--_avatar);
  }
  .ghost {
    display: inline-grid;
    place-items: center;
    width: var(--_avatar);
    height: var(--_avatar);
    border-radius: 50%;
    border: 1px dashed var(--vk-color-border-strong);
    background: var(--vk-color-surface-alt);
    color: var(--vk-color-text-muted);
    font-size: 0.625rem;
    line-height: 1;
  }

  .author {
    min-width: 0;
    overflow-wrap: anywhere;
    color: var(--vk-color-text);
    font-weight: var(--vk-font-weight-semibold);
  }
  .author ::slotted(a) { color: inherit; text-decoration: none; }
  .author ::slotted(a:hover) { text-decoration: underline; }
  :host([deleted]) .author {
    color: var(--vk-color-text-muted);
    font-style: italic;
    font-weight: var(--vk-font-weight-medium);
  }

  .role-tag {
    padding: 0.1875rem 0.3125rem;
    border: 1px solid color-mix(in srgb, var(--vk-color-warning) 40%, transparent);
    border-radius: var(--vk-radius-xs);
    color: var(--vk-color-warning-text);
    font-family: var(--vk-font-mono);
    font-size: 0.6875rem;
    font-weight: var(--vk-font-weight-medium);
    line-height: 1;
  }

  .parent { display: inline-flex; align-items: center; gap: 0.25rem; }
  .parent vk-icon { --vk-icon-size: 0.875rem; }
  .parent[hidden] { display: none; }

  .time-link { color: inherit; text-decoration: none; }
  .time-link:hover { text-decoration: underline; }
  a:focus-visible, button:focus-visible {
    outline: 2px solid var(--vk-color-primary-text, color-mix(in oklab, var(--vk-color-primary) 40%, var(--vk-color-text)));
    outline-offset: 2px;
  }

  .body {
    margin: 0.375rem 0 0 var(--_vk-cb, 1.875rem);
    max-width: var(--vk-comment-max-width, 68ch);
    font-size: var(--vk-comment-font-size, 0.90625rem);
    line-height: 1.6;
    color: var(--vk-color-text-secondary);
    overflow-wrap: anywhere;
  }
  .removed { margin: 0; font-style: italic; color: var(--vk-color-text-muted); }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vk-spacing-2xs);
    margin: 0.375rem 0 0 var(--_vk-cb, 1.875rem);
    /* Buttons and links hang by their padding, so their labels sit near the text; plain text lines up with it. */
    --_vk-ch: 0.375rem;
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text-muted);
  }
  .actions:not(.has) { display: none; }
  .actions ::slotted(*) { --vk-button-min-height: var(--_vk-ct, 0); display: inline-flex; align-items: center; gap: var(--vk-spacing-2xs); flex-wrap: wrap; }

  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-height: var(--_vk-ct, 1.75rem);
    margin: 0 var(--_vk-ch) 0 calc(-1 * var(--_vk-ch));
    padding: 0 0.375rem;
    border: 0;
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-muted);
    font: inherit;
    cursor: pointer;
    transition: background-color var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .toggle:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .toggle vk-icon { --vk-icon-size: 0.875rem; }
  .toggle[hidden] { display: none; }

  .replies {
    margin-left: var(--_vk-cg, 0.6875rem);
    padding-left: var(--_vk-ci, 1.375rem);
    border-left: 1px solid var(--vk-color-border);
  }
  .replies:not(.has) { display: none; }
  .replies[hidden] { display: none; }
  /* Past max-indent: replies stay at this level (no extra indent). */
  :host([data-flat]) .replies {
    margin-left: 0;
    padding-left: 0;
    border-left: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .toggle { transition: none; }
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

function initialsOf(name) {
  return (name || '').replace(/^@/, '').trim().slice(0, 2) || '?';
}

/*
 * Body: slot the server-rendered (already sanitised) comment HTML into light
 * DOM; light-DOM styles for p, a, code, pre, blockquote, lists, img, … live
 * in slopkit-ui.css. Replies are child <vk-comment> elements placed after the
 * body and the actions element; on upgrade they get slot="replies".
 */

/**
 * @vk-component
 * One comment in a vk-comment-thread: avatar, author, role tag, time, edited, deleted-member and removed states, an actions row (score, Reply link) and nested replies as child vk-comment elements.
 * @category communication
 * @attr author string - Author display name (or use the author slot)
 * @attr avatar string - Avatar image URL; falls back to initials from author
 * @attr role-tag string - Role label next to the name, e.g. Admin (not `role`, which is ARIA)
 * @attr time string - Display time, e.g. 2 weeks ago
 * @attr datetime string - Machine-readable timestamp for the time element (ISO 8601)
 * @attr href string - Permalink to the comment; wraps the time
 * @attr edited boolean default=false - Shows "edited" after the time
 * @attr deleted boolean default=false - The author's account was deleted: shows a muted "Deleted member" (deleted-label) and a placeholder avatar; the body stays
 * @attr deleted-label string default=Deleted member - Author text for deleted members
 * @attr removed boolean default=false - The comment itself was removed: replaces the body with removed-label
 * @attr removed-label string default=This comment was removed - Text shown instead of a removed body
 * @attr collapsed boolean default=false - Hides the replies (when the thread is collapsible)
 * @slot default - Comment body: pre-sanitised HTML (p, a, code, pre, blockquote, lists, img)
 * @slot avatar - Custom avatar element
 * @slot author - Custom author markup, e.g. a profile link
 * @slot actions - Actions row, e.g. `<div slot="actions"><vk-score …></vk-score><a href="?reply=12">Reply</a></div>`
 * @slot replies - Nested vk-comment elements (assigned automatically to child vk-comment elements)
 * @event vk-toggle - { collapsed: boolean } when the replies toggle is used
 * @example <vk-comment author="slopkit" role-tag="Admin" time="12 days ago" datetime="2026-11-23" edited><p>Planned.</p><div slot="actions"><vk-button variant="ghost" size="sm" href="?reply=2">Reply</vk-button></div></vk-comment>
 */
export class VkComment extends VkBase {
  static tag = 'vk-comment';
  static observedAttributes = [
    'author', 'avatar', 'role-tag', 'time', 'datetime', 'href', 'edited',
    'deleted', 'deleted-label', 'removed', 'removed-label', 'collapsed',
  ];

  get collapsed() { return this.hasAttribute('collapsed'); }
  set collapsed(v) { this.toggleAttribute('collapsed', Boolean(v)); }

  /** 0 for top-level comments. */
  get depth() {
    let d = 0;
    for (let p = this.parentElement?.closest('vk-comment'); p; p = p.parentElement?.closest('vk-comment')) d++;
    return d;
  }

  get thread() { return this.closest('vk-comment-thread'); }

  get displayAuthor() {
    if (this.hasAttribute('deleted')) return this.getAttribute('deleted-label') || 'Deleted member';
    const slotted = [...this.children].find((el) => el.getAttribute('slot') === 'author');
    return (slotted?.textContent || this.getAttribute('author') || '').trim();
  }

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
    this._assignReplies();
    super.connectedCallback();
    if (!this._mo) {
      this._mo = new MutationObserver((records) => {
        if (records.some((r) => r.target === this && r.type === 'childList')) this._assignReplies();
        this.refresh();
      });
    }
    this._mo.observe(this, { childList: true, subtree: true });
  }

  disconnectedCallback() {
    this._mo?.disconnect();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.isConnected) return;
    if (name === 'collapsed') { this.refresh(); return; }
    this.render();
  }

  _assignReplies() {
    for (const el of this.children) {
      if (el.localName === 'vk-comment' && !el.hasAttribute('slot')) el.setAttribute('slot', 'replies');
    }
  }

  _slotted(name) {
    return [...this.children].some((el) => el.getAttribute('slot') === name);
  }

  /** Recompute depth, indent cap, counts and toggle state without re-rendering. */
  refresh() {
    if (!this._shadow.firstChild) return;
    const thread = this.thread;
    const rawMax = Number.parseInt(thread?.getAttribute('max-indent') ?? '3', 10);
    const maxIndent = Number.isFinite(rawMax) && rawMax >= 0 ? rawMax : 3;
    const depth = this.depth;
    this.setAttribute('aria-level', String(depth + 1));
    this.toggleAttribute('data-flat', depth >= maxIndent);

    const parentEl = this.parentElement?.closest('vk-comment');
    const parentLine = this.$('.parent');
    if (parentLine) {
      const showParent = Boolean(parentEl) && depth > maxIndent;
      parentLine.hidden = !showParent;
      if (showParent) this.$('.parent-name').textContent = parentEl.displayAuthor ?? parentEl.getAttribute('author') ?? '';
    }

    const direct = [...this.children].filter((el) => el.localName === 'vk-comment');
    const total = this.querySelectorAll('vk-comment').length;
    const collapsible = Boolean(thread?.hasAttribute('collapsible')) && direct.length > 0;
    const collapsed = collapsible && this.collapsed;

    const replies = this.$('.replies');
    replies.classList.toggle('has', direct.length > 0);
    replies.hidden = collapsed;

    const toggle = this.$('.toggle');
    toggle.hidden = !collapsible;
    toggle.setAttribute('aria-expanded', String(!collapsed));
    const noun = total === 1 ? 'reply' : 'replies';
    this.$('.toggle-label').textContent = `${collapsed ? 'Show' : 'Hide'} ${total} ${noun}`;
    const who = this.displayAuthor;
    toggle.setAttribute('aria-label', `${collapsed ? 'Show' : 'Hide'} ${total} ${noun}${who ? ` to ${who}` : ''}`);
    this.$('.toggle vk-icon').setAttribute('name', collapsed ? 'chevron_right' : 'chevron_down');

    this.$('.actions').classList.toggle('has', this._slotted('actions') || collapsible);
  }

  _onToggle = () => {
    this.collapsed = !this.collapsed;
    this.emit('vk-toggle', { collapsed: this.collapsed });
  };

  render() {
    const author = this.getAttribute('author') || '';
    const avatar = this.getAttribute('avatar') || '';
    const roleTag = this.getAttribute('role-tag') || '';
    const time = this.getAttribute('time') || '';
    const datetime = this.getAttribute('datetime') || '';
    const href = this.getAttribute('href') || '';
    const deleted = this.hasAttribute('deleted');
    const removed = this.hasAttribute('removed');

    const avatarHtml = deleted
      ? '<span class="ghost">&ndash;</span>'
      : `<slot name="avatar"><vk-avatar${avatar ? ` src="${escapeHtml(avatar)}" alt=""` : ''} initials="${escapeHtml(initialsOf(author))}"></vk-avatar></slot>`;
    const authorHtml = deleted
      ? escapeHtml(this.getAttribute('deleted-label') || 'Deleted member')
      : `<slot name="author">${escapeHtml(author)}</slot>`;
    const timeEl = time
      ? `<time${datetime ? ` datetime="${escapeHtml(datetime)}"` : ''}>${escapeHtml(time)}</time>`
      : '';
    const timeHtml = timeEl && href
      ? `<a class="time-link" part="time" href="${escapeHtml(href)}">${timeEl}</a>`
      : timeEl ? `<span part="time">${timeEl}</span>` : '';
    const bodyHtml = removed
      ? `<p class="removed">${escapeHtml(this.getAttribute('removed-label') || 'This comment was removed')}</p>`
      : '<slot></slot>';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <article part="comment" aria-labelledby="head">
        <div class="head" part="head">
          <span class="avatar" part="avatar" aria-hidden="true">${avatarHtml}</span>
          <span id="head" class="who">
            <span class="author" part="author">${authorHtml}</span>
          </span>
          ${roleTag ? `<span class="role-tag" part="role-tag">${escapeHtml(roleTag)}</span>` : ''}
          <span class="parent" part="parent" hidden><vk-icon name="corner_down_right" aria-hidden="true"></vk-icon><span class="sr-only">in reply to</span><span class="parent-name"></span></span>
          ${timeHtml}
          ${this.hasAttribute('edited') ? '<span part="edited">edited</span>' : ''}
        </div>
        <div class="body" part="body">${bodyHtml}</div>
        <div class="actions" part="actions">
          <slot name="actions"></slot>
          <button type="button" class="toggle" part="toggle" aria-controls="replies" aria-expanded="true" hidden>
            <vk-icon name="chevron_down" aria-hidden="true"></vk-icon><span class="toggle-label"></span>
          </button>
        </div>
      </article>
      <div class="replies" id="replies" part="replies" role="list"><slot name="replies"></slot></div>
    `;
    this.$('.toggle').addEventListener('click', this._onToggle);
    this.refresh();
  }
}

VkComment.define();
