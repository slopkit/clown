import { VkBase } from '@slopkit/core/vk-base.js';
import { animateOverlayClose, CLOSING_ATTR, resolveOpenAttributeChange } from '@slopkit/core/vk-overlay-motion.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

const BOOL_TAGS = new Set(['VK-CHECKBOX', 'VK-SWITCH']);

const styles = `
  :host {
    display: none;
  }

  :host([open]),
  :host([data-closing]) {
    display: flex;
    position: fixed;
    inset: 0;
    z-index: 1000;
    align-items: center;
    justify-content: center;
    padding: var(--vk-spacing-md);
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(6px) saturate(120%);
    -webkit-backdrop-filter: blur(6px) saturate(120%);
  }

  :host([open]):not([data-closing]) .backdrop {
    animation: vk-fade-in var(--vk-duration-base) var(--vk-ease) both;
  }

  :host([data-closing]) .backdrop {
    animation: vk-fade-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  .panel {
    position: relative;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-xl);
    width: 100%;
    max-width: var(--max-width, 480px);
    max-height: min(88vh, 760px);
    display: flex;
    flex-direction: column;
    z-index: 1;
    overflow: clip;
  }

  :host([open]):not([data-closing]) .panel {
    animation: vk-pop-in var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  :host([data-closing]) .panel {
    animation: vk-pop-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .panel { animation: none; }
  }

  @keyframes vk-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes vk-fade-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes vk-pop-in {
    from { opacity: 0; transform: translateY(8px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes vk-pop-out {
    from { opacity: 1; transform: translateY(0) scale(1); }
    to   { opacity: 0; transform: translateY(8px) scale(0.97); }
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-lg);
    padding-bottom: var(--vk-spacing-sm);
  }

  .header-text {
    flex: 1;
    min-width: 0;
  }

  .title {
    font-family: var(--vk-font-display);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-xl);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
    line-height: 1.25;
  }

  .description {
    margin-top: var(--vk-spacing-xs);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    line-height: var(--vk-line-height);
    color: var(--vk-color-text-muted);
  }

  .description:empty { display: none; }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    margin-top: -0.15rem;
    background: none;
    border: none;
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text-muted);
    cursor: pointer;
    font-size: 1.4rem;
    line-height: 1;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .close:hover { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .close:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  :host([dismissible="false"]) .close { display: none; }

  .body {
    overflow-y: auto;
    flex: 1;
    min-height: 0;
    padding: 0 var(--vk-spacing-lg) var(--vk-spacing-md);
  }

  form {
    display: block;
  }

  ::slotted(*) {
    margin-bottom: var(--vk-spacing-md);
  }

  ::slotted(*:last-child) {
    margin-bottom: 0;
  }

  .summary {
    padding: var(--vk-spacing-md);
    margin-bottom: var(--vk-spacing-md);
    background: var(--vk-color-danger-light);
    border: 1px solid color-mix(in srgb, var(--vk-color-danger) 30%, transparent);
    border-radius: var(--vk-radius-md);
    box-shadow: inset 3px 0 0 0 var(--vk-color-danger);
    color: var(--vk-color-danger-text);
    font-size: var(--vk-font-size-sm);
    line-height: 1.5;
  }

  .summary ul {
    margin: var(--vk-spacing-xs) 0 0;
    padding-left: var(--vk-spacing-lg);
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg) var(--vk-spacing-lg);
    border-top: 1px solid var(--vk-color-border);
    background: color-mix(in srgb, var(--vk-color-surface-alt) 55%, transparent);
  }

  .footer-default {
    display: flex;
    justify-content: flex-end;
    gap: var(--vk-spacing-sm);
    width: 100%;
  }

  .footer-default[hidden],
  slot[name="actions"][hidden] {
    display: none;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45em;
    min-width: 5.5rem;
    padding: 0.45rem 0.95rem;
    border-radius: var(--vk-radius-md);
    border: 1px solid transparent;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    line-height: 1.4;
    cursor: pointer;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      color var(--vk-transition-fast),
      opacity var(--vk-transition-fast);
  }

  .btn:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .btn-cancel {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }

  .btn-cancel:hover:not(:disabled) {
    background: var(--vk-color-surface-hover);
  }

  .btn-submit {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  .btn-submit:hover:not(:disabled) {
    background: var(--vk-color-primary-hover);
  }

  .spinner {
    width: 0.95em;
    height: 0.95em;
    border: 2px solid color-mix(in srgb, currentColor 28%, transparent);
    border-top-color: currentColor;
    border-radius: 50%;
    animation: vk-fd-spin 0.7s linear infinite;
  }

  @keyframes vk-fd-spin { to { transform: rotate(360deg); } }

  @media (prefers-reduced-motion: reduce) {
    .spinner { animation: none; border-top-color: transparent; }
  }
`;

/**
 * @vk-component
 * Form dialog preset with validation, built-in actions, and submit loading state.
 * @category overlay
 * @attr open boolean
 * @attr title string
 * @attr description string - Supporting text below the title
 * @attr cancel-label string default=Cancel
 * @attr submit-label string default=Save
 * @attr submitting boolean - Disables actions and shows loading on submit
 * @attr dismissible boolean default=true - Close on backdrop click and Escape
 * @attr max-width string default=480px
 * @slot default - Form fields (e.g. vk-input, vk-select)
 * @slot actions - Optional footer actions (replaces default Cancel/Save buttons)
 * @event vk-open - {}
 * @event vk-close - {}
 * @event vk-cancel - {}
 * @event vk-submit - { data: Record<string, unknown> }
 * @event vk-error - { errors: string[] }
 * @example <vk-button id="openProfile">Edit profile</vk-button> <vk-form-dialog id="profileDialog" title="Edit profile" description="Update your public profile details."> <vk-input label="Display name" name="name" required value="Alex"></vk-input> <vk-input label="Email" name="email" type="email" required value="alex@example.com"></vk-input> </vk-form-dialog>
 */
export class VkFormDialog extends VkBase {
  static tag = 'vk-form-dialog';
  static observedAttributes = [
    'open',
    'title',
    'description',
    'cancel-label',
    'submit-label',
    'submitting',
    'dismissible',
    'max-width',
  ];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get title() { return this.getAttribute('title') || ''; }
  set title(v) { this.setAttribute('title', v); }

  get description() { return this.getAttribute('description') || ''; }
  set description(v) { this.setAttribute('description', v); }

  get cancelLabel() { return this.getAttribute('cancel-label') || 'Cancel'; }
  set cancelLabel(v) { this.setAttribute('cancel-label', v); }

  get submitLabel() { return this.getAttribute('submit-label') || 'Save'; }
  set submitLabel(v) { this.setAttribute('submit-label', v); }

  get submitting() { return this.hasAttribute('submitting'); }
  set submitting(v) { this.toggleAttribute('submitting', v); }

  get dismissible() { return !this.hasAttribute('dismissible') || this.getAttribute('dismissible') !== 'false'; }
  set dismissible(v) { this.toggleAttribute('dismissible', v !== false); }

  get maxWidth() { return this.getAttribute('max-width') || '480px'; }
  set maxWidth(v) { this.setAttribute('max-width', v); }

  connectedCallback() {
    if (!this._rendered) {
      this.render();
      this._rendered = true;
    }
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('submit', this);
    document.addEventListener('keydown', this);
    if (this.open) this._onOpen();
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('submit', this);
    document.removeEventListener('keydown', this);
    this._unlockScroll();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'open') {
      const action = resolveOpenAttributeChange(this, name, oldVal, newVal, () => this.cancel());
      if (action === 'open' && this.isConnected) this._onOpen();
      return;
    }
    if (this.isConnected && this._rendered) {
      this.render();
    }
  }

  handleEvent(e) {
    if (this.hasAttribute(CLOSING_ATTR)) return;

    if (e.type === 'submit') {
      e.preventDefault();
      this._handleSubmit();
      return;
    }

    if (e.type === 'keydown') {
      if (!this.open) return;
      if (e.key === 'Escape' && this.dismissible) {
        e.stopPropagation();
        this.cancel();
      } else if (e.key === 'Tab') {
        this._trapTab(e);
      }
      return;
    }

    if (e.target.closest('.backdrop') && this.dismissible) {
      this.cancel();
      return;
    }
    if (e.target.closest('.close')) {
      this.cancel();
      return;
    }
    if (e.target.closest('.btn-cancel')) {
      this.cancel();
      return;
    }
  }

  show() {
    if (this.open) return;
    this.open = true;
    this.emit('vk-open');
  }

  close() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-close');
      },
    });
  }

  cancel() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR) || this.submitting) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-cancel');
        this.emit('vk-close');
      },
    });
  }

  requestSubmit() {
    const form = this.$('form');
    if (form && typeof form.requestSubmit === 'function') form.requestSubmit();
    else this._handleSubmit();
  }

  reset() {
    const form = this.$('form');
    if (form) form.reset();
    this._clearErrors();
  }

  _handleSubmit() {
    if (!this.open || this.submitting) return;

    const slottedForm = this.querySelector('vk-form');
    if (slottedForm && typeof slottedForm.requestSubmit === 'function') {
      const onSubmit = (ev) => {
        slottedForm.removeEventListener('vk-submit', onSubmit);
        slottedForm.removeEventListener('vk-error', onError);
        this.emit('vk-submit', ev.detail);
      };
      const onError = (ev) => {
        slottedForm.removeEventListener('vk-submit', onSubmit);
        slottedForm.removeEventListener('vk-error', onError);
        this.emit('vk-error', ev.detail);
      };
      slottedForm.addEventListener('vk-submit', onSubmit, { once: true });
      slottedForm.addEventListener('vk-error', onError, { once: true });
      slottedForm.requestSubmit();
      return;
    }

    const errors = this._validate();
    if (errors.length) {
      this._showErrors(errors);
      this.emit('vk-error', { errors });
      return;
    }

    this._clearErrors();
    this.emit('vk-submit', { data: this._getData() });
  }

  _validate() {
    const errors = [];
    const seenRadioGroups = new Set();
    this.querySelectorAll('[required]').forEach((el) => {
      const label = el.getAttribute('label') || el.tagName.toLowerCase();
      const tag = el.tagName;
      let valid;
      if (BOOL_TAGS.has(tag)) {
        valid = !!el.checked;
      } else if (tag === 'VK-RADIO') {
        const name = el.getAttribute('name') || '';
        if (seenRadioGroups.has(name)) return;
        seenRadioGroups.add(name);
        const group = name
          ? Array.from(this.querySelectorAll('vk-radio')).filter((r) => r.getAttribute('name') === name)
          : [el];
        valid = group.some((r) => r.checked);
      } else {
        const value = el.value || el.getAttribute('value') || '';
        valid = String(value).trim().length > 0;
      }
      if (!valid) errors.push(`${label} is required`);
    });
    return errors;
  }

  _showErrors(errors) {
    let summary = this._shadow.querySelector('.summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'summary';
      summary.setAttribute('role', 'alert');
      summary.setAttribute('aria-live', 'assertive');
      summary.tabIndex = -1;
      this.$('form')?.prepend(summary);
    }
    summary.innerHTML = `<strong>${errors.length} error(s):</strong><ul>${errors.map((err) => `<li>${escapeHtml(err)}</li>`).join('')}</ul>`;
    summary.focus();
  }

  _clearErrors() {
    this._shadow.querySelector('.summary')?.remove();
  }

  _getData() {
    const data = {};
    this.querySelectorAll('[name]').forEach((el) => {
      const name = el.getAttribute('name');
      const tag = el.tagName;
      if (BOOL_TAGS.has(tag)) {
        data[name] = el.checked;
      } else if (tag === 'VK-RADIO') {
        if (!(name in data)) data[name] = '';
        if (el.checked) data[name] = el.value || el.getAttribute('value') || '';
      } else {
        data[name] = el.value || el.getAttribute('value') || '';
      }
    });
    return data;
  }

  _onOpen() {
    this._previouslyFocused = document.activeElement;
    this._lockScroll();
    requestAnimationFrame(() => {
      const focusables = this._getFocusable();
      const firstField = focusables.find((el) => !el.closest('.footer') && !el.classList?.contains('close'));
      (firstField || this.$('.panel'))?.focus();
    });
  }

  _onClose() {
    this._unlockScroll();
    this._clearErrors();
    const target = this._previouslyFocused;
    this._previouslyFocused = null;
    if (target && typeof target.focus === 'function') target.focus();
  }

  _lockScroll() {
    if (this._scrollLocked) return;
    this._prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  _unlockScroll() {
    if (!this._scrollLocked) return;
    document.body.style.overflow = this._prevBodyOverflow || '';
    this._scrollLocked = false;
  }

  _getFocusable() {
    const visible = (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
    const inShadow = [...this._shadow.querySelectorAll(FOCUSABLE)].filter(visible);
    const inLight = [...this.querySelectorAll(FOCUSABLE)].filter(visible);
    return [...inShadow, ...inLight];
  }

  _trapTab(e) {
    const focusables = this._getFocusable();
    if (!focusables.length) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this._shadow.activeElement || document.activeElement;
    if (!focusables.includes(active)) {
      e.preventDefault();
      first.focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  render() {
    const title = this.title || 'Form';
    const description = this.description;
    const submitting = this.submitting;
    const submitLabel = this.submitLabel;
    const cancelLabel = this.cancelLabel;
    const spinner = submitting ? '<span class="spinner" aria-hidden="true"></span>' : '';
    const disabled = submitting ? 'disabled' : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="backdrop" part="backdrop"></div>
      <div
        class="panel"
        part="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vk-form-dialog-title"
        aria-describedby="vk-form-dialog-desc"
        tabindex="-1"
        style="--max-width: ${escapeHtml(this.maxWidth)}"
      >
        <div class="header">
          <div class="header-text">
            <div class="title" id="vk-form-dialog-title">${escapeHtml(title)}</div>
            <div class="description" id="vk-form-dialog-desc">${escapeHtml(description)}</div>
          </div>
          <button class="close" part="close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="body">
          <form novalidate part="form">
            <slot></slot>
          </form>
        </div>
        <div class="footer" part="footer">
          <slot name="actions"></slot>
          <div class="footer-default">
            <button class="btn btn-cancel" part="cancel" type="button" ${disabled}>${escapeHtml(cancelLabel)}</button>
            <button class="btn btn-submit" part="submit" type="submit" form="" ${disabled} aria-busy="${submitting ? 'true' : 'false'}">${spinner}${escapeHtml(submitLabel)}</button>
          </div>
        </div>
      </div>
    `;

    const form = this.$('form');
    const submitBtn = this.$('.btn-submit');
    if (form && submitBtn) {
      submitBtn.setAttribute('form', form.id || '');
      if (!form.id) {
        form.id = `vk-form-dialog-form-${Math.random().toString(36).slice(2, 9)}`;
        submitBtn.setAttribute('form', form.id);
      }
    }

    const actionsSlot = this._shadow.querySelector('slot[name="actions"]');
    const footerDefault = this.$('.footer-default');
    if (actionsSlot && footerDefault && !this._actionsSlotBound) {
      this._actionsSlotBound = true;
      const syncActions = () => {
        const hasActions = actionsSlot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE);
        footerDefault.hidden = hasActions;
      };
      actionsSlot.addEventListener('slotchange', syncActions);
      syncActions();
    } else if (actionsSlot && footerDefault) {
      const hasActions = actionsSlot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE);
      footerDefault.hidden = hasActions;
    }
  }
}

VkFormDialog.define();
