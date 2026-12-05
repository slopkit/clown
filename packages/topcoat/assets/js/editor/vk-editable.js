import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const iconCheck = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const iconClose = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
const iconEdit = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';

const styles = `
  :host {
    display: block;
    position: relative;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-base);
    font-weight: var(--vk-font-weight-normal);
    line-height: var(--vk-line-height);
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  :host([editing]) {
    cursor: default;
  }

  .content {
    min-height: 1.5em;
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm);
    outline: none;
    border-radius: var(--vk-radius-md);
    border: 1px solid transparent;
    background: transparent;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }

  :host(:not([editing])) .content {
    padding-right: calc(var(--vk-spacing-sm) + 1.25rem);
  }

  :host(:not([editing]):hover) .content {
    background: var(--vk-color-surface-hover);
    border-color: var(--vk-color-border);
  }

  :host(:not([editing])) .content:focus-visible {
    outline: none;
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  :host([editing]) .content {
    cursor: text;
    background: var(--vk-color-surface);
    border-color: var(--vk-color-border-strong);
    box-shadow: var(--vk-shadow-xs);
  }

  :host([editing]) .content:focus {
    border-color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-focus);
  }

  .edit-hint {
    position: absolute;
    top: 50%;
    right: var(--vk-spacing-sm);
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.25rem;
    height: 1.25rem;
    color: var(--vk-color-text-muted);
    opacity: 0;
    pointer-events: none;
    transition:
      opacity var(--vk-transition-fast),
      color var(--vk-transition-fast);
  }

  :host(:not([editing]):hover) .edit-hint {
    opacity: 1;
    color: var(--vk-color-text-secondary);
  }

  .edit-hint svg,
  .toolbar button svg {
    width: 0.875rem;
    height: 0.875rem;
    stroke: currentColor;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .toolbar {
    display: none;
    position: absolute;
    top: 0;
    right: 0;
    transform: translateY(calc(-100% - var(--vk-spacing-xs)));
    align-items: center;
    gap: var(--vk-spacing-2xs);
    background: var(--vk-color-surface);
    padding: var(--vk-spacing-2xs);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md);
    box-shadow: var(--vk-shadow-md);
    z-index: 10;
  }

  :host([editing]) .toolbar {
    display: flex;
  }

  .toolbar button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--vk-radius-sm);
    background: transparent;
    color: var(--vk-color-text-secondary);
    cursor: pointer;
    line-height: 0;
    transition:
      background var(--vk-transition-fast),
      border-color var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast),
      color var(--vk-transition-fast),
      transform var(--vk-transition-fast);
  }

  .toolbar button:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .toolbar button:active {
    transform: scale(0.96);
  }

  .toolbar .save {
    background: var(--vk-color-primary);
    color: var(--vk-color-on-primary);
    border-color: transparent;
    box-shadow: var(--vk-shadow-xs);
  }

  .toolbar .save:hover {
    background: var(--vk-color-primary-hover);
    box-shadow: var(--vk-shadow-sm);
  }

  .toolbar .save:active {
    background: var(--vk-color-primary-active);
  }

  .toolbar .cancel {
    background: transparent;
    color: var(--vk-color-text-muted);
    border-color: transparent;
  }

  .toolbar .cancel:hover {
    background: var(--vk-color-surface-hover);
    color: var(--vk-color-text);
  }
`;

/**
 * @vk-component
 * Click-to-edit inline text field.
 * @category editor
 * @attr value string
 * @attr editing boolean
 * @slot default - Main content
 * @event vk-edit-start - {}
 * @event vk-save - { value: string }
 * @event vk-cancel - {}
 * @example <vk-editable value="Click to edit"></vk-editable>
 */
export class VkEditable extends VkBase {
  static tag = 'vk-editable';
  static observedAttributes = ['editing', 'value'];

  get editing() { return this.hasAttribute('editing'); }
  set editing(v) { this.toggleAttribute('editing', v); }

  get value() { return this.getAttribute('value') || this.textContent.trim(); }
  set value(v) { this.setAttribute('value', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
    this._shadow.addEventListener('blur', this, true);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
    this._shadow.removeEventListener('blur', this, true);
  }

  handleEvent(e) {
    if (e.type === 'click') {
      if (e.target.closest('.save')) { this._save(); return; }
      if (e.target.closest('.cancel')) { this._cancel(); return; }
      if (!this.editing) this._startEdit();
      return;
    }

    if (e.type === 'keydown') {
      if (!this.editing) {
        // Activate the button-like affordance with Enter or Space.
        if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.content')) {
          e.preventDefault();
          this._startEdit();
        }
        return;
      }
      // Editing: commit on Enter (allow Shift+Enter for newlines), cancel on Escape.
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this._save();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this._cancel();
      }
      return;
    }

    if (e.type === 'blur' && this.editing) {
      const related = e.relatedTarget;
      if (related && this._shadow.contains(related)) return;
      if (related && this.contains(related)) return;
      this._save();
    }
  }

  _startEdit() {
    if (this.editing) return;
    this.editing = true;
    this.emit('vk-edit-start');
    requestAnimationFrame(() => {
      const content = this._shadow.querySelector('.content');
      if (!content) return;
      content.focus();
      this._placeCaretAtEnd(content);
    });
  }

  _placeCaretAtEnd(el) {
    const selection = this._shadow.getSelection ? this._shadow.getSelection() : window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  _refocusDisplay() {
    requestAnimationFrame(() => {
      const content = this._shadow.querySelector('.content');
      if (content) content.focus();
    });
  }

  _save() {
    if (!this.editing) return;
    const content = this._shadow.querySelector('.content');
    const val = content ? content.innerText : '';
    this.value = val;
    this.editing = false;
    this.emit('vk-save', { value: val });
    this._refocusDisplay();
  }

  _cancel() {
    if (!this.editing) return;
    this.editing = false;
    this.render();
    this.emit('vk-cancel');
    this._refocusDisplay();
  }

  render() {
    const value = escapeHtml(this.value);
    const editing = this.editing;

    if (editing) {
      this._shadow.innerHTML = `
        <style>${styles}</style>
        <div class="content" contenteditable="true" part="content"
             role="textbox" aria-multiline="true" aria-label="Editable text">${value}</div>
        <div class="toolbar" part="toolbar" role="toolbar" aria-label="Editing actions">
          <button class="save" type="button" part="save" aria-label="Save">${iconCheck}</button>
          <button class="cancel" type="button" part="cancel" aria-label="Cancel">${iconClose}</button>
        </div>
      `;
    } else {
      this._shadow.innerHTML = `
        <style>${styles}</style>
        <div class="content" part="content" role="button" tabindex="0"
             aria-label="Edit text">${value}</div>
        <span class="edit-hint" aria-hidden="true">${iconEdit}</span>
      `;
    }
  }
}

VkEditable.define();
