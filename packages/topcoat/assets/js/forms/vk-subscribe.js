import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml, readBreakpoint } from '@slopkit/core/vk-utils.js';
import { isEmail, nextId, trapFieldHtml, trapFieldStyles } from '@slopkit/core/vk-form-control.js';
import '@slopkit/feedback/vk-spinner.js';
import '@slopkit/forms/vk-button.js';
import '@slopkit/forms/vk-input.js';
import '@slopkit/forms/vk-segmented.js';

const FREQUENCIES = [
  { label: 'Right away', value: 'now' },
  { label: 'Once a day', value: 'daily' },
];

/** The primary colour as a line or as text: a light primary is only readable as a fill. */
const ACCENT = 'var(--vk-color-primary-text, color-mix(in oklab, var(--vk-color-primary) 40%, var(--vk-color-text)))';

function getStyles() {
  const narrow = readBreakpoint('--vk-breakpoint-xs', '480px');
  const medium = readBreakpoint('--vk-breakpoint-sm', '640px');
  return `
  :host {
    display: block;
    /* .root answers the host's @container query (an element cannot query itself). */
    container-type: inline-size;
    /* Its content no longer gives it a width, so a flex or centred parent would collapse it. */
    box-sizing: border-box;
    width: 100%;
    width: -webkit-fill-available;
    width: stretch;
    font-family: var(--vk-font-family);
    font-size: var(--vk-subscribe-font-size, inherit);
    line-height: 1.5;
    color: var(--vk-color-text);
  }
  :host([hidden]) { display: none; }
  [hidden] { display: none !important; }

  .root { position: relative; --_accent: ${ACCENT}; --_field: var(--vk-color-surface); }

  /* Heading, text and the figure that stands on the letter's top rule */
  .top { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 1.5rem; align-items: end; }
  .say { padding-bottom: 1.4rem; }
  .plain .say { padding-bottom: 0.9rem; }
  h2, ::slotted([slot="heading"]) {
    margin: 0;
    font-family: var(--vk-font-display, inherit);
    font-size: var(--vk-subscribe-heading-size, var(--vk-font-size-xl, 1.35rem));
    font-weight: var(--vk-font-weight-heading, 700);
    letter-spacing: var(--vk-tracking-tight, -0.02em);
    line-height: 1.25;
    text-wrap: balance;
  }
  .plain h2, .plain ::slotted([slot="heading"]) { font-size: 1.1em; }
  .text p, ::slotted([slot="text"]) { max-width: 30rem; margin: 0.45rem 0 0; color: var(--vk-color-text-muted); }
  ::slotted([slot="figure"]) { display: block; width: var(--vk-subscribe-figure-width, 7.2rem); height: auto; }

  /* variant="letter": the head of an email. One panel, its last row is the field. */
  .letter .mail { --_pad: 0.9rem; --_key: 4rem; --_line: 1px solid var(--vk-color-border-strong); border-top: var(--_line); }
  .row {
    display: grid;
    grid-template-columns: var(--_key) minmax(0, 1fr) auto;
    align-items: baseline;
    align-content: center;
    min-height: 3rem;
    padding-inline: var(--_pad);
    border: var(--_line);
    border-top: 0;
  }
  .row > label, .key { color: var(--vk-color-text-muted); font-size: 0.95rem; }
  .value { overflow-wrap: anywhere; }
  .address { color: var(--vk-color-text-muted); }
  .to {
    position: relative;
    padding-right: 0.25rem;
    border-radius: 0 0 var(--vk-radius-md) var(--vk-radius-md);
    background: var(--_field);
  }
  /* The field's outline. It covers the line it shares with the row above. */
  .to::after {
    content: '';
    position: absolute;
    inset: -1px;
    border: var(--_line);
    border-radius: inherit;
    pointer-events: none;
    transition: border-color var(--vk-transition-fast, 130ms ease), box-shadow var(--vk-transition-fast, 130ms ease);
  }
  .to:hover:not(:has(.choice:hover))::after { border-color: var(--vk-color-text-muted); }
  .to:has(input:focus)::after { border-color: var(--_accent); box-shadow: var(--vk-shadow-focus); }
  .letter.bad .to::after { border-color: var(--vk-color-danger); }
  .letter.bad .to:has(input:focus)::after { box-shadow: 0 0 0 var(--vk-ring-width, 3px) color-mix(in srgb, var(--vk-color-danger) 32%, transparent); }
  .to > label { padding-block: 0.75rem; cursor: text; }
  .to.often { grid-template-columns: var(--_key) minmax(0, 1fr) auto auto; }
  .to vk-button { align-self: center; }
  /* Password managers put their icon next to the input. In a wrapper of its own it cannot move the button. */
  .field { min-width: 0; }
  .to input {
    display: block;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    height: 3rem;
    margin: 0;
    padding: 0 0.5rem 0 0;
    border: 0;
    border-radius: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: max(16px, 1em);
  }
  .to input::placeholder { color: var(--vk-subscribe-placeholder-color, var(--vk-color-text-muted)); opacity: 1; }
  .to input:focus { outline: none; }
  /* The browser's autofill colour would fill only the input's part of the row. */
  .to input:autofill { box-shadow: inset 0 0 0 4rem var(--_field); -webkit-text-fill-color: var(--vk-color-text); caret-color: var(--vk-color-text); }
  .to button { min-height: 2.5rem; border-color: transparent; border-radius: var(--vk-radius-sm); }

  /* variant="plain" */
  .line { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.9rem; align-items: end; }
  .plain .line { grid-template-columns: minmax(0, 1fr) auto; }
  .plain .line.often { grid-template-columns: minmax(0, 1fr) auto auto; }
  .line button { min-height: 2.625rem; }
  .line input { min-height: calc(2.625rem - 2px); }

  /* The chosen option takes the primary tint and the rest the field colour. */
  vk-segmented {
    --vk-color-surface: var(--vk-color-primary-light);
    --vk-color-surface-sunken: var(--_field);
  }
  vk-segmented::part(item) { min-height: calc(2.625rem - 2px); }
  /* In the field the choice is one quiet word next to the button: a native select, with a list to match where browsers can style it. */
  .choice { --_tint: color-mix(in srgb, var(--vk-color-primary) 32%, var(--_field)); position: relative; display: flex; align-self: center; margin-right: 0.35rem; }
  .choice select {
    appearance: none;
    box-sizing: border-box;
    height: 2.5rem;
    min-height: 0;
    margin: 0;
    padding: 0 1.75rem 0 0.7rem;
    border: 0;
    border-radius: var(--vk-radius-sm);
    outline: none;
    background: none;
    color: var(--vk-color-text-muted);
    font: inherit;
    font-size: 0.95rem;
    field-sizing: content;
    cursor: pointer;
    transition: background-color var(--vk-transition-fast, 130ms ease), color var(--vk-transition-fast, 130ms ease);
  }
  .choice select:hover { background: var(--_tint); color: var(--vk-color-text); }
  .choice select:open { background: var(--_tint); color: var(--vk-color-text); }
  .choice select:focus-visible { outline: 2px solid var(--_accent); outline-offset: -2px; }
  .choice option { background: var(--_field); color: var(--vk-color-text); }
  .choice svg {
    position: absolute;
    top: 50%;
    right: 0.7rem;
    margin-top: -5px;
    color: var(--vk-color-text-muted);
    pointer-events: none;
    transition: rotate var(--vk-transition-fast, 130ms ease);
  }
  .choice:has(select:open) svg { rotate: 180deg; }
  /* iOS zooms the page when a smaller control takes the focus. */
  @supports (-webkit-touch-callout: none) { .choice select { font-size: 16px; } }
  @supports (appearance: base-select) {
    .choice select, .choice ::picker(select) { appearance: base-select; }
    .choice select { align-items: center; }
    .choice select::picker-icon { display: none; }
    .choice ::picker(select) {
      box-sizing: border-box;
      min-width: anchor-size(width);
      margin-block: 0.7rem;
      padding: 0.25rem;
      border: var(--_line);
      border-radius: var(--vk-radius-md);
      background: var(--_field);
      box-shadow: var(--vk-shadow-lg);
    }
    .choice option {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      min-height: 2.25rem;
      /* In line with the text of the closed menu. */
      padding: 0 calc(0.45rem - 1px);
      border-radius: var(--vk-radius-sm);
      background: none;
      color: var(--vk-color-text-muted);
      cursor: pointer;
    }
    .choice option:checked { color: var(--vk-color-text); }
    .choice option:hover { background: var(--_tint); color: var(--vk-color-text); }
    .choice option:focus-visible { outline: 2px solid var(--_accent); outline-offset: -2px; }
    .choice option::checkmark { order: 1; margin-left: auto; content: '\\2713'; }
  }

  .error { margin: 0.6rem 0 0; color: var(--vk-color-danger-text); font-size: 0.95rem; line-height: 1.45; }
  .letter .error { margin-left: calc(1px + var(--_pad) + var(--_key)); }
  .note p, ::slotted([slot="note"]) { margin: 0.9rem 0 0; color: var(--vk-color-text-muted); font-size: 0.92rem; }

  .sent { outline: none; }
  .sent p { margin: 0; overflow-wrap: anywhere; }
  .sent .again { margin-top: 0.25rem; color: var(--vk-color-text-muted); font-size: 0.95rem; }
  ::slotted([slot="sent"]) { margin: 0; }
  .letter .sent { padding: 1.1rem var(--_pad) 1.2rem; border: var(--_line); border-top: 0; border-radius: 0 0 var(--vk-radius-md) var(--vk-radius-md); }
  .keep { white-space: nowrap; }
  .link {
    position: relative;
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: none;
    color: var(--vk-color-text);
    font: inherit;
    text-align: start;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
    cursor: pointer;
  }
  .link:hover { color: var(--_accent); }
  .link:focus-visible { outline: 2px solid var(--_accent); outline-offset: 3px; }

  /* The address gets a line of its own; the choice and the button share the next. */
  @container (max-width: ${medium}) {
    .to.often { row-gap: 0.25rem; padding-bottom: 0.25rem; }
    .to.often .field { grid-column: 2 / -1; }
    .to.often .choice { grid-column: 2 / 4; justify-self: start; margin-left: -0.7rem; }
    .to.often vk-button { grid-column: 4; }
  }
  @container (max-width: ${narrow}) {
    .top { column-gap: 0.75rem; }
    ::slotted([slot="figure"]) { width: var(--vk-subscribe-figure-width, 5.2rem); }
    .letter .mail { --_pad: 0.75rem; --_key: 3.25rem; }
    .row, .to input { min-height: 3.25rem; }
    .to vk-button { --vk-pad-x: 0.75rem; }
    .plain .line, .plain .line.often { grid-template-columns: minmax(0, 1fr); }
    vk-segmented, vk-button { display: flex; }
    vk-segmented::part(item) { flex: 1; min-height: 2.75rem; }
    .choice select { height: 2.75rem; }
    .choice option { min-height: 2.75rem; }
    .root :is(.line input, vk-button button) { min-height: 2.75rem; }
    .root vk-button button { width: 100%; }
    /* A link inside a sentence keeps its line; only its hit area grows. */
    .link::after { content: ''; position: absolute; inset: -0.7rem 0; }
  }
  @media (prefers-reduced-motion: reduce) { .to::after, .choice select, .choice svg { transition: none; } }
  @media (forced-colors: active) { .to input:focus { outline: 2px solid Highlight; } }

  ${trapFieldStyles}
  .sr-only {
    position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
  }
`;
}

/**
 * @vk-component
 * Email sign-up. `variant="letter"` reads like the head of the email people will get, with a From row, the email field as its To row and an optional figure on the top rule; `variant="plain"` is a compact field and button. It checks the address, emits `vk-submit` and shows the `status` and `error` you set; it never sends a request.
 * @category forms
 * @attr variant string values=letter|plain default=letter
 * @attr heading string - Heading above the form (or use the heading slot)
 * @attr text string - One or two sentences under the heading (or use the text slot)
 * @attr from-name string - Sender name in the From row (letter)
 * @attr from-address string - Sender address in the From row (letter), in angle brackets after a name
 * @attr placeholder string - Placeholder of the email field; letter defaults to "your email address"
 * @attr button-label string default=Subscribe
 * @attr note string - Small print under the form (or use the note slot)
 * @attr frequency boolean - Shows a Right away / Once a day choice beside the button: a menu in the letter, two segments in plain
 * @attr frequency-value string values=now|daily default=daily - The chosen frequency; follows the reader's choice
 * @attr status string values=idle|pending|sent default=idle - Set `pending` while your request runs and `sent` when it succeeded
 * @attr error string - Error from your request, shown under the field; removed on the next edit or submit
 * @attr sent-to string - Address named in the sent message; defaults to the submitted one
 * @slot figure - Image that stands on the letter's top rule
 * @slot heading - Heading element, to pick its level
 * @slot text - Text under the heading
 * @slot note - Small print, e.g. with links
 * @slot sent - Replaces the "Check your inbox" message; the "use another address" line stays
 * @event vk-submit - { email: string, frequency: "now"|"daily"|null, website: string }: the address looks valid. `frequency` is null without the `frequency` attribute. A filled `website` is a bot: drop it, but answer as usual
 * @event vk-reset - {}: "use another address" was used; the form is already back, with the address selected
 * @css-var --vk-subscribe-font-size - Text size (default: inherited)
 * @css-var --vk-subscribe-heading-size - Heading size (default --vk-font-size-xl)
 * @css-var --vk-subscribe-placeholder-color - Placeholder colour of the letter's email field (default --vk-color-text-muted)
 * @css-var --vk-subscribe-figure-width - Figure width (default 7.2rem, 5.2rem when narrow)
 * @example <vk-subscribe heading="Get the next one by email" text="I write now and then." from-name="Wito" from-address="wito@example.com" note="You confirm by email first."><img slot="figure" src="portrait.png" alt=""></vk-subscribe> <vk-subscribe variant="plain" frequency button-label="Follow" note="New comments on this post only."></vk-subscribe>
 */
export class VkSubscribe extends VkBase {
  static tag = 'vk-subscribe';
  static observedAttributes = [
    'variant', 'heading', 'text', 'from-name', 'from-address', 'placeholder', 'button-label', 'note',
    'frequency', 'frequency-value', 'status', 'error', 'sent-to',
  ];

  get variant() { return this.getAttribute('variant') === 'plain' ? 'plain' : 'letter'; }
  set variant(v) { this.setAttribute('variant', v); }

  get status() {
    const s = this.getAttribute('status');
    return s === 'pending' || s === 'sent' ? s : 'idle';
  }
  set status(v) { this.setAttribute('status', v); }

  get error() { return this.getAttribute('error') || ''; }
  set error(v) { if (v) this.setAttribute('error', v); else this.removeAttribute('error'); }

  get frequencyValue() { return this.getAttribute('frequency-value') === 'now' ? 'now' : 'daily'; }
  set frequencyValue(v) { this.setAttribute('frequency-value', v); }

  /** Focus the email field, or the message once sent. */
  focus(options) {
    (this.status === 'sent' ? this.$('.sent') : this.$('input[type="email"]'))?.focus(options);
  }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      for (const t of ['submit', 'input', 'click', 'slotchange', 'change', 'vk-input', 'vk-change']) this._shadow.addEventListener(t, this);
    }
    super.connectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (!this._built) return;
    // The same error twice in a row is a second failure: say it again.
    if (oldVal === newVal && name !== 'error') return;
    if (name === 'error' && newVal) this._ownError = '';
    const focused = this._hasFocus();
    const sent = name === 'status' && this.status === 'sent';
    const failed = Boolean(this.error) && this.status === 'idle' && (name === 'error' || name === 'status');
    this.render();
    // Moving the focus to the message reads it out; the live region is for a
    // reader who has moved on.
    this._announce(sent && !focused);
    if (focused) {
      if (sent || failed) this.focus();
      else if (name === 'status' && oldVal === 'sent') this._selectEmail();
    }
    if (sent || failed) this._awaiting = false;
  }

  _announce(sent) {
    let text = this.status === 'pending' ? 'Sending…' : '';
    if (sent) {
      const slotted = this.$('slot[name="sent"]').assignedElements?.() ?? [];
      text = slotted.length ? slotted.map((el) => el.textContent).join(' ') : this.$('.sent p').textContent;
    }
    const live = this.$('.live');
    if (live.textContent !== text) live.textContent = text;
  }

  /** Focus is in here, or fell to the page while a submit was under way. */
  _hasFocus() {
    if (this._shadow.activeElement) return true;
    const active = document.activeElement;
    return Boolean(this._awaiting) && (!active || active === document.body);
  }

  _selectEmail() {
    const input = this.$('input[type="email"]');
    input.focus();
    input.select();
  }

  handleEvent(e) {
    switch (e.type) {
      case 'submit':
        e.preventDefault();
        this._submit();
        break;
      case 'input':
        if (e.target.type !== 'email') return;
        if (this.error) this.removeAttribute('error');
        if (this._ownError && isEmail(e.target.value.trim())) {
          this._ownError = '';
          this._sync();
        }
        break;
      case 'click':
        if (!e.target.closest?.('.link')) return;
        this._awaiting = false;
        this.status = 'idle';
        this._selectEmail();
        this.emit('vk-reset');
        break;
      case 'slotchange':
        this._sync();
        break;
      case 'change':
        if (e.target.localName === 'select') this.frequencyValue = e.target.value;
        break;
      // The inner controls' own events stay inside.
      case 'vk-change':
        if (e.target.localName === 'vk-segmented') this.frequencyValue = e.detail.value;
        e.stopPropagation();
        break;
      case 'vk-input':
        e.stopPropagation();
        break;
      default:
    }
  }

  _submit() {
    if (this.status === 'pending') return;
    const email = this.$('input[type="email"]').value.trim();
    this.removeAttribute('error');
    if (!isEmail(email)) {
      this._ownError = email
        ? 'That address looks incomplete. It should look like name@example.com.'
        : 'Type your email address first.';
      this._sync();
      this.focus();
      return;
    }
    this._ownError = '';
    this._sentTo = email;
    this._awaiting = true;
    this._sync();
    this.emit('vk-submit', {
      email,
      frequency: this.hasAttribute('frequency') ? this.frequencyValue : null,
      website: this.$('input[name="website"]').value,
    });
  }

  /** Markup is built once per variant and then updated in place, so typed text and focus stay. */
  render() {
    if (this._built !== this.variant) this._build();
    this._sync();
  }

  _build() {
    const typed = this.$('input[type="email"]')?.value ?? '';
    const trapped = this.$('input[name="website"]')?.value ?? '';
    const letter = this.variant === 'letter';
    const id = this._id || (this._id = nextId('vk-subscribe'));
    const input = `<input id="${id}" type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-required="true" aria-describedby="${id}-error">`;
    const choice = `<div class="choice"><select aria-label="How often">${FREQUENCIES.map((f) => `<option value="${f.value}">${f.label}</option>`).join('')}</select><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5"/></svg></div>`;
    const segmented = `<vk-segmented label="How often" options="${escapeHtml(JSON.stringify(FREQUENCIES))}"></vk-segmented>`;
    const button = `<vk-button variant="primary"><button type="submit" part="button"><vk-spinner size="sm" style="--vk-spinner-size: 1em; --vk-spinner-color: currentColor" aria-hidden="true" hidden></vk-spinner><span class="button-label"></span></button></vk-button>`;
    const fields = letter
      ? `<div class="row to"><label for="${id}">To:<span class="sr-only"> your email address</span></label><div class="field">${input}</div>${choice}${button}</div>`
      : `<div class="line"><vk-input label="Email">${input}</vk-input>${segmented}${button}</div>`;
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="root ${this.variant}" part="root">
        <div class="top">
          <div class="say">
            <div class="heading" id="${id}-heading"><slot name="heading"><h2 part="heading"></h2></slot></div>
            <div class="text"><slot name="text"><p part="text"></p></slot></div>
          </div>
          <div class="figure"><slot name="figure"></slot></div>
        </div>
        <div class="mail" part="mail">
          ${letter ? '<div class="row from"><span class="key">From:</span><span class="value"><span class="name"></span> <span class="address"></span></span></div>' : ''}
          <form novalidate part="form">
            ${fields}
            <p class="error" id="${id}-error" role="alert" part="error" hidden></p>
            ${trapFieldHtml}
          </form>
          <div class="sent" tabindex="-1" part="sent" hidden>
            <slot name="sent"><p><strong>Check your inbox.</strong> <span class="sent-message"></span></p></slot>
            <p class="again">Nothing there? Look in spam, or <span class="keep"><button type="button" class="link">use another address</button>.</span></p>
          </div>
        </div>
        <div class="note"><slot name="note"><p part="note"></p></slot></div>
        <p class="sr-only live" role="status"></p>
      </div>
    `;
    this._built = this.variant;
    this.$('input[type="email"]').value = typed;
    this.$('input[name="website"]').value = trapped;
  }

  /** Fallback text for a slot; returns whether the slot shows anything. */
  _fill(slot, selector) {
    const text = this.getAttribute(slot) || '';
    this.$(selector).textContent = text;
    return Boolean(text) || this._slotted(slot);
  }

  _slotted(name) {
    return [...this.children].some((el) => el.getAttribute('slot') === name);
  }

  _sync() {
    const letter = this.variant === 'letter';
    const sent = this.status === 'sent';
    const pending = this.status === 'pending';
    const show = (selector, on) => { this.$(selector).hidden = !on; };

    const heading = this._fill('heading', 'h2');
    const text = this._fill('text', '.text p');
    const note = this._fill('note', '.note p');
    const figure = this._slotted('figure');
    show('.heading', heading);
    show('.text', text);
    show('.figure', figure);
    show('.top', heading || text || figure);
    show('.note', note && (letter || !sent));

    const buttonLabel = this.getAttribute('button-label') || 'Subscribe';
    this.$('.button-label').textContent = buttonLabel;
    const form = this.$('form');
    if (heading) {
      form.setAttribute('aria-labelledby', `${this._id}-heading`);
      form.removeAttribute('aria-label');
    } else {
      form.setAttribute('aria-label', buttonLabel);
      form.removeAttribute('aria-labelledby');
    }

    const input = this.$('input[type="email"]');
    input.placeholder = this.getAttribute('placeholder') ?? (letter ? 'your email address' : '');

    const often = this.hasAttribute('frequency');
    show(letter ? '.choice' : 'vk-segmented', often);
    if (letter) {
      this.$('select').value = this.frequencyValue;
      const name = this.getAttribute('from-name') || '';
      const address = this.getAttribute('from-address') || '';
      this.$('.name').textContent = name;
      this.$('.address').textContent = name && address ? `<${address}>` : address;
      show('.from', Boolean(name || address));
    } else if (this.$('vk-segmented').getAttribute('value') !== this.frequencyValue) this.$('vk-segmented').setAttribute('value', this.frequencyValue);
    this.$(letter ? '.to' : '.line').classList.toggle('often', often);

    const error = this._ownError || this.error;
    const errorEl = this.$('.error');
    this.$('.root').classList.toggle('bad', Boolean(error));
    if (!letter) this.$('vk-input').toggleAttribute('error', Boolean(error));
    input.setAttribute('aria-invalid', String(Boolean(error)));
    errorEl.hidden = !error;
    errorEl.textContent = error;

    // aria-disabled, not disabled: a disabled button would drop the focus.
    const button = this.$('form button[type="submit"]');
    if (pending) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    this.$('vk-spinner').hidden = !pending;
    input.readOnly = pending;
    form.setAttribute('aria-busy', String(pending));

    const to = this.getAttribute('sent-to') || this._sentTo || '';
    this.$('.sent-message').textContent = `A link is on its way${to ? ` to ${to}` : ''}. Open it and you're on the list.`;
    form.hidden = sent;
    show('.sent', sent);
  }
}

VkSubscribe.define();
