import { VkBase } from '@slopkit/core/vk-base.js';
import { adoptLightStyles } from '@slopkit/core/vk-light-styles.js';
import { nextId } from '@slopkit/core/vk-form-control.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host { display: block; position: relative; }
  :host([hidden]) { display: none; }
  :host([data-sorting]) { user-select: none; -webkit-user-select: none; }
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

/*
 * The rows are author markup in light DOM (a <table>'s <tr>s or list items),
 * out of ::slotted() reach, so their drag states are styled here and adopted
 * into the host's root once.
 */
const lightStyles = `
  :where(vk-sortable) [data-sort-handle] {
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    width: 1.75rem;
    height: 1.75rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-muted);
    font: inherit;
    line-height: 1;
    vertical-align: middle;
    cursor: grab;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
    transition: color var(--vk-transition-fast), background-color var(--vk-transition-fast);
  }
  :where(vk-sortable) [data-sort-handle] vk-icon { pointer-events: none; }
  @media (hover: hover) and (pointer: fine) {
    :where(vk-sortable) [data-sort-handle]:hover {
      color: var(--vk-color-text);
      background: var(--vk-color-surface-hover);
    }
  }
  :where(vk-sortable) [data-sort-handle]:focus-visible {
    outline: none;
    color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-focus);
  }
  :where(vk-sortable) [data-sort-handle][aria-pressed="true"] {
    color: var(--vk-color-primary);
    background: var(--vk-color-primary-subtle);
  }
  :where(vk-sortable[data-sorting]) { cursor: grabbing; }
  :where(vk-sortable[data-sorting]) [data-sort-handle] { cursor: grabbing; }
  :where(vk-sortable) [data-sort-locked] [data-sort-handle],
  :where(vk-sortable[disabled]) [data-sort-handle] {
    cursor: default;
    opacity: 0.4;
  }
  :where(vk-sortable) [data-sort-lifted] {
    position: relative;
    z-index: 2;
    background: var(--vk-color-surface);
    outline: 1px solid var(--vk-color-primary);
    outline-offset: -1px;
    box-shadow: var(--vk-shadow-lg);
  }
  :where(vk-sortable) tr[data-sort-lifted] > :is(td, th) { background: var(--vk-color-surface); }
  :where(vk-sortable) [data-sort-fallback] { display: none; }
`;

const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]';

/**
 * @vk-component
 * Reorder rows by dragging a grip (mouse, pen or touch) or from the keyboard, and post the new order. Wraps light-DOM markup it does not move into Shadow DOM: a `<table>` (its `<tbody>` rows), a `<ul>`/`<ol>` (its items), or direct children. Put a hidden `<input name="order" value="id">` in each row and the order posts in DOM order with the enclosing form. Without JS, author-provided `<button name="move" value="id:up">` fallbacks marked `data-sort-fallback` let the server reorder; once defined they are hidden. Keyboard on a grip: Space/Enter picks up, ArrowUp/ArrowDown (Home/End) move, Space/Enter drops, Escape cancels; Alt+ArrowUp/ArrowDown moves directly. Moves are announced.
 * @category data-display
 * @attr items string - CSS selector for the rows (default: the first table's `tbody > tr`, else the first list's `li`, else direct children)
 * @attr auto-submit boolean - Submit the enclosing form after each completed move
 * @attr disabled boolean - Grips stop working
 * @attr label string - Word for one row in grip labels, e.g. "project" (default "row")
 * @slot default - The sortable markup. Per row: optional `[data-sort-handle]` (else a grip button is added to the `[data-sort-grip]` cell, or the first cell), `data-id` or a hidden input for the id, `data-label` for announcements, `data-sort-locked` to pin the row
 * @event vk-reorder - { order: string[], id: string, from: number, to: number } — a move was completed (0-based indexes)
 * @example <form method="post" action="/admin/projects/order"><vk-sortable label="project"><table><thead><tr><th></th><th>Project</th><th data-sort-fallback>Move</th></tr></thead><tbody><tr data-label="Clown"><td data-sort-grip><input type="hidden" name="order" value="clown"></td><td>Clown</td><td data-sort-fallback><button name="move" value="clown:down">Down</button></td></tr><tr data-label="Pot"><td data-sort-grip><input type="hidden" name="order" value="pot"></td><td>Pot</td><td data-sort-fallback><button name="move" value="pot:up">Up</button></td></tr></tbody></table></vk-sortable><button>Save order</button></form>
 */
export class VkSortable extends VkBase {
  static tag = 'vk-sortable';
  static observedAttributes = ['disabled'];

  get _uid() { return this.__uid || (this.__uid = nextId('vk-sortable')); }

  /** Rows in DOM order. */
  get items() {
    const sel = this.getAttribute('items');
    let list;
    if (sel) list = [...this.querySelectorAll(sel)];
    else {
      const table = this.querySelector('table');
      if (table) list = table.tBodies[0] ? [...table.tBodies[0].rows] : [];
      else {
        const ul = this.querySelector('ul, ol');
        list = ul ? [...ul.children].filter((el) => el.tagName === 'LI') : [...this.children].filter((el) => !el.hasAttribute('data-vk-gen'));
      }
    }
    const parent = list[0]?.parentElement;
    return list.filter((el) => el.parentElement === parent);
  }

  /** Current order of row ids. */
  get order() { return this.items.map((el) => this._idOf(el)); }

  connectedCallback() {
    adoptLightStyles(this, 'vk-sortable', lightStyles);
    super.connectedCallback();
    if (!this._init) {
      this._init = true;
      this.addEventListener('pointerdown', this);
      this.addEventListener('keydown', this);
      this.addEventListener('focusout', this);
      this.addEventListener('click', this);
    }
    this._enhance();
    this._observer = new MutationObserver(() => this._enhance());
    this._observer.observe(this, { childList: true, subtree: true });
  }

  disconnectedCallback() {
    this._observer?.disconnect();
    this._observer = null;
    this._endDrag(true);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'disabled') this._enhance();
  }

  _idOf(item) {
    if (item.dataset.id) return item.dataset.id;
    const hidden = item.querySelector('input[type="hidden"]');
    return hidden ? hidden.value : String(this.items.indexOf(item));
  }

  _labelOf(item) {
    if (item.dataset.label) return item.dataset.label;
    const el = item.querySelector('[data-sort-label], th, b, strong');
    const text = (el || item).textContent.replace(/\s+/g, ' ').trim();
    return text.length > 40 ? `${text.slice(0, 40)}…` : (text || this._idOf(item));
  }

  _handleOf(item) {
    return item.querySelector('[data-sort-handle]');
  }

  /** Add grips where missing and label them. Idempotent (runs on every mutation). */
  _enhance() {
    if (!this._instructions) {
      this._instructions = document.createElement('span');
      this._instructions.id = `${this._uid}-help`;
      this._instructions.hidden = true;
      this._instructions.setAttribute('data-vk-gen', '');
      this._instructions.textContent = 'Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel. Alt plus arrow keys moves directly.';
    }
    if (!this._instructions.isConnected) this.append(this._instructions);
    const word = this.getAttribute('label') || 'row';
    const disabled = this.hasAttribute('disabled');
    for (const item of this.items) {
      const locked = item.hasAttribute('data-sort-locked');
      let handle = this._handleOf(item);
      if (!handle && !locked) {
        handle = document.createElement('button');
        handle.type = 'button';
        handle.setAttribute('data-sort-handle', '');
        handle.setAttribute('data-vk-gen', '');
        handle.innerHTML = '<vk-icon name="grip_vertical" size="16"></vk-icon>';
        const cell = item.querySelector('[data-sort-grip]') || (item.tagName === 'TR' ? item.cells[0] : null) || item;
        cell.prepend(handle);
      }
      if (!handle) continue;
      if (!handle.matches(FOCUSABLE)) {
        handle.tabIndex = 0;
        handle.setAttribute('role', 'button');
      }
      const label = `Move ${word} ${this._labelOf(item)}`;
      if (handle.getAttribute('aria-label') !== label) handle.setAttribute('aria-label', label);
      if (handle.getAttribute('aria-describedby') !== this._instructions.id) handle.setAttribute('aria-describedby', this._instructions.id);
      const off = locked || disabled;
      if (off) handle.setAttribute('aria-disabled', 'true');
      else handle.removeAttribute('aria-disabled');
    }
  }

  _canMove(item) {
    return !this.hasAttribute('disabled') && !item.hasAttribute('data-sort-locked');
  }

  /** The row a move of `dir` would swap with (stops at locked rows). */
  _neighbor(item, dir) {
    const items = this.items;
    const n = items[items.indexOf(item) + dir];
    return n && !n.hasAttribute('data-sort-locked') ? n : null;
  }

  handleEvent(e) {
    switch (e.type) {
      case 'pointerdown': this._onPointerDown(e); break;
      case 'pointermove': this._onPointerMove(e); break;
      case 'pointerup': this._endDrag(false); break;
      case 'pointercancel': this._endDrag(true); break;
      case 'keydown': this._onKeydown(e); break;
      case 'focusout': this._onFocusOut(e); break;
      case 'click':
        // A grip never submits or follows anything.
        if (e.target.closest?.('[data-sort-handle]')) e.preventDefault();
        break;
      default: break;
    }
  }

  // ---- Pointer drag ----

  _onPointerDown(e) {
    const handle = e.target.closest?.('[data-sort-handle]');
    if (!handle || (e.pointerType === 'mouse' && e.button !== 0) || this._drag || this._grab) return;
    const item = this.items.find((el) => el.contains(handle));
    if (!item || !this._canMove(item)) return;
    e.preventDefault();
    handle.focus({ preventScroll: true });
    handle.setPointerCapture?.(e.pointerId);
    const rect = item.getBoundingClientRect();
    this._drag = {
      item, handle, pointerId: e.pointerId,
      grabOffset: e.clientY - rect.top,
      height: rect.height,
      from: this.items.indexOf(item),
      next: item.nextElementSibling,
      startY: e.clientY,
      lastY: e.clientY,
      moved: false,
    };
    item.style.transition = 'none';
    item.setAttribute('data-sort-lifted', '');
    this.setAttribute('data-sorting', '');
    handle.addEventListener('pointermove', this);
    handle.addEventListener('pointerup', this);
    handle.addEventListener('pointercancel', this);
  }

  _onPointerMove(e) {
    const d = this._drag;
    if (!d || e.pointerId !== d.pointerId) return;
    d.lastY = e.clientY;
    if (!d.moved && Math.abs(e.clientY - d.startY) > 3) d.moved = true;
    this._dragTo(e.clientY);
    this._autoScroll(e.clientY);
  }

  _dragTo(clientY) {
    const d = this._drag;
    if (!d) return;
    const { item } = d;
    const top = clientY - d.grabOffset;
    const center = top + d.height / 2;
    // Swap with neighbours whose midpoint the dragged row's centre crossed.
    for (let guard = 0; guard < 50; guard += 1) {
      const prev = this._neighbor(item, -1);
      const next = this._neighbor(item, 1);
      if (prev && center < this._mid(prev)) this._swap(item, prev, -1);
      else if (next && center > this._mid(next)) this._swap(item, next, 1);
      else break;
    }
    item.style.transform = '';
    const natural = item.getBoundingClientRect().top;
    item.style.transform = `translateY(${top - natural}px)`;
  }

  /** Midpoint in client coordinates, ignoring any in-flight FLIP transform. */
  _mid(el) {
    const r = el.getBoundingClientRect();
    const t = getComputedStyle(el).transform;
    const ty = t && t !== 'none' ? new DOMMatrixReadOnly(t).m42 : 0;
    return r.top - ty + r.height / 2;
  }

  _autoScroll(clientY) {
    const edge = 48;
    const h = window.innerHeight;
    const speed = clientY < edge ? -(edge - clientY) / 3 : clientY > h - edge ? (clientY - (h - edge)) / 3 : 0;
    this._scrollSpeed = speed;
    if (!speed || this._scrollRaf) return;
    const step = () => {
      if (!this._drag || !this._scrollSpeed) { this._scrollRaf = 0; return; }
      window.scrollBy(0, this._scrollSpeed);
      this._dragTo(this._drag.lastY);
      this._scrollRaf = requestAnimationFrame(step);
    };
    this._scrollRaf = requestAnimationFrame(step);
  }

  _endDrag(cancel) {
    const d = this._drag;
    if (!d) return;
    this._drag = null;
    this._scrollSpeed = 0;
    const { item, handle } = d;
    for (const t of ['pointermove', 'pointerup', 'pointercancel']) handle.removeEventListener(t, this);
    try { handle.releasePointerCapture?.(d.pointerId); } catch { /* already released */ }
    if (cancel) item.parentElement?.insertBefore(item, d.next);
    // Settle the lifted row into its slot.
    const offset = item.style.transform;
    item.style.transform = '';
    item.style.transition = 'none';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const settle = offset && !cancel && !reduced ? offset : '';
    if (settle) {
      item.style.transform = settle;
      item.getBoundingClientRect();
      item.style.transition = 'transform var(--vk-duration-fast, 150ms) var(--vk-ease-out, ease-out)';
      item.style.transform = '';
    }
    window.setTimeout(() => {
      item.style.transition = '';
      item.removeAttribute('data-sort-lifted');
    }, settle ? 200 : 0);
    this.removeAttribute('data-sorting');
    if (!cancel && d.moved) this._commit(item, d.from);
  }

  // ---- Keyboard ----

  _onKeydown(e) {
    const handle = e.target.closest?.('[data-sort-handle]');
    if (!handle) return;
    const item = this.items.find((el) => el.contains(handle));
    if (!item || !this._canMove(item) || this._drag) return;
    const g = this._grab;
    const key = e.key;

    if (!g) {
      if (key === ' ' || key === 'Enter') {
        e.preventDefault();
        this._grab = { item, handle, from: this.items.indexOf(item), next: item.nextElementSibling };
        handle.setAttribute('aria-pressed', 'true');
        item.setAttribute('data-sort-lifted', '');
        const items = this.items;
        this._announce(`${this._labelOf(item)} picked up, position ${items.indexOf(item) + 1} of ${items.length}. Use the arrow keys to move, Space to drop, Escape to cancel.`);
      } else if (e.altKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
        e.preventDefault();
        const from = this.items.indexOf(item);
        if (this._step(item, key === 'ArrowUp' ? -1 : 1, handle)) this._commit(item, from);
      }
      return;
    }

    if (g.item !== item) return;
    switch (key) {
      case 'ArrowUp':
      case 'ArrowDown': {
        e.preventDefault();
        if (this._step(item, key === 'ArrowUp' ? -1 : 1, handle)) {
          const items = this.items;
          this._announce(`${this._labelOf(item)}, position ${items.indexOf(item) + 1} of ${items.length}.`);
        }
        break;
      }
      case 'Home':
      case 'End': {
        e.preventDefault();
        const dir = key === 'Home' ? -1 : 1;
        let moved = false;
        while (this._step(item, dir, handle, true)) moved = true;
        if (moved) {
          handle.focus({ preventScroll: true });
          const items = this.items;
          this._announce(`${this._labelOf(item)}, position ${items.indexOf(item) + 1} of ${items.length}.`);
        }
        break;
      }
      case ' ':
      case 'Enter':
        e.preventDefault();
        this._drop(false);
        break;
      case 'Escape':
        e.preventDefault();
        this._drop(true);
        break;
      case 'Tab':
        this._drop(false);
        break;
      default:
        break;
    }
  }

  _onFocusOut(e) {
    const g = this._grab;
    if (!g || this._moving || e.target !== g.handle) return;
    if (e.relatedTarget && g.handle.contains(e.relatedTarget)) return;
    this._drop(false);
  }

  _drop(cancel) {
    const g = this._grab;
    if (!g) return;
    this._grab = null;
    g.handle.setAttribute('aria-pressed', 'false');
    g.item.removeAttribute('data-sort-lifted');
    if (cancel) {
      this._moving = true;
      g.item.parentElement?.insertBefore(g.item, g.next);
      this._moving = false;
      g.handle.focus({ preventScroll: true });
      const items = this.items;
      this._announce(`Move cancelled. ${this._labelOf(g.item)} is back at position ${items.indexOf(g.item) + 1} of ${items.length}.`);
      return;
    }
    this._commit(g.item, g.from);
  }

  /** Move one place; returns false at an end or a locked row. Animates the displaced row. */
  _step(item, dir, handle, quiet = false) {
    const other = this._neighbor(item, dir);
    if (!other) return false;
    this._swap(item, other, dir, true);
    if (!quiet) handle.focus({ preventScroll: true });
    item.scrollIntoView?.({ block: 'nearest' });
    return true;
  }

  /**
   * Swap `item` with its neighbour `other`. The neighbour is the node that
   * moves in the DOM, so focus inside `item` survives. FLIP-animates both.
   */
  _swap(item, other, dir, animateItem = false) {
    const before = new Map([[other, other.getBoundingClientRect().top]]);
    if (animateItem) before.set(item, item.getBoundingClientRect().top);
    this._moving = true;
    if (dir < 0) item.after(other);
    else item.before(other);
    this._moving = false;
    for (const [el, top] of before) this._flip(el, top);
  }

  _flip(el, oldTop) {
    const dy = oldTop - el.getBoundingClientRect().top;
    if (!dy || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.style.transition = 'none';
    el.style.transform = `translateY(${dy}px)`;
    el.getBoundingClientRect();
    el.style.transition = 'transform var(--vk-duration-fast, 150ms) var(--vk-ease-out, ease-out)';
    el.style.transform = '';
    clearTimeout(el.__vkFlip);
    el.__vkFlip = setTimeout(() => { el.style.transition = ''; }, 220);
  }

  _commit(item, from) {
    const items = this.items;
    const to = items.indexOf(item);
    if (to === from) {
      this._announce(`${this._labelOf(item)} dropped, position ${to + 1} of ${items.length}. Order unchanged.`);
      return;
    }
    this._announce(`Moved ${this._labelOf(item)} to position ${to + 1} of ${items.length}.`);
    this.emit('vk-reorder', { order: this.order, id: this._idOf(item), from, to });
    if (this.hasAttribute('auto-submit')) this.closest('form')?.requestSubmit?.();
  }

  _announce(text) {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = text; });
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
      <span class="live sr-only" aria-live="assertive" aria-atomic="true"></span>
    `;
  }
}

VkSortable.define();
