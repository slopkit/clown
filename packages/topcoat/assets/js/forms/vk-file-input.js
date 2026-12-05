import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const IMAGE_EXT = /^(png|jpe?g|gif|webp|svg|bmp|ico|avif|heic)$/i;
const VIDEO_EXT = /^(mp4|webm|mov|avi|mkv|m4v)$/i;
const AUDIO_EXT = /^(mp3|wav|ogg|flac|aac|m4a)$/i;
const CODE_EXT = /^(json|js|mjs|cjs|ts|tsx|jsx|html|css|md|yaml|yml|xml|py|rb|go|rs|java|c|cpp|h|sh)$/i;
const SHEET_EXT = /^(csv|tsv|xlsx?|ods)$/i;
const ARCHIVE_EXT = /^(zip|tar|gz|tgz|bz2|7z|rar)$/i;
const TEXT_EXT = /^(txt|log|rtf|doc|docx|pdf|ppt|pptx)$/i;

/** @param {File} file */
function iconForFile(file) {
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
  :host { display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm); }
  label { display: block; margin-bottom: var(--vk-spacing-xs); font-weight: var(--vk-font-weight-medium); }
  .zone {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-xl); border: 2px dashed var(--vk-color-border-strong);
    border-radius: var(--vk-radius-lg); background: var(--vk-color-surface-sunken);
    color: var(--vk-color-text-muted); text-align: center; cursor: pointer;
    transition: border-color var(--vk-transition-fast), background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .zone:hover, .zone.drag {
    border-color: var(--vk-color-primary);
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
  }
  .zone input { display: none; }
  .icon-wrap {
    display: flex; align-items: center; justify-content: center;
    width: 4rem; height: 4rem; border-radius: var(--vk-radius-full);
    background: var(--vk-color-surface); color: var(--vk-color-primary);
    box-shadow: var(--vk-shadow-sm);
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast), transform var(--vk-transition-fast);
  }
  .zone:hover .icon-wrap, .zone.drag .icon-wrap {
    transform: translateY(-2px);
    box-shadow: var(--vk-shadow-md);
  }
  .label-text { font-size: var(--vk-font-size-sm); color: var(--vk-color-text-secondary); max-width: 20rem; }
  .zone:hover .label-text, .zone.drag .label-text { color: inherit; }
  .files {
    margin-top: var(--vk-spacing-xs); font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted); word-break: break-all;
  }
  .zone:hover .files, .zone.drag .files { color: color-mix(in srgb, currentColor 80%, var(--vk-color-text)); }
  :host([disabled]) .zone { opacity: 0.55; cursor: not-allowed; pointer-events: none; }
`;

/**
 * @vk-component
 * Drag-and-drop file upload zone.
 * @category forms
 * @attr accept string
 * @attr multiple boolean
 * @attr label string
 * @attr disabled boolean
 * @slot default - Main content
 * @event vk-change - { files: File[], file: File }
 * @example <vk-file-input accept=".json,.csv" label="Drop JSON or CSV"></vk-file-input>
 */
export class VkFileInput extends VkBase {
  static tag = 'vk-file-input';
  static observedAttributes = ['label', 'accept', 'multiple', 'disabled'];

  /** @type {File[]|null} */
  _selectedFiles = null;

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('change', this);
    this._shadow.addEventListener('dragover', this);
    this._shadow.addEventListener('dragleave', this);
    this._shadow.addEventListener('drop', this);
  }

  disconnectedCallback() {
    ['click', 'change', 'dragover', 'dragleave', 'drop'].forEach((t) => this._shadow.removeEventListener(t, this));
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'accept' && !this._selectedFiles?.length) this._updateIcon();
  }

  handleEvent(e) {
    if (this.hasAttribute('disabled')) return;
    const zone = this.$('.zone');
    if (e.type === 'dragover') { e.preventDefault(); zone?.classList.add('drag'); return; }
    if (e.type === 'dragleave') { zone?.classList.remove('drag'); return; }
    if (e.type === 'drop') {
      e.preventDefault(); zone?.classList.remove('drag');
      this._handleFiles(e.dataTransfer?.files);
      return;
    }
    if (e.type === 'click' && e.target.closest('.zone')) {
      this.$('input')?.click();
      return;
    }
    if (e.type === 'change') {
      this._handleFiles(e.target.files);
    }
  }

  _iconName() {
    if (this._selectedFiles?.length) {
      if (this._selectedFiles.length > 1) return 'files';
      return iconForFile(this._selectedFiles[0]);
    }
    return iconForAccept(this.getAttribute('accept') || '');
  }

  _updateIcon() {
    const icon = this.$('vk-icon');
    if (icon) icon.setAttribute('name', this._iconName());
  }

  _handleFiles(fileList) {
    if (!fileList?.length) return;
    const files = [...fileList];
    this._selectedFiles = files;
    const names = files.map((f) => f.name).join(', ');
    const el = this.$('.files');
    if (el) el.textContent = names;
    this._updateIcon();
    this.emit('vk-change', { files, file: files[0] });
  }

  render() {
    const label = this.getAttribute('label') || 'Drop files here or click to browse';
    const iconName = this._iconName();
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="zone" part="zone" role="button" tabindex="0">
        <input type="file" part="input" ${this.getAttribute('accept') ? `accept="${escapeHtml(this.getAttribute('accept'))}"` : ''}
          ${this.hasAttribute('multiple') ? 'multiple' : ''} ${this.hasAttribute('disabled') ? 'disabled' : ''}>
        <div class="icon-wrap" part="icon">
          <vk-icon name="${escapeHtml(iconName)}" size="40" aria-hidden="true"></vk-icon>
        </div>
        <span class="label-text">${escapeHtml(label)}</span>
        <span class="files" part="files"></span>
      </div>
    `;
  }
}

VkFileInput.define();
