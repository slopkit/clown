import { VkBase } from '@slopkit/core/vk-base.js';

const ICONS = {
  up: '<path d="M18 15l-6-6-6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
};

const svg = (dir) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[dir]}</svg>`;

const WEIGHT = { up: 1, down: -1 };

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
    margin-inline: calc(-1 * var(--_vk-ch, 0rem)) var(--_vk-ch, 0rem); /* set by vk-comment's actions row */
    font-family: var(--vk-font-family);
    -webkit-tap-highlight-color: transparent;
  }
  :host([hidden]) { display: none; }

  .score {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .cell {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: var(--vk-radius-xs, var(--vk-radius-sm));
    color: var(--vk-color-text-muted);
    transition:
      color var(--vk-transition-fast),
      background-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  .cell svg { display: block; width: 18px; height: 18px; }

  .cell[data-pressed].up { color: var(--vk-color-primary); }
  .cell[data-pressed].down { color: var(--vk-color-danger-text, var(--vk-color-danger)); }

  @media (hover: hover) and (pointer: fine) {
    .cell:not([data-disabled]):hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
    .cell[data-pressed].up:hover { color: var(--vk-color-primary); }
    .cell[data-pressed].down:hover { color: var(--vk-color-danger-text, var(--vk-color-danger)); }
  }
  .cell[data-focus-visible] { box-shadow: var(--vk-shadow-focus); }
  .cell[data-disabled] { opacity: 0.5; }

  .n {
    min-width: 2ch;
    text-align: center;
    font-family: var(--vk-font-mono, ui-monospace, monospace);
    font-size: 0.78rem;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--vk-color-text-secondary);
  }

  /* The real buttons (slotted native, or shadow fallbacks) cover each cell
   * invisibly: they take clicks, focus and the accessible name. */
  .ctl, ::slotted(button) {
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
  .ctl:disabled, ::slotted(button:disabled) { cursor: default; }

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
    .cell { transition: none; }
  }
`;

/**
 * @vk-component
 * Up/down score for a comment: up button, score, down button. At most one is pressed; pressing the pressed one revokes it; the down state uses the danger colour. Server-rendered first: put two native `<button name="score">` in light DOM with `slot="up"` / `slot="down"` inside your `<form method="post">`, so it posts with JS off. Recommended values: render the pressed button with the revoke value (`value="none"`) and the other with its direction (`up` / `down`), and `aria-pressed` on each. With JS, a click fires a cancellable `vk-score` first; `preventDefault()` stops the post and updates the score optimistically so you can `fetch()` instead.
 * @category forms
 * @attr score number default=0 - Current score (can be negative)
 * @attr value string values=up|down - The viewer's vote; absent when none (read from the buttons' aria-pressed if not set)
 * @attr label string - Accessible name of the group, default "Comment score" (the score is appended)
 * @attr label-up string - Accessible name of the up button (else its aria-label or text, else "Vote up")
 * @attr label-down string - Accessible name of the down button (else its aria-label or text, else "Vote down")
 * @attr disabled boolean - Not pressable (e.g. your own comment)
 * @slot up - Native `<button name="score" value="up|none" aria-pressed>`
 * @slot down - Native `<button name="score" value="down|none" aria-pressed>`
 * @event vk-score - { value: "up"|"down"|null, score: number } — cancellable, fired before the form submits; preventDefault() keeps the page and updates optimistically
 * @example <form method="post" action="/comments/5/score"><vk-score score="14" value="up"><button slot="up" name="score" value="none" aria-pressed="true">Vote up</button><button slot="down" name="score" value="down" aria-pressed="false">Vote down</button></vk-score></form>
 */
export class VkScore extends VkBase {
  static tag = 'vk-score';
  static observedAttributes = ['score', 'value', 'label', 'label-up', 'label-down', 'disabled'];

  /** @type {{up: HTMLButtonElement|null, down: HTMLButtonElement|null}} */
  _native = { up: null, down: null };
  /** @type {{up: HTMLButtonElement|null, down: HTMLButtonElement|null}} */
  _ctl = { up: null, down: null };

  constructor() {
    super();
    this._internals = this.attachInternals?.() ?? null;
    if (this._internals) this._internals.role = 'group';
  }

  get score() {
    const n = parseInt(this.getAttribute('score') ?? '', 10);
    return Number.isFinite(n) ? n : 0;
  }
  set score(v) { this.setAttribute('score', String(Math.trunc(Number(v) || 0))); }

  /** @returns {'up'|'down'|null} */
  get value() {
    const v = this.getAttribute('value');
    return v === 'up' || v === 'down' ? v : null;
  }
  set value(v) {
    if (v === 'up' || v === 'down') this.setAttribute('value', v);
    else this.removeAttribute('value');
  }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', !!v); }

  connectedCallback() {
    this._findNative();
    if (!this.hasAttribute('value')) {
      if (this._native.up?.getAttribute('aria-pressed') === 'true') this.setAttribute('value', 'up');
      else if (this._native.down?.getAttribute('aria-pressed') === 'true') this.setAttribute('value', 'down');
    }
    super.connectedCallback();
    this.addEventListener('focusin', this._onFocusIn);
    this.addEventListener('focusout', this._onFocusOut);
  }

  disconnectedCallback() {
    this._unwire();
    this.removeEventListener('focusin', this._onFocusIn);
    this.removeEventListener('focusout', this._onFocusOut);
    super.disconnectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._ctl.up) return;
    this._sync();
  }

  _findNative() {
    const buttons = [...this.children].filter((el) => el.tagName === 'BUTTON');
    let up = buttons.find((b) => b.slot === 'up') || null;
    let down = buttons.find((b) => b.slot === 'down') || null;
    // Convenience: two unslotted buttons are up then down.
    const rest = buttons.filter((b) => b !== up && b !== down && !b.slot);
    if (!up && rest.length) { up = rest.shift(); up.slot = 'up'; }
    if (!down && rest.length) { down = rest.shift(); down.slot = 'down'; }
    this._native = { up, down };
  }

  _dirOf(target) {
    if (target === this._ctl.up) return 'up';
    if (target === this._ctl.down) return 'down';
    return null;
  }

  _onFocusIn = (e) => {
    const dir = this._dirOf(e.target);
    if (!dir) return;
    let visible = true;
    try { visible = e.target.matches(':focus-visible'); } catch { /* old engines */ }
    this.$(`.cell.${dir}`)?.toggleAttribute('data-focus-visible', visible);
  };

  _onFocusOut = () => {
    this.$$('.cell').forEach((c) => c.removeAttribute('data-focus-visible'));
  };

  _onClick = (e) => {
    const dir = this._dirOf(e.currentTarget);
    if (!dir || this.disabled) { e.preventDefault(); return; }
    const prev = this.value;
    const value = prev === dir ? null : dir;
    const score = this.score - (WEIGHT[prev] || 0) + (WEIGHT[value] || 0);
    const ev = new CustomEvent('vk-score', {
      bubbles: true, composed: true, cancelable: true, detail: { value, score },
    });
    const proceed = this.dispatchEvent(ev);
    const btn = /** @type {HTMLButtonElement} */ (e.currentTarget);
    const submits = btn.type === 'submit' && !!btn.form;
    if (proceed && submits) return; // native form post carries name=value
    e.preventDefault();
    this.value = value;
    this.score = score;
    this._announce();
  };

  _scoreText(n = this.score) {
    return `score ${n < 0 ? '−' : ''}${Math.abs(n)}`;
  }

  _announce() {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => {
      const v = this.value;
      const state = v === 'up' ? 'voted up' : v === 'down' ? 'voted down' : 'vote removed';
      live.textContent = `${this._scoreText()}, ${state}`;
    });
  }

  _sync() {
    const value = this.value;
    const disabled = this.disabled;
    const n = this.$('.n');
    if (n) n.textContent = this.score < 0 ? `−${Math.abs(this.score)}` : String(this.score);
    const group = `${this.getAttribute('label') || 'Comment score'}, ${this._scoreText()}`;
    if (this._internals) this._internals.ariaLabel = group;
    else this.setAttribute('aria-label', group);

    for (const dir of ['up', 'down']) {
      const btn = this._ctl[dir];
      const cell = this.$(`.cell.${dir}`);
      if (!btn) continue;
      const pressed = value === dir;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      btn.disabled = disabled;
      const own = this.getAttribute(`label-${dir}`);
      if (own) btn.setAttribute('aria-label', own);
      else if (!btn.hasAttribute('aria-label') && !btn.textContent.trim()) {
        btn.setAttribute('aria-label', dir === 'up' ? 'Vote up' : 'Vote down');
      }
      cell?.toggleAttribute('data-pressed', pressed);
      cell?.toggleAttribute('data-disabled', disabled);
    }
  }

  _unwire() {
    this._ctl.up?.removeEventListener('click', this._onClick);
    this._ctl.down?.removeEventListener('click', this._onClick);
  }

  render() {
    this._unwire();
    const cell = (dir) => `
      <span class="cell ${dir}" part="${dir}">${svg(dir)}${this._native[dir]
        ? `<slot name="${dir}"></slot>`
        : `<button class="ctl" type="button" data-dir="${dir}"></button>`}</span>`;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <span class="score">${cell('up')}<span class="n" part="count" aria-hidden="true"></span>${cell('down')}</span>
      <span class="live sr-only" aria-live="polite"></span>
    `;
    this._ctl = {
      up: this._native.up || this.$('.ctl[data-dir="up"]'),
      down: this._native.down || this.$('.ctl[data-dir="down"]'),
    };
    this._ctl.up.addEventListener('click', this._onClick);
    this._ctl.down.addEventListener('click', this._onClick);
    this._sync();
  }
}

VkScore.define();
