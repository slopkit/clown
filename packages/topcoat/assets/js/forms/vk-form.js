import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const BOOL_TAGS = new Set(['VK-CHECKBOX', 'VK-SWITCH']);

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
  }

  form {
    display: block;
    width: 100%;
  }

  ::slotted(*) {
    margin-bottom: var(--vk-spacing-md);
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
`;

/**
 * @vk-component
 * Form wrapper with validation and submit handling.
 * @category forms
 * @slot default - Form fields
 * @event vk-submit - { data: Record<string, string> }
 * @event vk-error - { errors: Array }
 * @example <vk-form id="myForm"> <vk-input label="Name" name="name" required></vk-input> <vk-button type="submit">Submit</vk-button> </vk-form>
 */
export class VkForm extends VkBase {
  static tag = 'vk-form';
  static observedAttributes = [];

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('submit', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('submit', this);
  }

  // Public API so a slotted vk-button[type="submit"/"reset"] (which lives in a
  // separate shadow tree and cannot trigger the inner form) can drive the form.
  requestSubmit() {
    const form = this.$('form');
    if (form && typeof form.requestSubmit === 'function') form.requestSubmit();
    else this.handleEvent(new Event('submit', { cancelable: true }));
  }

  reset() {
    const form = this.$('form');
    if (form) form.reset();
    this._clearErrors();
  }

  handleEvent(e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    const errors = this._validate();
    if (errors.length) {
      this._showErrors(errors);
      this.emit('vk-error', { errors });
      return;
    }
    this._clearErrors();
    const data = this._getData();
    this.emit('vk-submit', { data });
  }

  _validate() {
    const errors = [];
    const seenRadioGroups = new Set();
    this.querySelectorAll('[required]').forEach(el => {
      const label = el.getAttribute('label') || el.tagName.toLowerCase();
      const tag = el.tagName;
      let valid;
      if (BOOL_TAGS.has(tag) || (tag === 'INPUT' && el.type === 'checkbox')) {
        valid = !!el.checked;
      } else if (tag === 'VK-RADIO') {
        const name = el.getAttribute('name') || '';
        if (seenRadioGroups.has(name)) return;
        seenRadioGroups.add(name);
        const group = name
          ? Array.from(this.querySelectorAll('vk-radio')).filter(r => r.getAttribute('name') === name)
          : [el];
        valid = group.some(r => r.checked);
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
      this._shadow.querySelector('form').prepend(summary);
    }
    summary.innerHTML = `<strong>${errors.length} error(s):</strong><ul>${errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}</ul>`;
    summary.focus();
  }

  _clearErrors() {
    const summary = this._shadow.querySelector('.summary');
    if (summary) summary.remove();
  }

  _getData() {
    const data = {};
    this.querySelectorAll('[name]:not([data-vk-proxy])').forEach(el => {
      const name = el.getAttribute('name');
      const tag = el.tagName;
      if (tag === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
        if (el.type === 'radio' && !(name in data)) data[name] = '';
        if (el.checked) data[name] = el.type === 'checkbox' ? (el.value === 'on' ? true : el.value) : el.value;
        else if (el.type === 'checkbox' && !(name in data)) data[name] = false;
      } else if (BOOL_TAGS.has(tag)) {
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

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <form novalidate>
        <slot></slot>
      </form>
    `;
  }
}

VkForm.define();
