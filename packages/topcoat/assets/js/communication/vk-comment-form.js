import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';
import { isEmail, nextId, trapFieldHtml, trapFieldStyles } from '@slopkit/core/vk-form-control.js';
import '@slopkit/feedback/vk-spinner.js';
import '@slopkit/forms/vk-button.js';
import '@slopkit/forms/vk-input.js';
import '@slopkit/forms/vk-otp.js';
import '@slopkit/forms/vk-textarea.js';

const MODES = {
  new: { label: 'Add a comment', submit: 'Post comment' },
  reply: { label: 'Write a reply', submit: 'Post reply' },
  edit: { label: 'Edit your comment', submit: 'Save changes' },
};
/** Error keys in reading order, per step. `form` belongs to whichever step shows. */
const FIELDS = { write: ['body', 'name', 'email'], code: ['code'] };
const ERROR_KEYS = ['body', 'name', 'email', 'code', 'form'];

const GITHUB = '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>';
const SPINNER = '<vk-spinner size="sm" style="--vk-spinner-size: 1em; --vk-spinner-color: currentColor" aria-hidden="true" hidden></vk-spinner>';

function getStyles() {
  const narrow = readBreakpoint('--vk-breakpoint-xs', '480px');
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
    font-size: var(--vk-font-size-base, 1rem);
    line-height: 1.5;
    color: var(--vk-color-text);
  }
  :host([hidden]) { display: none; }
  [hidden] { display: none !important; }

  .root {
    position: relative;
    --_accent: var(--vk-color-primary-text, color-mix(in oklab, var(--vk-color-primary) 40%, var(--vk-color-text)));
  }
  form, .more { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
  .more { animation: reveal var(--vk-transition-base, 220ms ease); }
  @keyframes reveal { from { opacity: 0; transform: translateY(-4px); } }

  .who { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; align-items: start; }
  .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem 1rem; }
  .quiet { color: var(--vk-color-text-muted); font-size: 0.92em; }
  p { margin: 0; }
  /* Grows with the text where the browser can; the handle still works. */
  textarea { field-sizing: content; max-height: 28rem; }
  .error { color: var(--vk-color-danger-text); font-size: 0.95em; line-height: 1.45; }
  .count { margin-top: -0.75rem; text-align: end; font-size: var(--vk-font-size-xs, 0.82rem); }
  .count.over { color: var(--vk-color-danger-text); }

  .draft {
    max-height: 14rem;
    overflow: auto;
    padding: 0.9rem 1.1rem;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md, 6px);
    background: var(--vk-color-surface-alt);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .draft:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  .link {
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: none;
    color: var(--vk-color-text);
    font: inherit;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.18em;
    cursor: pointer;
  }
  .link:hover { color: var(--_accent); }
  .link:focus-visible { outline: 2px solid var(--_accent); outline-offset: 3px; }
  .status { display: inline-flex; align-items: center; gap: 0.5em; }

  @container (max-width: ${narrow}) {
    .who { grid-template-columns: minmax(0, 1fr); }
    .root :is(input, button) { min-height: 2.75rem; }
  }
  @media (pointer: coarse) {
    .root :is(input, button) { min-height: 2.75rem; }
  }
  @media (prefers-reduced-motion: reduce) { .more { animation: none; } }

  ${trapFieldStyles}
  .sr-only {
    position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
  }
`;
}

/**
 * @vk-component
 * Comment composer for vk-comment-thread. Starts as one text field, shows name, email and the buttons once it has focus or text, then a step for the one-time code from the email. It checks the fields and emits events; you send the request and set `pending`, `step` and `errors`. The text is kept through errors, steps and attribute changes until `reset()`.
 * @category communication
 * @attr mode string values=new|reply|edit default=new - `reply` and `edit` open with the buttons and Cancel; `edit` asks for no name or email
 * @attr step string values=write|code default=write - Set `code` once the email with the one-time code is on its way
 * @attr pending boolean - Your request is running: shows progress and ignores another submit
 * @attr label string - Label of the text field; defaults to "Add a comment", "Write a reply" or "Edit your comment"
 * @attr submit-label string - Defaults to "Post comment", "Post reply" or "Save changes"
 * @attr author string - Name of a known author; replaces the name and email fields and the GitHub button
 * @attr github boolean - Shows "Post with GitHub"
 * @attr maxlength number default=10000 - Longer text is kept and reported as an error, never cut off
 * @attr sent-to string - Address named in the code step; defaults to the typed one
 * @event vk-submit - { body: string, name: string, email: string, website: string }: the fields are valid; `name` and `email` are empty for a known author and in `edit`. A filled `website` is a bot: drop it, but answer as usual
 * @event vk-code - { code: string }: all six digits are in, or a full code is sent again
 * @event vk-provider - { provider: "github", body: string }: the text is valid
 * @event vk-back - {}: "Go back and edit" was used; the form is already back on `write`
 * @event vk-cancel - {}: Cancel was used in `reply` or `edit`; the text stays until you remove the form or call `reset()`
 * @example <vk-comment-form github></vk-comment-form> <vk-comment-form mode="reply" author="Marta"></vk-comment-form>
 */
export class VkCommentForm extends VkBase {
  static tag = 'vk-comment-form';
  static observedAttributes = ['mode', 'step', 'pending', 'label', 'submit-label', 'author', 'github', 'maxlength', 'sent-to'];

  constructor() {
    super();
    this._value = '';
    this._errors = {};
  }

  get mode() {
    const m = this.getAttribute('mode');
    return m === 'reply' || m === 'edit' ? m : 'new';
  }
  set mode(v) { this.setAttribute('mode', v); }

  get step() { return this.getAttribute('step') === 'code' ? 'code' : 'write'; }
  set step(v) { this.setAttribute('step', v); }

  get pending() { return this.hasAttribute('pending'); }
  set pending(v) { this.toggleAttribute('pending', Boolean(v)); }

  get author() { return this.getAttribute('author') || ''; }
  set author(v) { if (v) this.setAttribute('author', v); else this.removeAttribute('author'); }

  get github() { return this.hasAttribute('github'); }
  set github(v) { this.toggleAttribute('github', Boolean(v)); }

  get maxlength() {
    const n = Number.parseInt(this.getAttribute('maxlength') ?? '', 10);
    return n > 0 ? n : 10000;
  }
  set maxlength(v) { this.setAttribute('maxlength', String(v)); }

  /** The comment text. */
  get value() { return this._field('body')?.value ?? this._value; }
  set value(v) {
    this._value = v == null ? '' : String(v);
    const body = this._field('body');
    if (!body) return;
    // Assigning an equal value would still move the caret.
    if (body.value !== this._value) body.value = this._value;
    this._sync();
  }

  /** Messages by field: `{ body, name, email, code, form }`. Setting them moves the focus to the first one. */
  get errors() { return { ...this._errors }; }
  set errors(v) {
    this._errors = Object.fromEntries(ERROR_KEYS.filter((k) => v?.[k]).map((k) => [k, String(v[k])]));
    if (!this._built) return;
    const focused = this._hasFocus();
    // A wrong code is retyped from the start; an unsent one is kept to send again.
    if (this._errors.code) this.$('vk-otp').value = '';
    this._sync();
    if (!Object.keys(this._errors).length) return;
    if (focused) this._focusError();
    this._awaiting = false;
  }

  /** Focus the text field, or the code field in the code step. */
  focus(options) { this._field(this.step === 'code' ? 'code' : 'body')?.focus(options); }

  /** Back to an empty, closed form. The typed name and email stay for the next comment. */
  reset() {
    this._open = false;
    this._awaiting = false;
    this._errors = {};
    this._value = '';
    this._resetting = true;
    for (const a of ['pending', 'step', 'sent-to']) this.removeAttribute(a);
    this._resetting = false;
    if (!this._built) return;
    this._field('body').value = '';
    this._field('website').value = '';
    this.$('vk-otp').value = '';
    this._sync();
  }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      // Set before the element was defined: hand own properties to the accessors.
      for (const prop of ['value', 'errors', 'mode', 'step', 'pending', 'author', 'github', 'maxlength']) {
        if (!Object.hasOwn(this, prop)) continue;
        const v = this[prop];
        delete this[prop];
        this[prop] = v;
      }
      for (const t of ['submit', 'input', 'click', 'focusin', 'keydown', 'vk-input', 'vk-change', 'vk-complete']) this._shadow.addEventListener(t, this);
    }
    super.connectedCallback();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._built) return;
    if (this._resetting) return;
    if (name !== 'step' || (oldVal === 'code') === (newVal === 'code')) {
      this._sync();
      return;
    }
    const focused = this._hasFocus();
    this.$('vk-otp').value = '';
    this._errors = {};
    this._awaiting = false;
    this._sync();
    if (focused) this.focus();
  }

  _field(name) { return this.$(`[name="${name}"]`); }

  /** Focus is in here, or fell to the page while a submit was under way. */
  _hasFocus() {
    if (this._shadow.activeElement) return true;
    const active = document.activeElement;
    return Boolean(this._awaiting) && (!active || active === document.body);
  }

  /** Name and email are asked for only when the author is not known yet. */
  get _asksWho() { return this.mode !== 'edit' && !this.author; }

  _focusError() {
    const first = FIELDS[this.step].find((k) => this._errors[k] && !this._field(k).closest('[hidden]'));
    if (first) this._field(first).focus();
  }

  handleEvent(e) {
    const { target } = e;
    switch (e.type) {
      case 'submit':
        e.preventDefault();
        if (target.classList.contains('verify')) this._sendCode();
        else this._submit();
        break;
      case 'focusin':
        if (target.name === 'body' && !this._open) {
          this._open = true;
          this._sync();
        }
        break;
      case 'input':
        // Not mid-composition: redrawing the field would disturb the IME.
        if (this._errors[target.name] && !e.isComposing) delete this._errors[target.name];
        if (target.name !== 'website') this._sync();
        break;
      case 'keydown':
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && target.name === 'body' && !e.isComposing) {
          e.preventDefault();
          this._submit();
        }
        break;
      case 'click': {
        const action = target.closest?.('[data-action]')?.dataset.action;
        if (action === 'github') this._provider();
        else if (action === 'cancel') this.emit('vk-cancel');
        else if (action === 'back') this._back();
        break;
      }
      // The inner controls' own events stay inside.
      case 'vk-complete':
        e.stopPropagation();
        this._sendCode();
        break;
      default:
        e.stopPropagation();
    }
  }

  _bodyError() {
    const body = this.value;
    if (!body.trim()) return 'Write something first.';
    const over = body.length - this.maxlength;
    if (over > 0) return `That's ${over.toLocaleString('en')} ${over === 1 ? 'character' : 'characters'} over the limit of ${this.maxlength.toLocaleString('en')}.`;
    return '';
  }

  /** Show our own checks; true when there is nothing to fix. */
  _check(errors) {
    this._errors = Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
    const ok = !Object.keys(this._errors).length;
    if (!ok) this._open = true;
    this._sync();
    if (!ok) this._focusError();
    this._awaiting = ok;
    return ok;
  }

  _submit() {
    if (this.pending) return;
    const name = this._asksWho ? this._field('name').value.trim() : '';
    const email = this._asksWho ? this._field('email').value.trim() : '';
    const ok = this._check({
      body: this._bodyError(),
      name: this._asksWho && !name ? 'Add a name to show next to your comment.' : '',
      email: this._asksWho && !isEmail(email) ? 'Type a full email address, so the code can reach you.' : '',
    });
    if (ok) this.emit('vk-submit', { body: this.value, name, email, website: this._field('website').value });
  }

  _provider() {
    if (this.pending) return;
    if (this._check({ body: this._bodyError() })) this.emit('vk-provider', { provider: 'github', body: this.value });
  }

  _sendCode() {
    if (this.pending) return;
    const otp = this.$('vk-otp');
    const code = otp.value;
    if (this._check({ code: code.length < otp.length ? `Enter all ${otp.length} digits.` : '' })) this.emit('vk-code', { code });
  }

  _back() {
    this._awaiting = false;
    this.step = 'write';
    this.focus();
    this.emit('vk-back');
  }

  /** Markup is built once and then updated in place, so typed text and focus stay. */
  render() {
    if (!this._built) this._build();
    this._sync();
  }

  _build() {
    const id = nextId('vk-comment-form');
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="root" part="root">
        <form class="write" novalidate part="form">
          <vk-textarea><textarea id="${id}-body" name="body" rows="2" aria-required="true" aria-describedby="${id}-count"></textarea></vk-textarea>
          <p class="count quiet" id="${id}-count" hidden></p>
          <div class="more" part="more" hidden>
            <div class="who">
              <vk-input label="Name"><input id="${id}-name" name="name" autocomplete="name" aria-required="true"></vk-input>
              <vk-input label="Email" hint="For a one-time code. Never shown."><input id="${id}-email" name="email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-required="true"></vk-input>
            </div>
            <p class="error" role="alert" part="error" hidden></p>
            <div class="acts" part="actions">
              <vk-button variant="primary"><button type="submit">${SPINNER}<span class="submit-label"></span></button></vk-button>
              <span class="or quiet">or</span>
              <vk-button class="github" variant="secondary"><button type="button" data-action="github">${GITHUB}Post with GitHub</button></vk-button>
              <vk-button class="cancel" variant="ghost"><button type="button" data-action="cancel">Cancel</button></vk-button>
              <span class="as quiet"></span>
            </div>
          </div>
          ${trapFieldHtml}
        </form>
        <form class="verify" novalidate aria-label="Confirm your email" part="form" hidden>
          <p class="draft" part="draft"></p>
          <vk-otp label="Enter the code from your email"><input id="${id}-code" name="code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" aria-required="true"></vk-otp>
          <p class="error" role="alert" part="error" hidden></p>
          <div class="acts" part="actions">
            <vk-button class="retry" variant="primary" hidden><button type="submit">Try again</button></vk-button>
            <button type="button" class="link" data-action="back">Go back and edit</button>
            <span class="status quiet" hidden>${SPINNER.replace(' hidden', '')}Checking the code…</span>
          </div>
        </form>
        <p class="sr-only live" role="status"></p>
      </div>
    `;
    this._built = true;
    this._field('body').value = this._value;
  }

  _sync() {
    const { mode, pending, _errors: errors } = this;
    const coding = this.step === 'code';
    const show = (selector, on) => { this.$(selector).hidden = !on; };
    const setAttr = (el, name, v) => {
      if (v == null || v === false) el.removeAttribute(name);
      else if (el.getAttribute(name) !== String(v)) el.setAttribute(name, v);
    };

    const value = this.value;
    const label = this.getAttribute('label') || MODES[mode].label;
    if (value || mode !== 'new') this._open = true;
    show('.write', !coding);
    show('.verify', coding);
    show('.more', this._open);
    setAttr(this.$('.write'), 'aria-label', label);
    setAttr(this.$('vk-textarea'), 'label', label);
    this.$('.submit-label').textContent = this.getAttribute('submit-label') || MODES[mode].submit;

    const github = this.github && this._asksWho;
    show('.who', this._asksWho);
    show('.or', github);
    show('.github', github);
    show('.cancel', mode !== 'new');
    const as = mode !== 'edit' && this.author;
    this.$('.as').textContent = as ? `Posting as ${as}` : '';
    show('.as', as);

    const left = this.maxlength - value.length;
    const count = this.$('.count');
    count.hidden = left > Math.min(500, this.maxlength / 10);
    count.classList.toggle('over', left < 0);
    count.textContent = count.hidden ? '' : `${Math.abs(left).toLocaleString('en')} ${Math.abs(left) === 1 ? 'character' : 'characters'} ${left < 0 ? 'over' : 'left'}`;

    // Field errors go to their field; one whose field is not on screen joins the form error.
    const fields = { body: this.$('vk-textarea'), name: this._field('name').parentElement, email: this._field('email').parentElement, code: this.$('vk-otp') };
    const visible = coding ? FIELDS.code : FIELDS.write.filter((k) => k === 'body' || this._asksWho);
    for (const [key, el] of Object.entries(fields)) setAttr(el, 'error', visible.includes(key) ? errors[key] : null);
    const rest = ERROR_KEYS.filter((k) => errors[k] && !visible.includes(k)).map((k) => errors[k]).join(' ');
    for (const form of ['.write', '.verify']) {
      const el = this.$(`${form} .error`);
      const text = (form === '.verify') === coding ? rest : '';
      el.hidden = !text;
      if (el.textContent !== text) el.textContent = text;
    }

    const draft = this.$('.draft');
    if (draft.textContent !== value) draft.textContent = value;
    const to = this.getAttribute('sent-to') || this._field('email').value.trim();
    setAttr(this.$('vk-otp'), 'hint', `${to ? `Sent to ${to}. ` : ''}Once per browser. After this, your comments post right away.`);
    show('.retry', Boolean(errors.form) && this.$('vk-otp').value.length === 6);
    // Scrollable text needs the keyboard, and only then a stop in the tab order.
    const scrolls = coding && draft.scrollHeight > draft.clientHeight;
    setAttr(draft, 'tabindex', scrolls ? 0 : null);
    setAttr(draft, 'role', scrolls ? 'group' : null);
    setAttr(draft, 'aria-label', scrolls ? 'Your comment' : null);

    // aria-disabled, not disabled: a disabled button would drop the focus.
    for (const b of this.$$('button[type="submit"], [data-action="github"]')) setAttr(b, 'aria-disabled', pending ? 'true' : null);
    for (const name of ['body', 'name', 'email', 'code']) this._field(name).readOnly = pending;
    show('.write vk-spinner', pending);
    show('.status', pending);
    for (const f of this.$$('form')) setAttr(f, 'aria-busy', String(pending));
    const live = pending ? (coding ? 'Checking the code…' : 'Sending…') : '';
    const liveEl = this.$('.live');
    if (liveEl.textContent !== live) liveEl.textContent = live;
  }
}

VkCommentForm.define();
