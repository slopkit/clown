import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { nativeChild } from '@slopkit/core/vk-form-control.js';

const ICONS = {
  arrow: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};

const svg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

/** Phone breakpoint: the vote shrinks, and `size="lg"` lays out as a row. */
const PHONE_ATTR = 'data-vk-bp-sm';

const styles = `
  :host {
    --vk-vote-width: 52px;
    --vk-vote-height: 56px;
    --vk-vote-count-size: 0.875rem;
    position: relative;
    display: inline-flex;
    flex: none;
    vertical-align: top;
    font-family: var(--vk-font-family);
    -webkit-tap-highlight-color: transparent;
  }
  :host([hidden]) { display: none; }
  :host([size="lg"]) {
    --vk-vote-width: 64px;
    --vk-vote-height: 68px;
    --vk-vote-count-size: var(--vk-font-size-lg);
  }
  :host([data-phone]:not([size="lg"])) {
    --vk-vote-width: 44px;
    --vk-vote-height: 52px;
  }

  .box {
    box-sizing: border-box;
    width: var(--vk-vote-width);
    min-height: var(--vk-vote-height);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface);
    color: var(--vk-color-text-secondary);
    transition:
      transform var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      background-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  :host([size="lg"][data-phone]) .box {
    flex-direction: row;
    width: auto;
    min-height: 44px;
    padding: 0 var(--vk-spacing-md, 16px);
    gap: 10px;
  }

  svg {
    display: block;
    width: 16px;
    height: 16px;
    transition: transform var(--vk-transition-fast);
  }

  .count {
    font-family: var(--vk-font-mono, ui-monospace, monospace);
    font-size: var(--vk-vote-count-size);
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--vk-color-text);
  }

  :host([voted]) .box {
    background: var(--vk-color-primary);
    border-color: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
  }
  :host([voted]) .count { color: var(--vk-color-on-primary); }

  :host([closed]) .box {
    background: transparent;
    border-style: dashed;
    color: var(--vk-color-text-muted);
  }
  :host([closed]) .count { color: var(--vk-color-text-muted); }

  @media (hover: hover) and (pointer: fine) {
    :host(:not([closed]):hover) .box { border-color: var(--vk-color-primary); transform: translateY(-1px); }
    :host(:not([closed]):hover) svg { transform: translateY(-2px); }
  }
  :host(:not([closed]):active) .box { transform: translateY(1px) scale(0.97); }

  :host([data-focus-visible]) .box { box-shadow: var(--vk-shadow-focus); }

  /* The real control (slotted native <button>/<a>, or a shadow fallback) covers
   * the box invisibly: it takes the clicks, focus and the accessible name. */
  .ctl, ::slotted(button), ::slotted(a) {
    position: absolute;
    inset: 0;
    z-index: 1;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: transparent;
    font-size: 0;
    opacity: 0;
    overflow: hidden;
    cursor: pointer;
  }
  :host([closed]) .ctl, :host([closed]) ::slotted(button), :host([closed]) ::slotted(a) { cursor: default; }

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

  @media (prefers-reduced-motion: reduce) {
    .box, svg { transition: none; }
    :host(:not([closed]):hover) .box, :host(:not([closed]):hover) svg, :host(:not([closed]):active) .box { transform: none; }
  }
`;

/**
 * @vk-component
 * Upvote for a suggestion: an arrow stacked over the vote count. Four states: not voted, voted (filled, `aria-pressed="true"`), closed (dashed, lock, not pressable) and guest (a link, e.g. to Sign in). Server-rendered first: slot a native `<button name="vote" value="up">` inside your `<form method="post">` (or an `<a href>` for guests) and it posts or navigates with JS off. With JS, clicking fires a cancellable `vk-vote` before the form submits; call `preventDefault()` to stop the post, and the element toggles optimistically (pressed + count) so you can `fetch()` instead. Set `voted` / `count` back if the request fails. The button's accessible name is `label` plus the count ("Vote for X, 37 votes").
 * @category forms
 * @attr count number default=0 - Vote count (falls back to the slotted control's text)
 * @attr voted boolean - The viewer has voted (filled, aria-pressed=true)
 * @attr closed boolean - Voting closed: dashed, lock icon, not pressable, count still shown
 * @attr href string - Guest mode without a slotted control: render a link (e.g. to Sign in) instead of a button
 * @attr size string values=md|lg default=md - lg for the Suggestion page; lays out as a row on a phone
 * @attr label string default=Vote - Accessible name before the count, e.g. "Vote for Dark theme"
 * @slot default - Native `<button name="vote" value="up">` (inside a form) or `<a href>` for guests; its text is the no-JS count
 * @event vk-vote - { voted: boolean, count: number } — cancellable, fired before the form submits; preventDefault() keeps the page and toggles optimistically
 * @css-var --vk-vote-width - Box width (default 52px, lg 64px)
 * @css-var --vk-vote-height - Box minimum height (default 56px, lg 68px)
 * @example <form method="post" action="/suggestions/12/vote"><vk-vote count="37" label="Vote for Dark theme"><button name="vote" value="up" aria-pressed="false">37</button></vk-vote></form>
 */
export class VkVote extends VkBase {
  static tag = 'vk-vote';
  static observedAttributes = ['count', 'voted', 'closed', 'href', 'size', 'label'];

  /** @type {HTMLButtonElement|HTMLAnchorElement|null} */
  _ctl = null;
  _native = null;
  _mo = null;

  get count() {
    const n = parseInt(this.getAttribute('count') ?? '', 10);
    if (Number.isFinite(n)) return n;
    const fromText = parseInt((this._native?.textContent || '').replace(/[^\d-]/g, ''), 10);
    return Number.isFinite(fromText) ? fromText : 0;
  }
  set count(v) { this.setAttribute('count', String(Math.max(0, Number(v) || 0))); }

  get voted() { return this.hasAttribute('voted'); }
  set voted(v) { this.toggleAttribute('voted', !!v); }

  get closed() { return this.hasAttribute('closed'); }
  set closed(v) { this.toggleAttribute('closed', !!v); }

  get label() { return this.getAttribute('label') || 'Vote'; }

  connectedCallback() {
    this._native = nativeChild(this, 'button, a');
    // Adopt server-rendered state from the native control.
    if (this._native) {
      if (!this.hasAttribute('voted') && this._native.getAttribute('aria-pressed') === 'true') this.voted = true;
      if (!this.hasAttribute('closed') && this._native.hasAttribute('disabled')) this.closed = true;
      if (!this.hasAttribute('count')) this.setAttribute('count', String(this.count));
    }
    super.connectedCallback();
    this.addEventListener('focusin', this._onFocusIn);
    this.addEventListener('focusout', this._onFocusOut);
    this._watchPhone();
  }

  disconnectedCallback() {
    this._ctl?.removeEventListener('click', this._onClick);
    this.removeEventListener('focusin', this._onFocusIn);
    this.removeEventListener('focusout', this._onFocusOut);
    this._mo?.disconnect();
    this._mo = null;
    super.disconnectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._ctl) return;
    if (name === 'href' && !this._native) { this.render(); return; }
    this._sync();
  }

  _watchPhone() {
    const root = document.documentElement;
    const apply = () => this.toggleAttribute('data-phone', root.hasAttribute(PHONE_ATTR));
    apply();
    this._mo = new MutationObserver(apply);
    this._mo.observe(root, { attributes: true, attributeFilter: [PHONE_ATTR] });
  }

  _onFocusIn = (e) => {
    let visible = true;
    try { visible = e.target.matches(':focus-visible'); } catch { /* old engines */ }
    this.toggleAttribute('data-focus-visible', visible);
  };

  _onFocusOut = () => this.removeAttribute('data-focus-visible');

  get _isLink() { return this._ctl?.tagName === 'A'; }

  _onClick = (e) => {
    if (this.closed) { e.preventDefault(); return; }
    if (this._isLink) return; // guest: follow the link
    const voted = !this.voted;
    const count = Math.max(0, this.count + (voted ? 1 : -1));
    const ev = new CustomEvent('vk-vote', {
      bubbles: true, composed: true, cancelable: true, detail: { voted, count },
    });
    const proceed = this.dispatchEvent(ev);
    const ctl = /** @type {HTMLButtonElement} */ (this._ctl);
    const submits = ctl.type === 'submit' && !!ctl.form;
    if (proceed && submits) return; // native form post carries name=value
    e.preventDefault();
    this.voted = voted;
    this.count = count;
    this._announce();
  };

  _countText(n = this.count) {
    return `${n} ${n === 1 ? 'vote' : 'votes'}`;
  }

  _announce() {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = this._countText(); });
  }

  _sync() {
    const ctl = this._ctl;
    if (!ctl) return;
    const closed = this.closed;
    const count = this.count;
    const icon = this.$('.icon');
    const want = closed ? 'lock' : 'arrow';
    if (icon && icon.dataset.icon !== want) {
      icon.dataset.icon = want;
      icon.innerHTML = svg(want);
    }
    const n = this.$('.count');
    if (n) n.textContent = String(count);

    let name = `${this.label}, ${this._countText(count)}`;
    if (closed) name += ', voting closed';
    ctl.setAttribute('aria-label', name);

    if (this._isLink) {
      ctl.removeAttribute('aria-pressed');
      if (closed) ctl.setAttribute('aria-disabled', 'true');
      else ctl.removeAttribute('aria-disabled');
    } else {
      /** @type {HTMLButtonElement} */ (ctl).disabled = closed;
      if (closed) ctl.removeAttribute('aria-pressed');
      else ctl.setAttribute('aria-pressed', this.voted ? 'true' : 'false');
    }
  }

  render() {
    this._ctl?.removeEventListener('click', this._onClick);
    const href = this.getAttribute('href');
    let own = '';
    if (!this._native) {
      own = href != null
        ? `<a class="ctl" part="control" href="${escapeHtml(href)}"></a>`
        : '<button class="ctl" part="control" type="button"></button>';
    }
    const icon = this.closed ? 'lock' : 'arrow';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <span class="box" part="box">
        <span class="icon" data-icon="${icon}">${svg(icon)}</span>
        <span class="count" part="count">${this.count}</span>
      </span>
      ${own}<slot></slot>
      <span class="live sr-only" aria-live="polite"></span>
    `;
    this._ctl = this._native || this.$('.ctl');
    this._ctl.addEventListener('click', this._onClick);
    this._sync();
  }
}

VkVote.define();
