import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { nativeChild, nextId, wireNativeField } from '@slopkit/core/vk-form-control.js';
import { fileMatchesAccept, requestUpload } from '@slopkit/core/vk-upload.js';
import '@slopkit/typography/vk-markdown.js';
import '@slopkit/forms/vk-file-input.js';
import '@slopkit/media/vk-icon.js';

const DEFAULT_ACCEPT = 'image/png,image/jpeg,image/gif,image/webp';

const isMac = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent || '');
const MOD = isMac ? '⌘' : 'Ctrl+';

/** Toolbar: [action, icon, label, shortcut key] */
const TOOLS = [
  ['heading', 'heading', 'Heading', ''],
  ['bold', 'bold', 'Bold', 'B'],
  ['italic', 'italic', 'Italic', 'I'],
  ['link', 'link', 'Link', 'K'],
  ['list', 'list', 'Bulleted list', ''],
  ['quote', 'quote', 'Quote', ''],
  ['code', 'code', 'Code', 'E'],
  ['image', 'image_plus', 'Add an image', ''],
];
const SHORTCUTS = { b: 'bold', i: 'italic', k: 'link', e: 'code' };

const styles = `
  :host {
    display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); color: var(--vk-color-text);
    --_font: var(--vk-markdown-editor-font, var(--vk-font-mono));
  }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  ::slotted([slot="label"]) { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-semibold, 600); color: var(--vk-color-text); }
  ::slotted([slot="hint"]) { display: block; margin-top: var(--vk-spacing-xs); font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted); }
  :host([error]) ::slotted([slot="hint"]) { color: var(--vk-color-danger-text); }
  .editor {
    position: relative;
    border: 1px solid var(--vk-color-border-strong); border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface-sunken);
    transition: border-color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .editor:focus-within { border-color: var(--vk-color-primary); box-shadow: 0 0 0 1px var(--vk-color-primary); }
  :host([error]) .editor { border-color: var(--vk-color-danger); }
  .editor.drag { border-color: var(--vk-color-primary); border-style: dashed; }
  .bar {
    display: flex; flex-wrap: wrap; align-items: center; gap: 2px var(--vk-spacing-sm);
    padding: var(--vk-spacing-xs) 6px; border-bottom: 1px solid var(--vk-color-border);
  }
  [role="tablist"] { display: flex; gap: 2px; margin-right: auto; }
  .tab {
    height: 30px; padding: 0 10px; border: 0; border-radius: var(--vk-radius-xs) var(--vk-radius-xs) 0 0; background: none; cursor: pointer;
    font: inherit; font-size: var(--vk-font-size-sm); font-weight: var(--vk-font-weight-semibold, 600);
    color: var(--vk-color-text-muted);
    transition: color var(--vk-transition-fast), box-shadow var(--vk-transition-fast);
  }
  .tab:hover { color: var(--vk-color-text); }
  .tab[aria-selected="true"] { color: var(--vk-color-text); box-shadow: inset 0 -2px var(--vk-color-primary); }
  [role="toolbar"] { display: flex; flex-wrap: wrap; gap: 2px; }
  .tool {
    width: 30px; height: 30px; display: inline-grid; place-items: center; padding: 0;
    border: 0; border-radius: var(--vk-radius-xs); background: none; cursor: pointer;
    color: var(--vk-color-text-muted);
    transition: color var(--vk-transition-fast), background-color var(--vk-transition-fast);
  }
  .tool:hover:not(:disabled) { color: var(--vk-color-text); background: var(--vk-color-surface-hover); }
  .tool:disabled { opacity: 0.4; cursor: default; }
  .tab:focus-visible, .tool:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: -2px; }
  ::slotted(textarea) {
    box-sizing: border-box; display: block; width: 100%; min-height: 8rem; margin: 0;
    padding: 14px; border: 0; outline: none; background: transparent; resize: vertical;
    font: var(--vk-font-size-sm)/1.7 var(--_font); color: var(--vk-color-text);
  }
  .preview {
    box-sizing: border-box; min-height: 8rem; padding: 14px; overflow-wrap: anywhere;
    background: var(--vk-color-surface);
  }
  .preview .empty { margin: 0; color: var(--vk-color-text-muted); font-style: italic; }
  [hidden] { display: none !important; }
  .foot {
    display: flex; flex-wrap: wrap; align-items: center; gap: var(--vk-spacing-xs) var(--vk-spacing-sm);
    padding: 4px 6px 4px 12px; border-top: 1px dashed var(--vk-color-border-strong);
  }
  .foot vk-file-input { flex: 1 1 16rem; min-width: 0; }
  .foot vk-file-input::part(wrap) { padding: 0; border: 0; background: none; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--vk-spacing-xs); margin-left: auto; }
  .actions:not(.has) { display: none; }
  @media (prefers-reduced-motion: reduce) {
    .editor, .tab, .tool { transition: none; }
  }
`;

/**
 * @vk-component
 * Markdown field with Write/Preview tabs, a formatting toolbar and image uploads. Slot a native `<textarea name>`: it posts with the form, and without JS it is a plain textarea. Preview renders through `vk-markdown`. Drop, paste or pick images: each fires a cancelable `vk-upload` ({ file, reject(message), respondWith(promise of {url} or url), progress(percent), signal }); unhandled, it POSTs multipart to `upload-url` (field `upload-field`) and expects JSON `{"url": "…"}`. A placeholder `![Uploading name…]()` holds the spot and becomes `![name](url)`; progress and errors show per file. Shortcuts: Ctrl/Cmd+B bold, +I italic, +K link, +E code.
 * @category editor
 * @attr label string
 * @attr hint string - Help line under the field
 * @attr error string - Error message (sets invalid state)
 * @attr name string - Field name when no textarea is slotted (one is generated)
 * @attr value string - Initial text when no textarea is slotted
 * @attr placeholder string - Placeholder when no textarea is slotted
 * @attr rows number default=8 - Rows when no textarea is slotted
 * @attr upload-url string - POST images here (multipart); enables uploads
 * @attr upload-field string default=file - Multipart field name for the file
 * @attr uploads boolean - Enable uploads without `upload-url` (handle `vk-upload` with respondWith)
 * @attr accept string default=image/png,image/jpeg,image/gif,image/webp - Files that may be uploaded
 * @attr upload-hint string - Text in the upload strip (default "Drop or paste images, or browse")
 * @attr mode string values=write|preview default=write - Active tab
 * @attr disabled boolean
 * @slot default - Native `<textarea name>` (posts with the form)
 * @slot label - Optional `<label>` (otherwise generated from `label`)
 * @slot actions - Buttons at the end of the bottom strip (e.g. a submit button for a comment composer)
 * @slot hint - Optional hint element (otherwise generated from `hint`)
 * @event vk-upload - Cancelable, before each upload: { file, reject(message), respondWith(promise), progress(percent), signal }
 * @event vk-uploaded - { file: File, url: string, response: object }
 * @event vk-mode - { mode: 'write' | 'preview' }
 * @css-var --vk-markdown-editor-font - Font of the text area (default `--vk-font-mono`)
 * @example <vk-markdown-editor label="Description" hint="Markdown. Images are uploaded to the hub." upload-url="/uploads" upload-hint="Drop images here or paste them. PNG, JPEG or WebP, up to 5 MB. Or">
 *   <textarea name="body" rows="10" required></textarea>
 * </vk-markdown-editor>
 */
export class VkMarkdownEditor extends VkBase {
  static tag = 'vk-markdown-editor';
  static observedAttributes = ['label', 'hint', 'error', 'disabled', 'upload-url', 'uploads', 'accept', 'upload-hint', 'mode'];

  /** @type {Map<string, { controller: AbortController, placeholder: string }>} */
  _uploads = new Map();

  get mode() { return this.getAttribute('mode') === 'preview' ? 'preview' : 'write'; }
  set mode(v) { this.setAttribute('mode', v === 'preview' ? 'preview' : 'write'); }

  get value() { return this._native?.value ?? ''; }
  set value(v) {
    if (!this._native) return;
    this._native.value = v == null ? '' : String(v);
    if (this.mode === 'preview') this._renderPreview();
  }

  /** The slotted (or generated) native textarea. */
  get textarea() { return this._native; }

  get _uploadsEnabled() { return this.hasAttribute('upload-url') || this.hasAttribute('uploads'); }
  get _accept() { return this.getAttribute('accept') || DEFAULT_ACCEPT; }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._uid = nextId('vk-mde');
      this._native = nativeChild(this, 'textarea') || this._createTextarea();
      for (const t of ['keydown', 'paste', 'dragenter', 'dragover', 'dragleave', 'drop']) this.addEventListener(t, this);
      for (const t of ['click', 'keydown', 'vk-change', 'vk-file-remove']) this._shadow.addEventListener(t, this);
      this._shadow.addEventListener('slotchange', (e) => {
        if (e.target.name === 'actions') this._syncActions();
      });
    }
    super.connectedCallback();
  }

  disconnectedCallback() {
    this._uploads.forEach((u) => u.controller.abort());
  }

  _createTextarea() {
    const ta = document.createElement('textarea');
    if (this.hasAttribute('name')) ta.name = this.getAttribute('name');
    if (this.hasAttribute('placeholder')) ta.placeholder = this.getAttribute('placeholder');
    ta.rows = Number(this.getAttribute('rows')) || 8;
    ta.value = this.getAttribute('value') || '';
    this.append(ta);
    return ta;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._init) return;
    if (name === 'mode') { this._applyMode(); return; }
    this.render();
  }

  // ---- events ---------------------------------------------------------

  handleEvent(e) {
    const disabled = this.hasAttribute('disabled') || this._native?.disabled;
    switch (e.type) {
      case 'click': {
        const tab = e.target.closest?.('.tab');
        if (tab) { this._selectTab(tab.dataset.mode); return; }
        const tool = e.target.closest?.('.tool');
        if (tool && !disabled) this.format(tool.dataset.action);
        return;
      }
      case 'keydown':
        if (e.currentTarget === this) { this._onTextKey(e); return; }
        this._onShadowKey(e);
        return;
      case 'paste':
        if (e.target === this._native && this._uploadsEnabled && !disabled) this._onPaste(e);
        return;
      case 'dragenter':
      case 'dragover':
        if (!this._uploadsEnabled || disabled || !e.dataTransfer?.types?.includes('Files')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        this.$('.editor')?.classList.add('drag');
        return;
      case 'dragleave':
        if (!this.contains(e.relatedTarget) && !this._shadow.contains(e.relatedTarget)) this.$('.editor')?.classList.remove('drag');
        return;
      case 'drop':
        this.$('.editor')?.classList.remove('drag');
        if (e.defaultPrevented || !this._uploadsEnabled || disabled) return;
        if (!e.dataTransfer?.files?.length) return;
        e.preventDefault();
        if (this.mode === 'preview') this._selectTab('write', false);
        this.upload([...e.dataTransfer.files]);
        return;
      case 'vk-change':
        // Picked or dropped on the upload strip: we upload and list them ourselves.
        e.preventDefault();
        e.stopPropagation();
        if (this.mode === 'preview') this._selectTab('write', false);
        this.upload(e.detail.files);
        return;
      case 'vk-file-remove': {
        e.stopPropagation();
        const up = this._uploads.get(e.detail.id);
        if (up) up.controller.abort();
        return;
      }
      default:
    }
  }

  _onTextKey(e) {
    if (e.target !== this._native || e.altKey || !(e.ctrlKey || e.metaKey) || e.shiftKey) return;
    const action = SHORTCUTS[e.key.toLowerCase()];
    if (!action || this.hasAttribute('disabled')) return;
    e.preventDefault();
    this.format(action);
  }

  _onShadowKey(e) {
    const tab = e.target.closest?.('.tab');
    const tool = e.target.closest?.('.tool');
    const group = tab ? [...this.$$('.tab')] : tool ? [...this.$$('.tool:not(:disabled)')] : null;
    if (!group) return;
    const i = group.indexOf(tab || tool);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % group.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + group.length) % group.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = group.length - 1;
    if (next < 0) return;
    e.preventDefault();
    if (tab) { this._selectTab(group[next].dataset.mode); return; }
    group.forEach((b, j) => { b.tabIndex = j === next ? 0 : -1; });
    group[next].focus();
  }

  _onPaste(e) {
    const data = e.clipboardData;
    const files = [...(data?.files || [])];
    if (!files.length || data.types.includes('text/plain')) return;
    e.preventDefault();
    this.upload(files);
  }

  _selectTab(mode, focus = true) {
    this.mode = mode;
    if (focus) this.$(`.tab[data-mode="${mode}"]`)?.focus();
  }

  _applyMode() {
    const preview = this.mode === 'preview';
    const writePanel = this.$('.write');
    const previewPanel = this.$('.preview');
    if (!writePanel || !previewPanel) return;
    if (preview) {
      previewPanel.style.minHeight = `${Math.max(writePanel.offsetHeight, 0) || 0}px`;
      this._renderPreview();
    }
    writePanel.hidden = preview;
    previewPanel.hidden = !preview;
    this.$$('.tab').forEach((t) => {
      const on = t.dataset.mode === this.mode;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    this.$$('.tool').forEach((t) => { t.disabled = preview || this.hasAttribute('disabled'); });
    if (this._lastMode && this._lastMode !== this.mode) this.emit('vk-mode', { mode: this.mode });
    this._lastMode = this.mode;
  }

  _renderPreview() {
    const md = this.$('.preview vk-markdown');
    const empty = this.$('.preview .empty');
    if (!md) return;
    const src = this.value;
    md.source = src;
    md.hidden = !src.trim();
    if (empty) empty.hidden = !!src.trim();
  }

  _syncActions() {
    const slot = this.$('slot[name="actions"]');
    const has = !!slot?.assignedElements().length;
    this.$('.actions')?.classList.toggle('has', has);
    const foot = this.$('.foot');
    if (foot) foot.hidden = !has && !this._uploadsEnabled;
  }

  // ---- text editing ---------------------------------------------------

  /**
   * Replace [start, end) with `text` (undoable where the browser allows),
   * then select [selStart, selEnd) relative to the document.
   */
  _replace(start, end, text, selStart, selEnd) {
    const ta = this._native;
    ta.focus();
    ta.setSelectionRange(start, end);
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch { ok = false; }
    if (!ok || ta.value.slice(start, start + text.length) !== text) {
      ta.setRangeText(text, start, end, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    ta.setSelectionRange(selStart, selEnd);
  }

  _wrap(before, after, fallback) {
    const ta = this._native;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e);
    // Already wrapped → unwrap.
    if (sel && value.slice(s - before.length, s) === before && value.slice(e, e + after.length) === after) {
      this._replace(s - before.length, e + after.length, sel, s - before.length, e - before.length);
      return;
    }
    const inner = sel || fallback;
    this._replace(s, e, before + inner + after, s + before.length, s + before.length + inner.length);
  }

  _prefixLines(prefix) {
    const ta = this._native;
    const { value } = ta;
    const s = value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    let e = value.indexOf('\n', ta.selectionEnd - (ta.selectionEnd > ta.selectionStart && value[ta.selectionEnd - 1] === '\n' ? 1 : 0));
    if (e === -1) e = value.length;
    const lines = value.slice(s, e).split('\n');
    const strip = /^(#{1,6}\s|[-*]\s|>\s)/;
    const all = lines.every((l) => l.startsWith(prefix));
    const out = lines.map((l) => (all ? l.slice(prefix.length) : prefix + l.replace(strip, ''))).join('\n');
    this._replace(s, e, out, s === e && !lines[0] ? s + out.length : s, s + out.length);
  }

  /**
   * Apply a toolbar action to the selection:
   * heading | bold | italic | link | list | quote | code | image.
   */
  format(action) {
    const ta = this._native;
    if (!ta || this.mode === 'preview') return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e);
    switch (action) {
      case 'heading': this._prefixLines('### '); break;
      case 'bold': this._wrap('**', '**', 'bold text'); break;
      case 'italic': this._wrap('*', '*', 'italic text'); break;
      case 'list': this._prefixLines('- '); break;
      case 'quote': this._prefixLines('> '); break;
      case 'code':
        if (sel.includes('\n')) {
          const lead = s > 0 && value[s - 1] !== '\n' ? '\n' : '';
          const block = `${lead}\`\`\`\n${sel.replace(/\n$/, '')}\n\`\`\`\n`;
          this._replace(s, e, block, s + lead.length + 4, s + lead.length + 4 + sel.replace(/\n$/, '').length);
        } else {
          this._wrap('`', '`', 'code');
        }
        break;
      case 'link': {
        if (/^https?:\/\/\S+$/.test(sel)) {
          const text = `[](${sel})`;
          this._replace(s, e, text, s + 1, s + 1);
        } else {
          const label = sel || 'link text';
          const text = `[${label}](https://)`;
          const urlStart = s + label.length + 3;
          this._replace(s, e, text, urlStart, urlStart + 8);
        }
        break;
      }
      case 'image':
        if (this._uploadsEnabled) {
          this.$('vk-file-input')?.browse();
        } else {
          const alt = sel || 'alt text';
          const text = `![${alt}](https://)`;
          const urlStart = s + alt.length + 4;
          this._replace(s, e, text, urlStart, urlStart + 8);
        }
        break;
      default:
    }
  }

  // ---- uploads ----------------------------------------------------------

  /** Upload files (as if dropped): placeholder in the text, a progress row, then `![name](url)`. */
  upload(files) {
    const list = this.$('vk-file-input');
    if (!list || !this._native) return;
    for (const file of files) {
      if (!fileMatchesAccept(file, this._accept)) {
        list.addFile(file, { state: 'error', error: 'This file type is not accepted' });
        continue;
      }
      this._startUpload(file, list);
    }
  }

  _placeholderFor(file) {
    const base = `![Uploading ${file.name.replace(/[[\]]/g, '')}…]()`;
    let text = base;
    let n = 2;
    const taken = () => this._native.value.includes(text) || [...this._uploads.values()].some((u) => u.placeholder === text);
    while (taken()) text = base.replace('…]', ` (${n++})…]`);
    return text;
  }

  _insertPlaceholder(text) {
    const ta = this._native;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const lead = s > 0 && value[s - 1] !== '\n' ? '\n' : '';
    const insert = `${lead}${text}\n`;
    this._replace(s, e, insert, s + insert.length, s + insert.length);
  }

  _swapPlaceholder(placeholder, replacement) {
    const ta = this._native;
    const at = ta.value.indexOf(placeholder);
    if (at < 0) return;
    const { selectionStart, selectionEnd } = ta;
    let end = at + placeholder.length;
    let text = replacement;
    if (!text && ta.value[end] === '\n' && (at === 0 || ta.value[at - 1] === '\n')) end += 1; // drop the empty line too
    ta.setRangeText(text, at, end, 'preserve');
    const shift = text.length - (end - at);
    const adjust = (p) => (p >= end ? p + shift : p > at ? at + text.length : p);
    if (document.activeElement === this) ta.setSelectionRange(adjust(selectionStart), adjust(selectionEnd));
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    if (this.mode === 'preview') this._renderPreview();
  }

  _startUpload(file, list) {
    const placeholder = this._placeholderFor(file);
    const controller = new AbortController();
    const id = list.addFile(file, { state: 'uploading', progress: 0 });
    this._uploads.set(id, { controller, placeholder });
    this._insertPlaceholder(placeholder);
    requestUpload(this, file, {
      url: this.getAttribute('upload-url') || '',
      field: this.getAttribute('upload-field') || 'file',
      signal: controller.signal,
      onProgress: (p) => list.setProgress(id, p),
    }).then((result) => {
      const alt = file.name.replace(/\.[^.]+$/, '').replace(/[[\]]/g, '');
      this._swapPlaceholder(placeholder, `![${alt}](${result.url})`);
      list.setFileState(id, 'done');
      this.emit('vk-uploaded', { file, url: result.url, response: result });
      setTimeout(() => list.removeFile(id), 2500);
    }).catch((err) => {
      this._swapPlaceholder(placeholder, '');
      if (err?.name === 'AbortError') { list.removeFile(id); return; }
      list.setFileState(id, 'error', err?.message || 'Upload failed');
    }).finally(() => {
      this._uploads.delete(id);
    });
  }

  // ---- render -----------------------------------------------------------

  render() {
    const native = this._native;
    if (!native) return;
    wireNativeField(this, native, 'vk-mde');
    const uid = this._uid;
    const disabled = this.hasAttribute('disabled');
    const uploads = this._uploadsEnabled;
    const tools = TOOLS.map(([action, icon, label, key], i) => {
      const tip = key ? `${label} (${MOD}${key})` : label;
      return `<button type="button" class="tool" part="tool" data-action="${action}" aria-label="${escapeHtml(label)}" title="${escapeHtml(tip)}"${key ? ` aria-keyshortcuts="${isMac ? 'Meta' : 'Control'}+${key}"` : ''} tabindex="${i === 0 ? 0 : -1}"${disabled ? ' disabled' : ''}><vk-icon name="${icon}" size="15" aria-hidden="true"></vk-icon></button>`;
    }).join('');
    const hint = this.getAttribute('upload-hint') || 'Drop or paste images, or';
    // The file list (rows) is kept across re-renders.
    const prevList = this.$('vk-file-input');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot name="label"></slot>
      <div class="editor" part="editor">
        <div class="bar" part="bar">
          <div role="tablist" aria-label="Editor mode">
            <button type="button" class="tab" part="tab" role="tab" id="${uid}-tw" data-mode="write" aria-controls="${uid}-pw">Write</button>
            <button type="button" class="tab" part="tab" role="tab" id="${uid}-tp" data-mode="preview" aria-controls="${uid}-pp">Preview</button>
          </div>
          <div role="toolbar" aria-label="Formatting" part="toolbar">${tools}</div>
        </div>
        <div class="write" role="tabpanel" id="${uid}-pw" aria-labelledby="${uid}-tw"><slot></slot></div>
        <div class="preview" role="tabpanel" id="${uid}-pp" aria-labelledby="${uid}-tp" tabindex="0" part="preview" hidden>
          <p class="empty">Nothing to preview</p>
          <vk-markdown></vk-markdown>
        </div>
        <div class="foot" part="foot">
          <span class="list-slot"></span>
          <div class="actions"><slot name="actions"></slot></div>
        </div>
      </div>
      <slot name="hint"></slot>
    `;
    const slotEl = this.$('.list-slot');
    if (uploads) {
      const list = prevList || document.createElement('vk-file-input');
      list.setAttribute('variant', 'inline');
      list.setAttribute('multiple', '');
      list.setAttribute('accept', this._accept);
      list.setAttribute('label', hint);
      list.setAttribute('exportparts', 'file, file-name, file-bar, file-status, file-remove');
      list.toggleAttribute('disabled', disabled);
      slotEl.replaceWith(list);
    } else {
      slotEl.remove();
    }
    this._syncActions();
    this._applyMode();
  }
}

VkMarkdownEditor.define();
