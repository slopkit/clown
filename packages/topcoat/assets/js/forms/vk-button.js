import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { groupButtonStylesFor } from '@slopkit/core/vk-group-item-styles.js';
import '@slopkit/feedback/vk-spinner.js';

/**
 * Every rule targets the rendered `.btn` (inner <button> or <a>) and, for the
 * no-JS path, a slotted native <button>/<a>. `on(prefix, state)` expands one
 * logical selector into that list.
 */
const on = (prefix = '', state = '') => [
  `${prefix} .btn${state}`,
  `${prefix} ::slotted(button${state})`,
  `${prefix} ::slotted(a${state})`,
].join(',\n  ');

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
    margin-inline: calc(-1 * var(--_vk-ch, 0rem)) var(--_vk-ch, 0rem); /* set by vk-comment's actions row */
  }
  :host([block]) { display: flex; }
  ${on(':host([block])')} { width: 100%; }

  ${on()} {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    width: 100%;
    min-height: var(--vk-button-min-height, 0);
    margin: 0;
    padding: var(--vk-pad-y, 0.5rem) var(--vk-pad-x, 0.95rem);
    border: 1px solid transparent;
    border-radius: var(--vk-radius-md);
    font-family: var(--vk-font-family);
    font-size: var(--vk-btn-font, var(--vk-font-size-sm));
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    line-height: 1.4;
    text-decoration: none;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    -webkit-tap-highlight-color: transparent;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      transform var(--vk-transition-fast),
      color var(--vk-transition-fast);
  }

  ${on('', ':active')} { transform: translateY(0.5px) scale(0.99); }
  ${on('', ':focus-visible')} {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  /* Secondary (also the base when no variant matches) */
  ${on(':host')},
  ${on(':host([variant="secondary"])')} {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }
  ${on(':host([variant="secondary"])', ':hover')} { background: var(--vk-color-surface-hover); border-color: var(--vk-color-border-strong); }

  /* Primary */
  ${on(':host([variant="primary"])')} {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255,255,255,0.14);
  }
  ${on(':host([variant="primary"])', ':hover')} { background: var(--vk-color-primary-hover); box-shadow: var(--vk-shadow-sm), inset 0 1px 0 rgba(255,255,255,0.14); }
  ${on(':host([variant="primary"])', ':active')} { background: var(--vk-color-primary-active); }

  /* Subtle (tinted) */
  ${on(':host([variant="subtle"])')} {
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
    border-color: transparent;
    box-shadow: none;
  }
  ${on(':host([variant="subtle"])', ':hover')} { background: color-mix(in srgb, var(--vk-color-primary-light) 80%, var(--vk-color-primary) 8%); }

  /* Ghost */
  ${on(':host([variant="ghost"])')} {
    background: transparent;
    color: var(--vk-color-text);
    border-color: transparent;
    box-shadow: none;
  }
  ${on(':host([variant="ghost"])', ':hover')} { background: var(--vk-color-surface-hover); }

  /* Danger */
  ${on(':host([variant="danger"])')} {
    background: var(--vk-color-danger);
    color: #fff;
    border-color: transparent;
    box-shadow: var(--vk-shadow-xs), inset 0 1px 0 rgba(255,255,255,0.14);
  }
  ${on(':host([variant="danger"])', ':hover')} { background: var(--vk-color-danger-hover); }
  ${on(':host([variant="danger"])', ':focus-visible')} {
    box-shadow: 0 0 0 var(--vk-ring-width) color-mix(in srgb, var(--vk-color-danger) 38%, transparent);
  }

  /* Sizes */
  :host([size="sm"]) { --vk-pad-y: 0.3rem; --vk-pad-x: 0.7rem; --vk-btn-font: var(--vk-font-size-xs); }
  :host([size="md"]) { --vk-pad-y: 0.5rem; --vk-pad-x: 0.95rem; }
  :host([size="lg"]) { --vk-pad-y: 0.7rem; --vk-pad-x: 1.35rem; --vk-btn-font: var(--vk-font-size-base); }

  ${on(':host([icon])')} { padding: var(--vk-pad-y, 0.5rem); aspect-ratio: 1; }

  ${on('', ':disabled')},
  ${on('', '[aria-disabled="true"]')} {
    opacity: 0.55;
    cursor: not-allowed;
    pointer-events: none;
    box-shadow: none;
    transform: none;
  }

  ::slotted(vk-icon), ::slotted(svg) { flex-shrink: 0; }

  ${groupButtonStylesFor('.btn')}
`;

const BUTTON_TYPES = ['button', 'submit', 'reset'];
/** Attributes copied onto the hidden native submitter. */
const SUBMITTER_ATTRS = ['name', 'value', 'form', 'formaction', 'formmethod', 'formenctype', 'formtarget', 'formnovalidate'];

/**
 * @vk-component
 * Primary action button with variants and sizes. `href` renders a link; `type="submit"` submits the enclosing form with `name`/`value` as the submitter. Server-rendered forms that must work without JS: slot a native `<button>` or `<a>`.
 * @category forms
 * @attr variant string values=primary|secondary|subtle|ghost|danger default=primary
 * @attr size string values=sm|md|lg default=md
 * @attr type string values=button|submit|reset default=button
 * @attr href string - Render as a link with button styling
 * @attr target string - Link target (with href)
 * @attr rel string - Link rel (with href)
 * @attr download string - Link download (with href)
 * @attr name string - Submitter name sent with the form (type=submit)
 * @attr value string - Submitter value sent with the form (type=submit)
 * @attr form string - Id of the form to submit when not nested in it
 * @attr formaction string
 * @attr formmethod string
 * @attr formnovalidate boolean
 * @attr disabled boolean
 * @attr loading boolean - Shows spinner and disables
 * @attr block boolean - Full width
 * @attr icon boolean
 * @slot default - Label content, or a native `<button>` / `<a>` (no-JS path)
 * @example <vk-button variant="primary">Save</vk-button> <vk-button href="/docs" variant="secondary">Docs</vk-button> <form method="post"><vk-button type="submit" name="intent" value="publish">Publish</vk-button></form> <vk-button variant="primary"><button type="submit" name="intent" value="draft">Save draft</button></vk-button>
 */
export class VkButton extends VkBase {
  static tag = 'vk-button';
  static observedAttributes = ['variant', 'size', 'disabled', 'loading', 'block', 'icon', 'type', 'href', 'target', 'rel', 'download', ...SUBMITTER_ATTRS];

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(v) { this.toggleAttribute('disabled', v); }

  get loading() { return this.hasAttribute('loading'); }
  set loading(v) { this.toggleAttribute('loading', v); }

  get href() { return this.getAttribute('href') || ''; }
  set href(v) { this.setAttribute('href', v); }

  get name() { return this.getAttribute('name') || ''; }
  set name(v) { this.setAttribute('name', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  get type() {
    const t = this.getAttribute('type');
    return BUTTON_TYPES.includes(t) ? t : 'button';
  }
  set type(v) { this.setAttribute('type', v); }

  /** The native form this button submits (via its hidden submitter). */
  get form() {
    return this._native?.form ?? this._proxy?.form ?? null;
  }

  /** Slotted native <button>/<a> (no-JS path): the component only styles it. */
  get _native() {
    for (const el of this.children) {
      if ((el.tagName === 'BUTTON' || el.tagName === 'A') && !el.hasAttribute('data-vk-proxy')) return el;
    }
    return null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this);
    this._syncProxy();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (SUBMITTER_ATTRS.includes(name)) { this._syncProxy(); return; }
    super.attributeChangedCallback(name, oldVal, newVal);
    this._syncProxy();
  }

  /**
   * A custom element cannot be a form's submitter, so `type="submit"` keeps a
   * hidden native <button type="submit"> child. Clicking vk-button clicks it:
   * the form gets `event.submitter`, the `name`/`value` pair, `formaction` &c.,
   * and implicit submission (Enter in a field) works as with a native button.
   */
  _syncProxy() {
    // Not before it is in a document: Lit sets a template's attributes while it
    // counts the template's nodes, and a new child there moves its bindings.
    if (!this.isConnected) return;
    let proxy = this.querySelector(':scope > button[data-vk-proxy]');
    const wanted = this.type === 'submit' && !this.href && !this._native;
    if (!wanted) {
      proxy?.remove();
      this._proxy = null;
      return;
    }
    if (!proxy) {
      proxy = document.createElement('button');
      proxy.type = 'submit';
      proxy.hidden = true;
      proxy.tabIndex = -1;
      proxy.slot = 'vk-submitter';
      proxy.setAttribute('data-vk-proxy', '');
      proxy.setAttribute('aria-hidden', 'true');
      this.append(proxy);
    }
    for (const a of SUBMITTER_ATTRS) {
      if (this.hasAttribute(a)) proxy.setAttribute(a, this.getAttribute(a));
      else proxy.removeAttribute(a);
    }
    proxy.disabled = this.disabled || this.loading;
    this._proxy = proxy;
  }

  handleEvent(e) {
    if (e.type !== 'click') return;
    if (this._native || this.href) return;
    if (e.target === this._proxy) return;
    if (this.disabled || this.loading) return;
    const type = this.type;
    if (type !== 'submit' && type !== 'reset') return;
    if (type === 'submit' && this._proxy?.form) {
      this._proxy.click();
      return;
    }
    const form = this.closest('form') || this.closest('vk-form');
    if (!form) return;
    if (type === 'submit') {
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else if (typeof form.submit === 'function') form.submit();
    } else if (typeof form.reset === 'function') {
      form.reset();
    }
  }

  render() {
    if (this._native) {
      this._shadow.innerHTML = `<style>${styles}</style><slot></slot>`;
      return;
    }
    const loadingHtml = this.loading
      ? '<vk-spinner size="sm" style="--vk-spinner-size: 1em; --vk-spinner-color: currentColor" aria-hidden="true"></vk-spinner>'
      : '';
    const inactive = this.disabled || this.loading;
    if (this.href) {
      const linkAttrs = [
        inactive ? 'aria-disabled="true"' : `href="${escapeHtml(this.href)}"`,
        ...['target', 'rel', 'download'].filter((a) => this.hasAttribute(a))
          .map((a) => `${a}="${escapeHtml(this.getAttribute(a))}"`),
        this.loading ? 'aria-busy="true"' : '',
      ].filter(Boolean).join(' ');
      this._shadow.innerHTML = `
        <style>${styles}</style>
        <a class="btn" ${linkAttrs} part="button">${loadingHtml}<slot></slot></a>
      `;
      return;
    }
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <button class="btn" type="${this.type}" ${inactive ? 'disabled' : ''} ${this.loading ? 'aria-busy="true"' : ''} part="button">
        ${loadingHtml}
        <slot></slot>
      </button>
    `;
  }
}

VkButton.define();
