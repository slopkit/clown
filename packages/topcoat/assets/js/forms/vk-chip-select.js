import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { nextId } from '@slopkit/core/vk-form-control.js';
import { adoptLightStyles } from '@slopkit/core/vk-light-styles.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    color: var(--vk-color-text);
  }
  :host([hidden]) { display: none; }

  .label {
    display: block;
    margin-bottom: var(--vk-spacing-xs);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text);
    letter-spacing: var(--vk-tracking-snug);
  }
  .label .count {
    margin-inline-start: var(--vk-spacing-xs);
    font-weight: var(--vk-font-weight-normal);
    color: var(--vk-color-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vk-spacing-xs);
  }

  .hint {
    display: block;
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.4;
  }
  :host([error]) .hint { color: var(--vk-color-danger-text); }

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
 * Chip looks live in light DOM: the native checkbox sits inside the author's
 * <label>, which ::slotted() cannot reach. The same rules (for the
 * not-yet-defined state) are in slopkit-ui.css.
 */
const lightStyles = `
  :where(vk-chip-select) > label {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    box-sizing: border-box;
    min-height: 2rem;
    padding: 0.25rem 0.7rem;
    border: 1px solid var(--vk-color-border-strong);
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-secondary);
    font-family: var(--vk-font-mono, ui-monospace, monospace);
    font-size: 0.8125rem;
    font-weight: var(--vk-font-weight-medium);
    line-height: 1.2;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: border-color var(--vk-transition-fast), background-color var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  :where(vk-chip-select) > label > input[type="checkbox"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  :where(vk-chip-select) > label::before {
    content: '';
    display: none;
    flex-shrink: 0;
    width: 0.6em;
    height: 0.35em;
    margin: 0 0.1em 0.2em;
    border-left: 2px solid var(--vk-color-primary);
    border-bottom: 2px solid var(--vk-color-primary);
    transform: rotate(-45deg);
  }
  :where(vk-chip-select) > label:has(> input:checked) {
    border-color: var(--vk-color-primary);
    background: var(--vk-color-primary-subtle);
    color: var(--vk-color-text);
  }
  :where(vk-chip-select) > label:has(> input:checked)::before { display: block; }
  :where(vk-chip-select) > label:has(> input:focus-visible) {
    outline: none;
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }
  :where(vk-chip-select) > label:has(> input:disabled),
  :where(vk-chip-select[data-full]) > label:not(:has(> input:checked)) {
    opacity: 0.5;
    cursor: not-allowed;
  }
  :where(vk-chip-select[error]) > label { border-color: var(--vk-color-danger); }
  @media (hover: hover) and (pointer: fine) {
    :where(vk-chip-select:not([data-full])) > label:not(:has(> input:disabled)):hover,
    :where(vk-chip-select[data-full]) > label:has(> input:checked):hover {
      border-color: var(--vk-color-text-muted);
      color: var(--vk-color-text);
    }
    :where(vk-chip-select) > label:has(> input:checked):hover { border-color: var(--vk-color-primary); }
  }
`;

/**
 * @vk-component
 * Multi-select drawn as toggle chips. Each chip is a native checkbox inside a `<label>` in light DOM, so a server-rendered `<form>` posts every chosen value under the same name (`project=pot&project=rig`) with JS on or off, and keyboard focus and Space toggling stay native. `slopkit-ui.css` styles the chips before the element is defined. Without slotted labels, `name` + `options` generate them.
 * @category forms
 * @attr label string - Group label
 * @attr hint string - Help text under the chips
 * @attr error string - Error message (sets invalid state)
 * @attr max number - Most chips that can be on at once (others are blocked and announced)
 * @attr required boolean - At least one chip must be on (validated on the first checkbox)
 * @attr disabled boolean - Disables every checkbox
 * @attr name string - Field name for generated chips (options mode)
 * @attr options string - JSON [{ value, label?, checked? }] — generates the chips when no `<label>` is slotted
 * @slot default - `<label><input type="checkbox" name="…" value="…"> Text</label>` per chip (primary path for server-rendered forms)
 * @event vk-change - { values: string[], value: string, checked: boolean } — a chip was toggled
 * @example <vk-chip-select label="Projects" hint="Pick every Project it changes." max="3"><label><input type="checkbox" name="project" value="clown"> Clown</label><label><input type="checkbox" name="project" value="pot" checked> Pot</label><label><input type="checkbox" name="project" value="rig"> Rig</label></vk-chip-select>
 */
export class VkChipSelect extends VkBase {
  static tag = 'vk-chip-select';
  static observedAttributes = ['label', 'hint', 'error', 'max', 'required', 'disabled', 'name', 'options'];

  get _fieldId() { return this.__fieldId || (this.__fieldId = nextId('vk-chip-select')); }

  /** Native checkboxes, in DOM order. */
  get inputs() {
    return [...this.children]
      .filter((el) => el.tagName === 'LABEL')
      .map((label) => label.querySelector(':scope > input[type="checkbox"]'))
      .filter(Boolean);
  }

  get values() { return this.inputs.filter((i) => i.checked).map((i) => i.value); }
  set values(list) {
    const set = new Set((list || []).map(String));
    for (const input of this.inputs) input.checked = set.has(input.value);
    this._sync();
  }

  get max() {
    const n = parseInt(this.getAttribute('max') || '', 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  connectedCallback() {
    adoptLightStyles(this, 'vk-chip-select', lightStyles);
    if (!this._init) {
      this._init = true;
      this.addEventListener('click', this);
      this.addEventListener('change', this);
      this._shadow.addEventListener('slotchange', () => this._sync());
      this._form = this.closest('form');
      this._form?.addEventListener('reset', this._onReset = () => queueMicrotask(() => this._sync()));
    }
    this._generate();
    super.connectedCallback();
    this._sync();
  }

  disconnectedCallback() {
    this._form?.removeEventListener('reset', this._onReset);
    this._form = null;
    this._init = false;
    this.removeEventListener('click', this);
    this.removeEventListener('change', this);
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'options' || name === 'name') this._generate();
    if (name !== 'max' && name !== 'required' && name !== 'disabled' && this._shadow.firstChild) this.render();
    this._sync();
  }

  /** Options mode: build light-DOM labels from `options` when the author slotted none. */
  _generate() {
    if (!this.isConnected) return;
    const authored = [...this.children].some((el) => el.tagName === 'LABEL' && !el.hasAttribute('data-vk-gen'));
    this.querySelectorAll(':scope > label[data-vk-gen]').forEach((el) => el.remove());
    if (authored || !this.hasAttribute('options')) return;
    let opts = [];
    try { opts = JSON.parse(this.getAttribute('options') || '[]'); } catch { opts = []; }
    if (!Array.isArray(opts)) return;
    const name = this.getAttribute('name') || '';
    for (const opt of opts) {
      const o = typeof opt === 'object' && opt ? opt : { value: String(opt) };
      const label = document.createElement('label');
      label.setAttribute('data-vk-gen', '');
      const input = document.createElement('input');
      input.type = 'checkbox';
      if (name) input.name = name;
      input.value = String(o.value ?? '');
      input.checked = !!o.checked;
      label.append(input, ` ${o.label ?? o.value ?? ''}`);
      this.append(label);
    }
  }

  handleEvent(e) {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox' || !this.inputs.includes(input)) return;
    if (e.type === 'click') {
      // Block turning on one more chip than `max` allows.
      if (input.checked && this.max && this.values.length > this.max) {
        e.preventDefault();
        this._announce(`You can pick up to ${this.max}.`);
      }
      return;
    }
    if (e.type === 'change') {
      this._sync();
      const label = input.closest('label')?.textContent.trim() || input.value;
      this._announce(`${label} ${input.checked ? 'selected' : 'removed'}. ${this.values.length} selected.`);
      this.emit('vk-change', { values: this.values, value: input.value, checked: input.checked });
    }
  }

  _announce(text) {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = text; });
  }

  _sync() {
    const inputs = this.inputs;
    const count = inputs.filter((i) => i.checked).length;
    const full = !!this.max && count >= this.max;
    this.toggleAttribute('data-full', full);
    const disabled = this.hasAttribute('disabled');
    for (const input of inputs) {
      if (disabled) {
        if (!input.disabled) input.__vkChipDisabled = input.disabled = true;
      } else if (input.__vkChipDisabled) {
        input.disabled = input.__vkChipDisabled = false;
      }
      if (full && !input.checked) input.setAttribute('aria-disabled', 'true');
      else input.removeAttribute('aria-disabled');
    }
    // `required`: at least one. Validity lives on the first checkbox so the
    // browser's own form validation reports it.
    const first = inputs[0];
    for (const input of inputs) if (input !== first && input.__vkChipRequired) { input.setCustomValidity(''); input.__vkChipRequired = false; }
    if (first) {
      const missing = this.hasAttribute('required') && count === 0;
      if (missing) {
        first.setCustomValidity('Pick at least one.');
        first.__vkChipRequired = true;
      } else if (first.__vkChipRequired) {
        first.setCustomValidity('');
        first.__vkChipRequired = false;
      }
    }
    const counter = this.$('.count');
    if (counter) counter.textContent = this.max ? `${count}/${this.max}` : '';
  }

  render() {
    const id = this._fieldId;
    const label = this.getAttribute('label') || '';
    const hasError = this.hasAttribute('error');
    const message = (this.getAttribute('error') || '') || this.getAttribute('hint') || '';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div role="group" part="group"
        ${label ? `aria-labelledby="${id}-label"` : ''}
        ${message ? `aria-describedby="${id}-hint"` : ''}
        ${hasError ? 'aria-invalid="true"' : ''}>
        ${label ? `<span class="label" id="${id}-label" part="label">${escapeHtml(label)}<span class="count" aria-hidden="true"></span></span>` : ''}
        <div class="chips" part="chips"><slot></slot></div>
      </div>
      ${message ? `<div class="hint" id="${id}-hint" part="hint"${hasError ? ' role="alert"' : ''}>${escapeHtml(message)}</div>` : ''}
      <span class="live sr-only" aria-live="polite"></span>
    `;
  }
}

VkChipSelect.define();
