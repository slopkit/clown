import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { EXTERNAL, MONITOR, PHONE, RELOAD, TABLET, lineIcon } from '@slopkit/core/vk-line-icons.js';

const SIZES = {
  full: { label: 'Full width', icon: MONITOR, width: '' },
  tablet: { label: 'Tablet, 768 wide', icon: TABLET, width: '768px' },
  phone: { label: 'Phone, 390 wide', icon: PHONE, width: '390px' },
};

const styles = `
  :host {
    display: flex; flex-direction: column; box-sizing: border-box; height: 30rem; min-height: 0;
    color: var(--vk-color-text); font-family: var(--vk-font-family); font-size: 0.875rem; line-height: 1.5;
  }
  :host([hidden]) { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  svg { display: block; }
  :focus-visible { outline: 2px solid var(--vk-color-primary); outline-offset: 2px; }
  .bar { display: flex; gap: 4px; align-items: center; padding: 6px 12px; border-bottom: 1px solid var(--vk-color-border); }
  form { flex: 1; min-width: 0; }
  input {
    width: 100%; height: 32px; padding: 4px 10px; color: inherit; background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border-strong); border-radius: var(--vk-radius-sm);
    font-family: var(--vk-font-mono); font-size: var(--vk-font-size-sm);
  }
  input:focus { outline: 2px solid var(--vk-color-primary); outline-offset: -1px; }
  .tool {
    display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; padding: 0; cursor: pointer;
    border: 0; border-radius: var(--vk-radius-sm); background: none; color: var(--vk-color-text-secondary);
    transition: background-color var(--vk-transition-fast);
  }
  .tool:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .tool[aria-pressed="true"] { background: var(--vk-color-surface-sunken); color: var(--vk-color-text); }
  .stage { flex: 1; min-height: 0; display: grid; justify-content: center; grid-template-columns: minmax(0, var(--_width, 100%)); background: var(--vk-color-surface-sunken); }
  iframe { width: 100%; height: 100%; border: 0; background: #fff; }
  .none { max-width: 48ch; margin: 0 auto; padding: 3rem 1.5rem; color: var(--vk-color-text-secondary); }
  @media (pointer: coarse) { .tool { width: 40px; height: 40px; } }
`;

/** What people type, without the scheme too. @returns {string} '' when it is no web address */
function webAddress(text) {
  const raw = (text || '').trim();
  if (!raw) return '';
  const full = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : raw.startsWith('/') ? new URL(raw, location.href).href : `https://${raw}`;
  if (!URL.canParse(full)) return '';
  const url = new URL(full);
  return url.protocol === 'http:' || url.protocol === 'https:' ? full : '';
}

/**
 * @vk-component
 * A running website inside the page, with an address bar, load again, and the width of a tablet or a phone, for previews of a change. It opens only web addresses, and never a page of its own origin, which would run with the reader's session.
 * @category media
 * @attr src string - Address to open
 * @attr size string values=full|tablet|phone default=full
 * @attr label string default=Preview - Accessible name of the frame
 * @slot start - Between load again and the address, such as a choice of previews
 * @event vk-navigate - { url: string } the reader opened another address
 * @example <vk-preview-frame src="https://example.com/" label="Example"></vk-preview-frame>
 */
export class VkPreviewFrame extends VkBase {
  static tag = 'vk-preview-frame';
  static observedAttributes = ['src', 'size', 'label'];

  constructor() {
    super();
    /** The address that is open; `src` until the reader opens another. */
    this._url = '';
  }

  get src() { return this.getAttribute('src') || ''; }
  set src(v) { if (v) this.setAttribute('src', v); else this.removeAttribute('src'); }

  /** @returns {'full'|'tablet'|'phone'} */
  get size() { const s = this.getAttribute('size'); return s === 'tablet' || s === 'phone' ? s : 'full'; }
  set size(v) { this.setAttribute('size', v); }

  /** The address that is open. */
  get url() { return this._url; }

  /** Load the page again. */
  reload() { this._open(); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'src') this._url = webAddress(newVal);
    if (!this.$('.stage')) return;
    if (name === 'src') this._open();
    else this._look();
  }

  _look() {
    const { size } = this;
    for (const button of this.$$('[data-size]')) button.setAttribute('aria-pressed', String(button.dataset.size === size));
    this.$('.stage').style.setProperty('--_width', SIZES[size].width || '100%');
    this.$('iframe')?.setAttribute('title', this.getAttribute('label') || 'Preview');
  }

  _open() {
    const url = this._url;
    this.$('input').value = url;
    const link = this.$('a');
    if (url) link.href = url;
    else link.removeAttribute('href');
    const say = (words) => {
      const p = document.createElement('p');
      p.className = 'none';
      p.textContent = words;
      return p;
    };
    let shown;
    if (!url) {
      shown = say('There is no address to open.');
    } else if (new URL(url).origin === location.origin) {
      shown = say('Pages of this site do not open in here.');
    } else {
      // A new frame each time: another address in the same one would add to the history of the page.
      shown = document.createElement('iframe');
      shown.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      shown.setAttribute('referrerpolicy', 'no-referrer');
      shown.setAttribute('part', 'frame');
      shown.src = url;
    }
    this.$('.stage').replaceChildren(shown);
    this._look();
  }

  _go(e) {
    e.preventDefault();
    const url = webAddress(this.$('input').value);
    if (!url) return;
    this._url = url;
    this._open();
    this.emit('vk-navigate', { url });
  }

  render() {
    if (this.$('.stage')) return;
    const tool = (attrs, label, icon) => `<button type="button" class="tool" ${attrs} aria-label="${label}" title="${label}">${lineIcon(icon)}</button>`;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="bar" part="bar">
        ${tool('data-reload', 'Load again', RELOAD)}
        <slot name="start"></slot>
        <form><input aria-label="Address" spellcheck="false" autocapitalize="off" autocomplete="off" value="${escapeHtml(this._url)}"></form>
        ${Object.entries(SIZES).map(([id, s]) => tool(`data-size="${id}"`, s.label, s.icon)).join('')}
        <a class="tool" target="_blank" rel="noreferrer" aria-label="Open in a new tab" title="Open in a new tab">${lineIcon(EXTERNAL)}</a>
      </div>
      <div class="stage" part="stage"></div>
    `;
    this.$('form').addEventListener('submit', (e) => this._go(e));
    this.$('[data-reload]').addEventListener('click', () => this.reload());
    for (const button of this.$$('[data-size]')) button.addEventListener('click', () => { this.size = button.dataset.size; });
    this._open();
  }
}

VkPreviewFrame.define();
