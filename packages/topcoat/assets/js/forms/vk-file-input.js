import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { nativeChild } from '@slopkit/core/vk-form-control.js';
import { formatBytes, requestUpload } from '@slopkit/core/vk-upload.js';
import '@slopkit/media/vk-icon.js';

const IMAGE_EXT = /^(png|jpe?g|gif|webp|svg|bmp|ico|avif|heic)$/i;
const VIDEO_EXT = /^(mp4|webm|mov|avi|mkv|m4v)$/i;
const AUDIO_EXT = /^(mp3|wav|ogg|flac|aac|m4a)$/i;
const CODE_EXT = /^(json|js|mjs|cjs|ts|tsx|jsx|html|css|md|yaml|yml|xml|py|rb|go|rs|java|c|cpp|h|sh)$/i;
const SHEET_EXT = /^(csv|tsv|xlsx?|ods)$/i;
const ARCHIVE_EXT = /^(zip|tar|gz|tgz|bz2|7z|rar)$/i;
const TEXT_EXT = /^(txt|log|rtf|doc|docx|pdf|ppt|pptx)$/i;

/** @param {File} file */
export function iconForFile(file) {
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : '';

  if (mime.startsWith('image/') || IMAGE_EXT.test(ext)) return 'file_image';
  if (mime.startsWith('video/') || VIDEO_EXT.test(ext)) return 'file_video';
  if (mime.startsWith('audio/') || AUDIO_EXT.test(ext)) return 'file_audio';
  if (mime === 'application/json' || mime.includes('javascript') || mime.includes('xml') || CODE_EXT.test(ext)) return 'file_code';
  if (mime.includes('csv') || mime.includes('spreadsheet') || mime.includes('excel') || SHEET_EXT.test(ext)) return 'file_sheet';
  if (mime.includes('zip') || mime.includes('compressed') || ARCHIVE_EXT.test(ext)) return 'file_archive';
  if (mime.startsWith('text/') || mime === 'application/pdf' || TEXT_EXT.test(ext)) return 'file_text';
  return 'file';
}

function iconForAccept(accept) {
  if (!accept) return 'upload';
  const parts = accept.toLowerCase().split(',').map((s) => s.trim());

  const matches = (pred) => parts.some(pred);
  if (matches((p) => p.startsWith('image/') || p === 'image/*' || IMAGE_EXT.test(p.replace(/^\./, '')))) return 'file_image';
  if (matches((p) => p.startsWith('video/') || p === 'video/*' || VIDEO_EXT.test(p.replace(/^\./, '')))) return 'file_video';
  if (matches((p) => p.startsWith('audio/') || p === 'audio/*' || AUDIO_EXT.test(p.replace(/^\./, '')))) return 'file_audio';
  if (matches((p) => p.includes('json') || p.includes('javascript') || CODE_EXT.test(p.replace(/^\./, '')))) return 'file_code';
  if (matches((p) => p.includes('csv') || p.includes('spreadsheet') || SHEET_EXT.test(p.replace(/^\./, '')))) return 'file_sheet';
  if (matches((p) => p.includes('zip') || ARCHIVE_EXT.test(p.replace(/^\./, '')))) return 'file_archive';
  if (matches((p) => p.startsWith('text/') || p.includes('pdf') || TEXT_EXT.test(p.replace(/^\./, '')))) return 'file_text';

  return 'upload';
}

const styles = `
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); color: var(--vk-color-text); }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  .zone {
    position: relative;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-xl); border: 2px dashed var(--vk-color-border-strong);
    border-radius: var(--vk-radius-lg); background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text-muted); text-align: center; cursor: pointer;
    transition: border-color var(--vk-transition-fast), background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  /* The real file input (slotted native or shadow) covers the zone: clicks,
     keyboard focus and native drops all land on it. */
  .zone input, ::slotted(input[type="file"]) {
    position: absolute !important; inset: 0; width: 100% !important; height: 100% !important;
    margin: 0 !important; padding: 0 !important; opacity: 0 !important; cursor: pointer; font-size: 0;
  }
  .zone:hover, .zone.drag {
    border-color: var(--vk-color-primary);
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
  }
  .zone:focus-within { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .zone:has(input:focus:not(:focus-visible)) { outline: none; }
  .icon-wrap {
    display: flex; align-items: center; justify-content: center;
    width: 4rem; height: 4rem; border-radius: var(--vk-radius-full);
    background: var(--vk-color-surface); color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-sm);
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast), transform var(--vk-transition-fast);
  }
  .zone:hover .icon-wrap, .zone.drag .icon-wrap { transform: translateY(-2px); box-shadow: var(--vk-shadow-md); }
  .label-text { font-size: var(--vk-font-size-sm); color: var(--vk-color-text-secondary); max-width: 20rem; }
  .zone:hover .label-text, .zone.drag .label-text { color: inherit; }
  .browse { color: var(--vk-color-primary); font-weight: var(--vk-font-weight-medium); text-decoration: underline; text-underline-offset: 2px; }
  :host([disabled]) .zone { opacity: 0.55; cursor: not-allowed; pointer-events: none; }

  /* Inline (one-line) variant */
  :host([variant="inline"]) .wrap {
    display: flex; flex-wrap: wrap; align-items: center; gap: var(--vk-spacing-xs) var(--vk-spacing-md);
    padding: var(--vk-spacing-xs) var(--vk-spacing-sm);
    border: 1px dashed var(--vk-color-border-strong); border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface);
  }
  :host([variant="inline"]) .zone {
    flex: 1 1 14rem; min-width: 0; flex-direction: row; justify-content: flex-start; gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-xs) 0; border: 0; border-radius: var(--vk-radius-xs); background: none;
    text-align: start; font-size: var(--vk-font-size-xs); color: var(--vk-color-text-muted);
  }
  :host([variant="inline"]) .zone:hover, :host([variant="inline"]) .zone.drag { background: none; color: var(--vk-color-text-secondary); }
  :host([variant="inline"]) .zone.drag { color: var(--vk-color-primary); }
  :host([variant="inline"]) .zone vk-icon { flex: none; }
  :host([variant="inline"]) .label-text { max-width: none; font-size: inherit; color: inherit; }
  :host([variant="inline"]) .files { margin: 0; flex: 0 1 auto; max-width: 100%; }
  :host([variant="inline"]) .files:empty { display: none; }

  .files {
    list-style: none; margin: var(--vk-spacing-sm) 0 0; padding: 0;
    display: flex; flex-direction: column; gap: var(--vk-spacing-xs); min-width: 0;
  }
  .files:empty { display: none; }
  .file {
    display: flex; align-items: center; gap: var(--vk-spacing-sm); min-width: 0;
    font-family: var(--vk-font-mono); font-size: var(--vk-font-size-xs); color: var(--vk-color-text-secondary);
  }
  .file > vk-icon { flex: none; color: var(--vk-color-text-muted); }
  .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--vk-color-text); }
  .size { flex: none; color: var(--vk-color-text-muted); }
  .bar {
    flex: none; position: relative; width: 5rem; height: 3px; overflow: hidden;
    background: var(--vk-color-border); border-radius: var(--vk-radius-full);
  }
  .bar > span {
    position: absolute; inset: 0 auto 0 0; width: 0; background: var(--vk-color-primary);
    transition: width var(--vk-transition-fast);
  }
  .status { flex: none; display: inline-flex; align-items: center; gap: 0.25em; min-width: 3ch; font-variant-numeric: tabular-nums; }
  .file[data-state="done"] .status { color: var(--vk-color-success-text); }
  .file[data-state="error"] .status { color: var(--vk-color-danger-text); font-family: var(--vk-font-family); white-space: normal; }
  .file[data-state="error"] { flex-wrap: wrap; }
  .file[data-state="error"] > vk-icon { color: var(--vk-color-danger-text); }
  .remove {
    flex: none; display: inline-flex; align-items: center; justify-content: center;
    width: 1.5rem; height: 1.5rem; margin: 0 0 0 auto; padding: 0; border: 0; border-radius: var(--vk-radius-xs);
    background: none; color: var(--vk-color-text-muted); cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .remove:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .remove:focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 1px; }
  @media (prefers-reduced-motion: reduce) {
    .zone, .icon-wrap, .bar > span, .remove { transition: none; }
  }
`;

let rowUid = 0;

/**
 * @vk-component
 * File picker over a real `<input type="file">`: a drag-and-drop zone, or a one-line `inline` strip. Selected files are listed as rows (name, size, progress, done or error, remove). Server-rendered forms: slot a native `<input type="file" name>` and it posts without JS. With `upload-url` it uploads each file itself (XHR, per-file progress; fires cancelable `vk-upload` first, see vk-markdown-editor). Otherwise drive the rows from JS: `addFile(file, {state, progress})` returns an id; `setProgress(id, percent)`, `setFileState(id, state, message)`, `removeFile(id)`, `clear()`, `browse()`; `files` and `entries` read the list. Cancel `vk-change` to take over listing yourself.
 * @category forms
 * @attr variant string values=zone|inline default=zone - `inline`: a one-line strip with the rows beside it
 * @attr accept string
 * @attr multiple boolean
 * @attr label string - Prompt text in the zone
 * @attr disabled boolean
 * @attr upload-url string - Upload each picked file here (multipart POST, expects JSON `{url}`)
 * @attr upload-field string default=file - Multipart field name for `upload-url`
 * @slot default - Optional native `<input type="file" name>` (posts with the form; primary path for server-rendered forms)
 * @event vk-change - { files: File[], file: File } — cancelable: preventDefault() and the component neither lists nor uploads them
 * @event vk-upload - Cancelable, before each `upload-url` upload: { file, reject(message), respondWith(promise), progress(percent), signal }
 * @event vk-uploaded - { id: string, file: File, url: string, response: object }
 * @event vk-file-remove - { id: string, file: File, state: string } — the user removed a row (an in-flight upload is aborted)
 * @example <vk-file-input accept=".json,.csv" label="Drop JSON or CSV"><input type="file" name="data" accept=".json,.csv"></vk-file-input>
 * <vk-file-input variant="inline" accept="image/*" multiple upload-url="/uploads" label="Drop images here or browse"></vk-file-input>
 */
export class VkFileInput extends VkBase {
  static tag = 'vk-file-input';
  static observedAttributes = ['label', 'accept', 'multiple', 'disabled', 'variant'];

  /** @type {{ id: string, file: File, state: string, progress: number, error: string, controller?: AbortController }[]} */
  _entries = [];

  get variant() { return this.getAttribute('variant') || 'zone'; }
  set variant(v) { this.setAttribute('variant', v); }

  /** Files currently listed (any state). */
  get files() { return this._entries.map((e) => e.file); }

  /** Snapshot of the rows: `{ id, file, state, progress, error }`. */
  get entries() {
    return this._entries.map(({ id, file, state, progress, error }) => ({ id, file, state, progress, error }));
  }

  /** The real file input (slotted native or the shadow one). */
  get input() { return this._native || this.$('.zone input'); }

  connectedCallback() {
    if (!this._init) {
      this._init = true;
      this._native = nativeChild(this, 'input[type="file"]');
      this._shadow.addEventListener('change', this);
      this._shadow.addEventListener('click', this);
      this._shadow.addEventListener('dragenter', this);
      this._shadow.addEventListener('dragover', this);
      this._shadow.addEventListener('dragleave', this);
      this._shadow.addEventListener('drop', this);
      this._shadow.addEventListener('slotchange', () => {
        const next = nativeChild(this, 'input[type="file"]');
        if (next !== this._native) { this._native = next; this.render(); }
      });
    }
    super.connectedCallback();
  }

  disconnectedCallback() {
    this._entries.forEach((e) => e.controller?.abort());
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  /** Open the file picker. */
  browse() {
    if (this.hasAttribute('disabled')) return;
    this.input?.click();
  }

  /**
   * List a file as a row. `state`: ready | uploading | done | error.
   * @returns {string} row id
   */
  addFile(file, { state = 'ready', progress = 0, error = '' } = {}) {
    const entry = { id: `vk-file-${++rowUid}`, file, state, progress, error };
    this._entries.push(entry);
    this._renderRows();
    return entry.id;
  }

  /** Set upload progress (0–100) on a row; also switches it to `uploading`. */
  setProgress(id, percent) {
    const entry = this._entry(id);
    if (!entry) return;
    const p = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    const wasUploading = entry.state === 'uploading';
    entry.progress = p;
    entry.state = 'uploading';
    const row = this._row(entry.id);
    if (!row || !wasUploading) { this._renderRows(); return; }
    const bar = row.querySelector('.bar');
    bar?.setAttribute('aria-valuenow', String(p));
    const fill = bar?.querySelector('span');
    if (fill) fill.style.width = `${p}%`;
    const status = row.querySelector('.status');
    if (status) status.textContent = `${p}%`;
  }

  /** Set a row's state (ready | uploading | done | error) and optional message. */
  setFileState(id, state, message = '') {
    const entry = this._entry(id);
    if (!entry) return;
    entry.state = state;
    entry.error = state === 'error' ? (message || 'Upload failed') : '';
    if (state === 'done') entry.progress = 100;
    this._renderRows();
    if (state === 'done') this._announce(`${entry.file.name} uploaded`);
    if (state === 'error') this._announce(`${entry.file.name}: ${entry.error}`);
  }

  /** Remove a row (aborts its upload when this component started it). */
  removeFile(id) {
    const entry = this._entry(id);
    if (!entry) return;
    entry.controller?.abort();
    this._entries = this._entries.filter((e) => e !== entry);
    if (entry.state === 'ready') this._dropFromNative(entry.file);
    this._renderRows();
  }

  /** Remove every row. */
  clear() {
    this._entries.forEach((e) => e.controller?.abort());
    this._entries = [];
    if (this._native) this._native.value = '';
    this._renderRows();
  }

  _entry(idOrFile) {
    return this._entries.find((e) => e.id === idOrFile || e.file === idOrFile) || null;
  }

  _row(id) {
    return this._shadow.querySelector(`.file[data-id="${id}"]`);
  }

  handleEvent(e) {
    const zone = this.$('.zone');
    if (e.type === 'click') {
      const remove = e.target.closest?.('.remove');
      if (remove) {
        const entry = this._entry(remove.closest('.file')?.dataset.id);
        if (!entry) return;
        const { id, file, state } = entry;
        this.removeFile(id);
        this.emit('vk-file-remove', { id, file, state });
        this.input?.focus();
      }
      return;
    }
    if (this.hasAttribute('disabled')) return;
    if (e.type === 'dragenter' || e.type === 'dragover') {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      zone?.classList.add('drag');
      // Let a drop on the input itself land natively; elsewhere we take it.
      if (e.composedPath()[0] !== this.input) e.preventDefault();
      return;
    }
    if (e.type === 'dragleave') {
      if (!zone?.contains(e.relatedTarget) && e.relatedTarget !== this._native) zone?.classList.remove('drag');
      return;
    }
    if (e.type === 'drop') {
      zone?.classList.remove('drag');
      if (e.composedPath()[0] === this.input) return; // native drop → change
      e.preventDefault();
      let files = [...(e.dataTransfer?.files || [])];
      if (!files.length) return;
      if (!this.hasAttribute('multiple')) files = files.slice(0, 1);
      if (this._native) {
        // Keep the native input in sync so the form posts what was dropped.
        try {
          const dt = new DataTransfer();
          files.forEach((f) => dt.items.add(f));
          this._native.files = dt.files;
        } catch { /* older browsers: listing still works */ }
      }
      this._handleFiles(files);
      return;
    }
    if (e.type === 'change') {
      const input = e.composedPath()[0];
      if (input !== this.input) return;
      this._handleFiles([...(input.files || [])]);
    }
  }

  _handleFiles(files) {
    if (!files.length) return;
    const event = new CustomEvent('vk-change', {
      bubbles: true, composed: true, cancelable: true, detail: { files, file: files[0] },
    });
    this.dispatchEvent(event);
    const input = this.input;
    if (event.defaultPrevented) {
      if (input && !this._native) input.value = '';
      return;
    }
    const url = this.getAttribute('upload-url');
    if (url) {
      files.forEach((file) => this._upload(file, url));
      // The files went up through upload-url; don't post them again.
      if (input) input.value = '';
      this._updateIcon();
      return;
    }
    // Plain selection: rows mirror the input's current files.
    this._entries = this._entries.filter((en) => en.state !== 'ready');
    files.forEach((file) => this._entries.push({ id: `vk-file-${++rowUid}`, file, state: 'ready', progress: 0, error: '' }));
    this._renderRows();
    this._updateIcon();
  }

  _upload(file, url) {
    const controller = new AbortController();
    const id = this.addFile(file, { state: 'uploading', progress: 0 });
    const entry = this._entry(id);
    entry.controller = controller;
    requestUpload(this, file, {
      url,
      field: this.getAttribute('upload-field') || 'file',
      signal: controller.signal,
      onProgress: (p) => this.setProgress(id, p),
    }).then((result) => {
      entry.controller = undefined;
      this.setFileState(id, 'done');
      this.emit('vk-uploaded', { id, file, url: result.url, response: result });
    }).catch((err) => {
      entry.controller = undefined;
      if (err?.name === 'AbortError') return;
      this.setFileState(id, 'error', err?.message);
    });
  }

  _dropFromNative(file) {
    const native = this._native;
    if (!native?.files) return;
    try {
      const dt = new DataTransfer();
      [...native.files].filter((f) => f !== file).forEach((f) => dt.items.add(f));
      native.files = dt.files;
    } catch { /* ignore */ }
  }

  _announce(text) {
    const live = this.$('.live');
    if (!live) return;
    live.textContent = '';
    requestAnimationFrame(() => { live.textContent = text; });
  }

  _iconName() {
    const files = this.files;
    if (files.length > 1) return 'files';
    if (files.length === 1) return iconForFile(files[0]);
    return iconForAccept(this.getAttribute('accept') || '');
  }

  _updateIcon() {
    if (this.variant === 'inline') return;
    const icon = this.$('.icon-wrap vk-icon');
    if (icon) icon.setAttribute('name', this._iconName());
  }

  _rowHtml(entry) {
    const { id, file, state, progress, error } = entry;
    const name = escapeHtml(file.name);
    let middle = '';
    if (state === 'uploading') {
      middle = `<span class="bar" part="file-bar" role="progressbar" aria-label="Uploading ${name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></span>
        <span class="status" part="file-status">${progress}%</span>`;
    } else if (state === 'done') {
      middle = '<span class="status" part="file-status"><vk-icon name="check" size="14" aria-hidden="true"></vk-icon><span class="sr-only">Uploaded</span></span>';
    } else if (state === 'error') {
      middle = `<span class="status" part="file-status">${escapeHtml(error)}</span>`;
    }
    const icon = state === 'error' ? 'alert_circle' : iconForFile(file);
    const removeLabel = state === 'uploading' ? `Cancel upload of ${name}` : `Remove ${name}`;
    return `<li class="file" part="file" data-id="${id}" data-state="${escapeHtml(state)}">
      <vk-icon name="${icon}" size="14" aria-hidden="true"></vk-icon>
      <span class="name" part="file-name" title="${name}">${name}</span>
      <span class="size">${formatBytes(file.size)}</span>
      ${middle}
      <button type="button" class="remove" part="file-remove" aria-label="${removeLabel}"><vk-icon name="close" size="14" aria-hidden="true"></vk-icon></button>
    </li>`;
  }

  _renderRows() {
    const list = this.$('.files');
    if (!list) return;
    list.innerHTML = this._entries.map((e) => this._rowHtml(e)).join('');
  }

  render() {
    const inline = this.variant === 'inline';
    const accept = this.getAttribute('accept') || '';
    const label = this.getAttribute('label') || (inline ? 'Drop files here or' : 'Drop files here or click to browse');
    const native = this._native;
    if (native) {
      if (this.hasAttribute('disabled')) native.disabled = true;
      if (!native.labels?.length && !native.hasAttribute('aria-label')) native.setAttribute('aria-label', label);
    }
    const shadowInput = native ? '' : `<input type="file" part="input" aria-label="${escapeHtml(label)}"
      ${accept ? `accept="${escapeHtml(accept)}"` : ''} ${this.hasAttribute('multiple') ? 'multiple' : ''} ${this.hasAttribute('disabled') ? 'disabled' : ''}>`;
    const zoneInner = inline
      ? `<vk-icon name="${escapeHtml(iconForAccept(accept) === 'file_image' ? 'image_plus' : 'upload')}" size="16" aria-hidden="true"></vk-icon>
         <span class="label-text" part="label">${escapeHtml(label)}${/\bor$/i.test(label.trim()) ? ' <span class="browse">browse</span>' : ''}</span>`
      : `<div class="icon-wrap" part="icon"><vk-icon name="${escapeHtml(this._iconName())}" size="40" aria-hidden="true"></vk-icon></div>
         <span class="label-text" part="label">${escapeHtml(label)}</span>`;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="wrap" part="wrap">
        <div class="zone" part="zone">
          ${zoneInner}
          <slot></slot>
          ${shadowInput}
        </div>
        <ul class="files" part="files" aria-label="Files"></ul>
      </div>
      <div class="live sr-only" aria-live="polite"></div>
    `;
    this._renderRows();
  }
}

VkFileInput.define();
