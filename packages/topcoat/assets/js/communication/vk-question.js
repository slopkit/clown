import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { CHECK, lineIcon } from '@slopkit/core/vk-line-icons.js';
import '@slopkit/forms/vk-button.js';

const styles = `
  :host {
    --_tone: var(--vk-state-waiting, var(--vk-color-primary));
    --_tone-text: var(--vk-state-waiting-text, var(--vk-color-on-primary));
    display: block; container-type: inline-size; color: var(--vk-color-text);
    font-family: var(--vk-font-family); font-size: 0.875rem; line-height: 1.5;
  }
  :host([hidden]) { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  svg { display: block; }
  :focus-visible { outline: 2px solid var(--_tone); outline-offset: 2px; }
  section { background: var(--vk-question-bg, var(--vk-color-surface)); border: 2px solid var(--_tone); border-radius: var(--vk-radius-md); overflow: clip; }
  .lead { display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: var(--_tone); color: var(--_tone-text); font-weight: 500; }
  :host([quiet]) section { border-color: var(--vk-color-text-secondary); }
  :host([quiet]) .lead { background: var(--vk-color-surface-alt); color: var(--vk-color-text); }
  .body { padding: 16px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  h2 { margin: 0; font-size: 1.125rem; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; text-wrap: balance; }
  .options { display: grid; border-top: 1px solid var(--vk-color-border); }
  .option {
    display: grid; grid-template-columns: 20px 1fr; gap: 12px; align-items: start; width: 100%; padding: 10px 0;
    border: 0; border-bottom: 1px solid var(--vk-color-border); background: none; color: inherit;
    font: inherit; text-align: left; cursor: pointer;
  }
  .option[aria-disabled="true"] { cursor: default; }
  .option b { display: block; font-weight: 500; }
  .option small { display: block; font-size: 0.8125rem; color: var(--vk-color-text-secondary); }
  .hint { color: var(--vk-color-text-muted); font-weight: 400; }
  .dot { width: 18px; height: 18px; margin-top: 1px; border: 1.5px solid var(--vk-color-border-strong); border-radius: 50%; display: grid; place-items: center; }
  .dot svg { visibility: hidden; }
  .option:not([aria-disabled="true"]):hover .dot { border-color: var(--_tone); }
  .option[aria-checked="true"] .dot { background: var(--_tone); border-color: var(--_tone); color: var(--_tone-text); }
  .option[aria-checked="true"] .dot svg { visibility: visible; }
  .act { display: flex; gap: 8px; align-items: center; }
  .act input {
    flex: 1; min-width: 0; height: 40px; padding: 8px 10px; color: inherit; font: inherit; caret-color: var(--_tone);
    background: var(--vk-question-bg, var(--vk-color-surface)); border: 1px solid var(--vk-color-border-strong); border-radius: var(--vk-radius-sm);
  }
  .act input::placeholder { color: var(--vk-color-text-muted); opacity: 1; }
  .act input:focus { outline: 2px solid var(--_tone); outline-offset: -1px; }
  .act vk-button { --vk-color-primary: var(--_tone); --vk-color-on-primary: var(--_tone-text); }
  [hidden] { display: none !important; }
  @container (max-width: 28.75rem) {
    .act { flex-direction: column; align-items: stretch; }
    .act input { flex: none; }
  }
`;

const json = (text) => { try { return JSON.parse(text || '[]'); } catch { return []; } };

/**
 * @vk-component
 * One question that waits for a person: what an agent or a process wants to know, the answers to choose from, and room for a note. The arrow keys move through the answers and Enter in the note sends. It only emits events; set `pending` while the answer is on its way. `options` is also a property that takes an array, and `reset()` forgets the choice and the note.
 * @category communication
 * @attr heading string - The question
 * @attr options string - JSON [{ value, label, detail, hint }]. `hint` follows the label in brackets, such as "recommended"
 * @attr value string - The chosen option. Set it to propose one
 * @attr free boolean - A note alone is an answer too, and a choice can be taken back. Without options it always is
 * @attr note-label string - Name of the text field, by default "Add a note (optional)", or "Your answer" without options
 * @attr submit-label string default=Answer
 * @attr pending boolean - The answer is on its way
 * @attr readonly boolean - The reader may see the question, but not answer it
 * @attr quiet boolean - Waits for somebody else, so it does not stand out
 * @attr label string - Accessible name, by default the heading
 * @slot lead - The coloured line at the top: who asks whom
 * @slot default - What one has to know to answer
 * @slot foot - Replaces the text field and the button when `readonly`
 * @event vk-answer - { value: string, note: string } value is empty when the note is the answer
 * @event vk-change - { value: string }
 * @example <vk-question heading="Which database?" value="postgres" options='[{"value":"postgres","label":"PostgreSQL","detail":"Runs here already.","hint":"recommended"},{"value":"sqlite","label":"SQLite"}]'><span slot="lead">The planner asks you</span></vk-question>
 */
export class VkQuestion extends VkBase {
  static tag = 'vk-question';
  static observedAttributes = ['heading', 'options', 'value', 'free', 'note-label', 'submit-label', 'pending', 'readonly', 'label'];

  constructor() {
    super();
    this._options = [];
    this._value = '';
  }

  /** @returns {{ value: string, label: string, detail?: string, hint?: string }[]} */
  get options() { return this._options; }
  set options(v) { this._options = v ?? []; this._drawOptions(); }

  /** The chosen option, or '' without one. */
  get value() { return this._options.some((o) => o.value === this._value) ? this._value : ''; }
  set value(v) { this._value = v ?? ''; this._sync(); }

  get note() { return this.$('input')?.value ?? ''; }
  set note(v) { if (this.$('input')) this.$('input').value = v ?? ''; this._sync(); }

  get heading() { return this.getAttribute('heading') || ''; }
  set heading(v) { this.setAttribute('heading', v ?? ''); }

  get pending() { return this.hasAttribute('pending'); }
  set pending(v) { this.toggleAttribute('pending', Boolean(v)); }

  get readonly() { return this.hasAttribute('readonly'); }
  set readonly(v) { this.toggleAttribute('readonly', Boolean(v)); }

  /** Forget the note, and choose what the `value` attribute proposes. */
  reset() {
    this._value = this.getAttribute('value') || '';
    this.note = '';
  }

  /** Focus goes to the answers, or to the text field without any. */
  focus(options) { (this.$('.option[tabindex="0"]') ?? this.$('input'))?.focus(options); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'options') this.options = json(newVal);
    else if (name === 'value') this.value = newVal;
    else this._sync();
  }

  get _free() { return this.hasAttribute('free') || !this._options.length; }
  get _able() { return !this.pending && !this.readonly && (this.value !== '' || (this._free && this.note.trim() !== '')); }

  _choose(value) {
    if (value === this._value) return;
    this.value = value;
    this.emit('vk-change', { value });
  }

  _send() {
    if (this._able) this.emit('vk-answer', { value: this.value, note: this.note.trim() });
  }

  _onKey(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step || this.readonly || !this._options.length) return;
    e.preventDefault();
    const at = Math.max(0, this._options.findIndex((o) => o.value === this.value));
    const next = (at + step + this._options.length) % this._options.length;
    this._choose(this._options[next].value);
    this.$$('.option')[next].focus();
  }

  _drawOptions() {
    const box = this.$('.options');
    if (!box) return;
    const html = this._options.map((o) => `<button type="button" class="option" part="option" role="radio" data-value="${escapeHtml(o.value)}"><span class="dot">${lineIcon(CHECK, 12)}</span><span><b>${escapeHtml(o.label)}${o.hint ? ` <span class="hint">(${escapeHtml(o.hint)})</span>` : ''}</b>${o.detail ? `<small>${escapeHtml(o.detail)}</small>` : ''}</span></button>`).join('');
    // The same answers can arrive again while the reader is on one of them.
    if (html !== this._drawn) box.innerHTML = html;
    this._drawn = html;
    this._sync();
  }

  /** Everything but the answers themselves is changed in place, so a note stays while the rest moves on. */
  _sync() {
    const box = this.$('.options');
    if (!box) return;
    const { heading, value, readonly } = this;
    const name = this.getAttribute('label') || heading || 'Question';
    this.$('section').setAttribute('aria-label', name);
    const title = this.$('h2');
    title.textContent = heading;
    title.hidden = !heading;
    box.hidden = !this._options.length;
    box.setAttribute('aria-label', heading || name);
    this.$$('.option').forEach((option, i) => {
      const chosen = option.dataset.value === value;
      option.setAttribute('aria-checked', String(chosen));
      option.setAttribute('aria-disabled', String(readonly));
      option.tabIndex = chosen || (!value && i === 0) ? 0 : -1;
    });
    const input = this.$('input');
    const words = this.getAttribute('note-label') || (this._options.length ? 'Add a note (optional)' : 'Your answer');
    input.placeholder = words;
    input.setAttribute('aria-label', words);
    const button = this.$('vk-button');
    button.toggleAttribute('disabled', !this._able);
    this.$('.submit').textContent = this.getAttribute('submit-label') || 'Answer';
    this.$('.act').hidden = readonly;
    this.$('slot[name="foot"]').hidden = !readonly;
    this.$('.lead').hidden = !this.$('slot[name="lead"]').assignedNodes().length;
  }

  render() {
    if (this.$('section')) return;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <section part="base">
        <div class="lead" part="lead"><slot name="lead"></slot></div>
        <div class="body" part="body">
          <h2 part="heading"></h2>
          <slot></slot>
          <div class="options" part="options" role="radiogroup"></div>
          <div class="act" part="actions"><input type="text" autocomplete="off"><vk-button variant="primary"><span class="submit"></span></vk-button></div>
          <slot name="foot"></slot>
        </div>
      </section>
    `;
    this.$('.options').addEventListener('click', (e) => {
      const option = e.target.closest('.option');
      if (!option || this.readonly) return;
      const { value } = option.dataset;
      this._choose(this._free && value === this.value ? '' : value);
    });
    this.$('.options').addEventListener('keydown', (e) => this._onKey(e));
    this.$('input').addEventListener('input', () => this._sync());
    this.$('input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this._send(); } });
    this.$('vk-button').addEventListener('click', () => this._send());
    this.$('slot[name="lead"]').addEventListener('slotchange', () => this._sync());
    this._drawOptions();
  }
}

VkQuestion.define();
