import { VkBase } from '@slopkit/core/vk-base.js';
import '@slopkit/communication/vk-comment.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    color: var(--vk-color-text);
    /* Private indent tokens read by nested vk-comment shadow styles. */
    --_vk-ci: var(--vk-comment-indent, 1.375rem);
    --_vk-cg: var(--vk-comment-guide-offset, 0.6875rem);
    --_vk-cb: 1.875rem; /* body offset: avatar + gap */
  }
  :host([data-compact]) {
    --_vk-ci: var(--vk-comment-indent-compact, 0.75rem);
    --_vk-cg: var(--vk-comment-guide-offset-compact, 0.25rem);
    --_vk-cb: 0rem;
    --_vk-ct: 2.75rem; /* touch target of the actions */
  }
  @media (pointer: coarse) {
    :host { --_vk-ct: 2.75rem; }
  }
`;

const parsePx = (value, fallback) => {
  const v = String(value || '').trim();
  const n = Number.parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  if (v.endsWith('rem') || v.endsWith('em')) {
    return n * (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
  }
  return n;
};

/*
 * Nesting: write replies as child <vk-comment> elements of their parent
 * comment, after its body and actions. Without JS the stylesheet indents
 * nested comments with guide lines (slopkit-ui.css); with JS each comment
 * computes its depth and stops indenting past `max-indent`, showing
 * "↳ parent author" instead so phones never overflow.
 *
 * Compact indents: when the thread is no wider than --vk-breakpoint-sm it
 * sets data-compact and switches to --vk-comment-indent-compact.
 */

/**
 * @vk-component
 * Nested comment thread: a list of vk-comment elements whose replies nest as child vk-comment elements, with guide lines, capped indent depth and optional collapsible reply subtrees.
 * @category communication
 * @attr max-indent number default=3 - Deepest level that still indents; deeper replies stay at that level and show which comment they answer
 * @attr collapsible boolean default=false - Comments with replies get a Hide/Show replies toggle
 * @attr label string default=Comments - Accessible name of the list
 * @slot default - vk-comment elements (top-level comments)
 * @css-var --vk-comment-indent - Reply indent (default 1.375rem)
 * @css-var --vk-comment-guide-offset - Guide line offset from the parent's left edge (default 0.6875rem)
 * @css-var --vk-comment-indent-compact - Reply indent when the thread is narrower than --vk-breakpoint-sm (default 0.75rem)
 * @example <vk-comment-thread collapsible><vk-comment author="jules_r" time="2 weeks ago"><p>Top-level comment.</p><vk-comment author="slopkit" role-tag="Admin" time="12 days ago" edited><p>A reply.</p></vk-comment></vk-comment></vk-comment-thread>
 */
export class VkCommentThread extends VkBase {
  static tag = 'vk-comment-thread';
  static observedAttributes = ['max-indent', 'collapsible', 'label'];

  get maxIndent() {
    const n = Number.parseInt(this.getAttribute('max-indent') ?? '3', 10);
    return Number.isFinite(n) && n >= 0 ? n : 3;
  }
  set maxIndent(v) { this.setAttribute('max-indent', String(v)); }

  get collapsible() { return this.hasAttribute('collapsible'); }
  set collapsible(v) { this.toggleAttribute('collapsible', Boolean(v)); }

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
    super.connectedCallback();
    if (!this._ro && typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this._syncCompact());
    }
    this._ro?.observe(this);
    this._syncCompact();
  }

  disconnectedCallback() {
    this._ro?.disconnect();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'label') this._syncLabel();
    else this._refreshComments();
  }

  _syncCompact() {
    const bp = parsePx(getComputedStyle(document.documentElement).getPropertyValue('--vk-breakpoint-sm'), 640);
    const width = this.clientWidth;
    if (!width) return;
    this.toggleAttribute('data-compact', width <= bp);
  }

  _syncLabel() {
    if (!this.isConnected) return;
    if (this.hasAttribute('label')) this.setAttribute('aria-label', this.getAttribute('label'));
    else if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Comments');
  }

  _refreshComments() {
    if (!this.isConnected) return;
    for (const c of this.querySelectorAll('vk-comment')) c.refresh?.();
  }

  render() {
    this._shadow.innerHTML = `<style>${styles}</style><slot></slot>`;
    this._syncLabel();
  }
}

VkCommentThread.define();
