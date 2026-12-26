import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const CURRENT = '[aria-current]:not([aria-current="false"])';

const styles = `
  :host {
    display: inline-flex;
    max-width: 100%;
    font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
  }
  .group {
    display: flex;
    flex: 1;
    min-width: 0;
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md); overflow: hidden; background: var(--vk-color-surface-sunken);
  }
  button, ::slotted(a) {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--vk-spacing-xs);
    box-sizing: border-box;
    border: none; background: transparent; padding: 0.4rem 0.85rem; cursor: pointer;
    color: var(--vk-color-text-secondary); font: inherit; text-decoration: none; white-space: nowrap;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
    border-right: 1px solid var(--vk-color-border);
  }
  button:last-child, ::slotted(a:last-child) { border-right: none; }
  button[aria-pressed="true"], ::slotted(a${CURRENT}) {
    background: var(--vk-color-surface); color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-xs); font-weight: var(--vk-font-weight-medium);
  }
  button:hover:not([aria-pressed="true"]), ::slotted(a:hover:not(${CURRENT})) { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  button:focus-visible, ::slotted(a:focus-visible) { outline: none; box-shadow: inset var(--vk-shadow-focus); z-index: 1; }

  /* Stretch: fill the row, items share the width */
  :host([full]) { display: flex; width: 100%; }
  :host([full]) button, :host([full]) ::slotted(a) { flex: 1; min-height: 36px; }

  /* Wrap: many items (e.g. one per project) — separate chips that wrap onto new lines */
  :host([wrap]) { display: block; }
  :host([wrap]) .group {
    flex-wrap: wrap; gap: var(--vk-spacing-xs);
    border: 0; border-radius: 0; overflow: visible; background: none;
  }
  :host([wrap]) button, :host([wrap]) ::slotted(a) {
    min-height: 30px; padding: 0 0.65rem;
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-sm);
    color: var(--vk-color-text-secondary);
  }
  :host([wrap]) button:last-child, :host([wrap]) ::slotted(a:last-child) { border-right: 1px solid var(--vk-color-border); }
  :host([wrap]) button[aria-pressed="true"], :host([wrap]) ::slotted(a${CURRENT}) {
    color: var(--vk-color-text); border-color: var(--vk-color-primary);
    background: var(--vk-color-primary-subtle, var(--vk-color-primary-light)); box-shadow: none;
  }
  :host([wrap]) button:hover:not([aria-pressed="true"]), :host([wrap]) ::slotted(a:hover:not(${CURRENT})) {
    background: transparent; color: var(--vk-color-text); border-color: var(--vk-color-border-strong);
  }
`;

/**
 * @vk-component
 * Single-select segmented control. With <a href> children it is a link switcher (sort order, admin section) that works without JS.
 * @category forms
 * @attr options string - Button mode: comma list or JSON [{label,value}]
 * @attr value string - Button mode: selected value
 * @attr label string - Accessible name (link mode: the <nav>; button mode: the group)
 * @attr wrap boolean - Separate chips that wrap onto new lines, for many items
 * @attr full boolean - Fill the available width; items share it
 * @slot default - Link mode: <a href> items, the current one with aria-current="page"
 * @event vk-change - { value: string } (button mode)
 * @example <vk-segmented label="Sort"><a href="?sort=top" aria-current="page">Top</a><a href="?sort=new">New</a></vk-segmented>
 */
export class VkSegmented extends VkBase {
  static tag = 'vk-segmented';
  static observedAttributes = ['options', 'value', 'label'];

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  get linkMode() { return !this.hasAttribute('options') && !!this.querySelector(':scope > a'); }

  attributeChangedCallback(name, oldVal, newVal) {
    // Only the pressed state changes with the value: rebuilding the buttons
    // would drop the focus from the one just used.
    if (name === 'value' && oldVal !== newVal && this.$('button')) {
      this._press();
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  _press() {
    const buttons = [...this.$$('button')];
    const val = this.value || buttons[0]?.dataset.value;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.value === val));
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const val = btn.dataset.value;
    if (!val || val === this.value) return;
    this.value = val;
    this.emit('vk-change', { value: val });
  }

  _parseOptions() {
    const raw = this.getAttribute('options') || '';
    if (!raw) return [];
    if (raw.startsWith('[')) {
      try { return JSON.parse(raw); } catch { return []; }
    }
    return raw.split(',').map((s) => ({ label: s.trim(), value: s.trim() }));
  }

  render() {
    const label = this.getAttribute('label');
    const aria = label ? ` aria-label="${escapeHtml(label)}"` : '';
    if (this.linkMode) {
      this._shadow.innerHTML = `<style>${styles}</style><nav class="group" part="group"${aria}><slot></slot></nav>`;
      return;
    }
    const options = this._parseOptions();
    const val = this.value || options[0]?.value || '';
    const btns = options.map((o) => {
      const v = o.value ?? o.label;
      return `<button type="button" part="item" data-value="${escapeHtml(v)}" aria-pressed="${v === val}">${escapeHtml(o.label ?? v)}</button>`;
    }).join('');
    this._shadow.innerHTML = `<style>${styles}</style><div class="group" part="group" role="group"${aria}>${btns}</div>`;
  }
}

VkSegmented.define();
