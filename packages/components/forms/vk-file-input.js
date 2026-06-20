import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';
import '../media/vk-icon.js';

const IMAGE_EXT = /^(png|jpe?g|gif|webp|svg|bmp|ico|avif|heic)$/i;
const VIDEO_EXT = /^(mp4|webm|mov|avi|mkv|m4v)$/i;
const AUDIO_EXT = /^(mp3|wav|ogg|flac|aac|m4a)$/i;
const CODE_EXT = /^(json|js|mjs|cjs|ts|tsx|jsx|html|css|md|yaml|yml|xml|py|rb|go|rs|java|c|cpp|h|sh)$/i;
const SHEET_EXT = /^(csv|tsv|xlsx?|ods)$/i;
const ARCHIVE_EXT = /^(zip|tar|gz|tgz|bz2|7z|rar)$/i;
const TEXT_EXT = /^(txt|log|rtf|doc|docx|pdf|ppt|pptx)$/i;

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
