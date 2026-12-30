import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { AnsiReader } from '@slopkit/core/vk-ansi.js';

const styles = `
  :host {
    display: flex; flex-direction: column; min-height: 0;
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); line-height: 1.5;
    color: var(--vk-color-text-secondary);
  }
  :host([hidden]) { display: none; }
  /* Dark in both schemes: programs choose their colours for a dark ground. */
  .out {
    flex: 0 1 auto; min-height: 4rem; max-height: var(--vk-output-max-height, none); box-sizing: border-box;
    overflow: auto; padding: 0.75rem 1rem; border-radius: var(--vk-radius-md);
    background: #0a0d14; color: #e9edf3;
    font-family: var(--vk-font-mono); font-size: var(--vk-output-font-size, 0.8125rem); line-height: 1.25rem;
    scrollbar-width: thin; scrollbar-color: #4a5468 transparent;
  }
  .out:focus-visible { outline: 2px solid #8b9bff; outline-offset: -4px; }
  .line { min-height: 1.25rem; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 4; }
  .empty { margin: 0; color: #a9b1c0; font-family: var(--vk-font-family); }
  .bold { font-weight: 700; }
  .red { color: #ff8a8f; } .green { color: #4ade80; } .yellow { color: #fbbf45; }
  .blue { color: #8fa3ff; } .magenta { color: #d8a1f0; } .cyan { color: #7cc8f8; }
  .foot { display: flex; flex-wrap: wrap; gap: 0.25rem 1rem; padding-top: 0.5rem; }
  .foot.bare { display: none; }
  .note { flex: 1 1 12rem; }
  .end {
    border: 0; padding: 0; background: none; color: inherit; font: inherit; cursor: pointer;
    text-decoration: underline; text-underline-offset: 3px; border-radius: var(--vk-radius-xs);
  }
  .end:hover { color: var(--vk-color-text); }
  .end:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  [hidden] { display: none; }
`;

/** Closer to the end than this counts as being there. */
const NEAR = 24;

/**
 * @vk-component
 * What a program writes, as it writes it: ANSI colours, progress bars that redraw their line, and a view that stays at the end until the reader scrolls up. Give it pieces with `write(string | Uint8Array)`; `clear()` starts again and `scrollToEnd()` goes back to the end.
 * @category feedback
 * @attr label string default=Output - Accessible name
 * @attr max-lines number default=5000 - Lines to keep; older ones are dropped
 * @attr empty string - What to say while there is no output
 * @slot default - Text to start with, for output that is already there
 * @slot note - A line under the output, such as the state of the connection
 * @slot actions - Links or buttons at the end of that line
 * @event vk-follow - { following: boolean } the reader left the end, or came back to it
 * @example <vk-output label="Build" empty="It has written nothing yet."></vk-output>
 */
export class VkOutput extends VkBase {
  static tag = 'vk-output';
  static observedAttributes = ['label', 'max-lines', 'empty'];

  constructor() {
    super();
    this._reader = null;
    this._frame = 0;
    /** Lines on the screen, counted from the first one ever read. */
    this._from = 0;
    this._to = 0;
    this._following = true;
  }

  /** Stays at the end as more is written. */
  get following() { return this._following; }
  /** Lines that `max-lines` dropped from the beginning. */
  get dropped() { return this._reader?.dropped ?? 0; }

  connectedCallback() {
    super.connectedCallback();
    if (!this._reader) {
      // Only text: what is in the named slots is not output.
      const text = [...this.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.data).join('');
      if (text.trim()) this.write(text.replace(/^\n/, ''));
    }
    this._draw();
  }

  disconnectedCallback() {
    cancelAnimationFrame(this._frame);
    this._frame = 0;
  }

  /** @param {string | Uint8Array} piece It can end anywhere, also in a colour or a letter. */
  write(piece) {
    this._reader ??= new AnsiReader(Number(this.getAttribute('max-lines')) || 5000);
    this._reader.push(piece);
    this._later();
  }

  clear() {
    this._reader = null;
    this._from = 0;
    this._to = 0;
    this.$('.lines')?.replaceChildren();
    this._follow(true);
    this._draw();
  }

  scrollToEnd() {
    this._follow(true);
    this._draw();
  }

  _later() {
    if (this.isConnected) this._frame ||= requestAnimationFrame(() => { this._frame = 0; this._draw(); });
  }

  _follow(on) {
    if (on === this._following) return;
    this._following = on;
    this._foot();
    this.emit('vk-follow', { following: on });
  }

  _lineHtml(line) {
    const spans = line.map((s) => {
      const names = [s.color, s.bold ? 'bold' : ''].filter(Boolean).join(' ');
      return names ? `<span class="${names}">${escapeHtml(s.text)}</span>` : escapeHtml(s.text);
    });
    return `<div class="line">${spans.join('')}</div>`;
  }

  /** Lines before the last one never change, so drawing goes on from there. */
  _draw() {
    const box = this.$('.lines');
    if (!box) return;
    const lines = this._reader?.lines ?? [];
    const dropped = this.dropped;
    for (; this._from < Math.min(dropped, this._to); this._from++) box.firstChild.remove();
    this._from = dropped;
    if (this._to > this._from) {
      box.lastChild.remove();
      this._to--;
    } else {
      this._to = this._from;
    }
    // The last line is only there once something is in it.
    const count = lines.length && !lines[lines.length - 1].length ? lines.length - 1 : lines.length;
    box.insertAdjacentHTML('beforeend', lines.slice(this._to - dropped, count).map(this._lineHtml).join(''));
    this._to = Math.max(this._to, dropped + count);
    this._foot();
    const out = this.$('.out');
    if (this._following) out.scrollTop = out.scrollHeight;
  }

  get _isEmpty() { return this._to === 0; }

  _foot() {
    const empty = this.$('.empty');
    if (!empty) return;
    empty.textContent = this.getAttribute('empty') || '';
    empty.hidden = !this._isEmpty || !empty.textContent;
    const end = this.$('.end');
    end.hidden = this._following || this._isEmpty;
    const slotted = [...this.$$('slot[name]')].some((s) => s.assignedNodes().length);
    this.$('.foot').classList.toggle('bare', !slotted && end.hidden);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this.$('.out')) return;
    if (name === 'label') this.$('.out').setAttribute('aria-label', newVal || 'Output');
    else if (name === 'max-lines') { if (this._reader) this._reader.most = Number(newVal) || 5000; }
    else this._foot();
  }

  render() {
    if (this.$('.out')) return;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="out" part="output" role="log" aria-live="off" aria-label="${escapeHtml(this.getAttribute('label') || 'Output')}" tabindex="0"><p class="empty"></p><div class="lines"></div></div>
      <div class="foot" part="foot"><span class="note"><slot name="note"></slot></span><button type="button" class="end">Go to the end</button><slot name="actions"></slot></div>
    `;
    const out = this.$('.out');
    out.addEventListener('scroll', () => this._follow(out.scrollHeight - out.scrollTop - out.clientHeight < NEAR), { passive: true });
    this.$('.end').addEventListener('click', () => {
      this.scrollToEnd();
      out.focus({ preventScroll: true });
    });
    this._shadow.addEventListener('slotchange', () => this._foot());
  }
}

VkOutput.define();
