import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';
import { highlightCode } from '../core/vk-highlighter.js';
import '../forms/vk-copy.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-sm);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
    margin: var(--vk-spacing-md) 0;
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: var(--vk-color-surface-sunken);
    border-bottom: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-secondary);
  }

  .lang {
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
  }

  .header vk-copy {
    flex-shrink: 0;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .body {
    position: relative;
    overflow-x: auto;
    background: var(--vk-code-bg, var(--vk-color-surface));
  }

  pre {
    margin: 0;
    padding: var(--vk-spacing-md);
    line-height: 1.6;
    tab-size: 2;
    white-space: pre;
    color: var(--vk-color-text);
  }

  :host([linenumbers]) pre {
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
  }

  .line {
    display: flex;
    align-items: flex-start;
    min-height: 1.6em;
  }

  .line-no {
    flex: 0 0 auto;
    min-width: 2.25em;
    padding-right: var(--vk-spacing-md);
    margin-right: var(--vk-spacing-md);
    text-align: right;
    color: var(--vk-color-text-muted);
    user-select: none;
    border-right: 1px solid var(--vk-color-border);
  }

  .line-body {
    flex: 1;
    min-width: 0;
    white-space: pre;
  }

  .hl-tag { color: var(--vk-color-primary); }
  .hl-attr { color: var(--vk-color-warning-text); }
  .hl-string { color: var(--vk-color-success-text); }
  .hl-keyword { color: var(--vk-color-primary); font-weight: var(--vk-font-weight-medium); }
  .hl-comment { color: var(--vk-color-text-muted); font-style: italic; }
  .hl-number { color: var(--vk-color-info-text); }
  .hl-builtin { color: var(--vk-color-danger-text); }
  .hl-punct { color: var(--vk-color-text-secondary); }

  :host([theme="dark"]) {
    --vk-code-bg: #11131a;
    border-color: #20242e;
  }
  :host([theme="dark"]) .header {
    background: #0e1117;
    color: #aab4c5;
    border-color: #20242e;
  }
  :host([theme="dark"]) pre { color: #e2e8f0; }
  :host([theme="dark"]) .line-no {
    color: #4b5563;
    border-color: #20242e;
  }
  :host([theme="dark"]) .hl-tag { color: #9aa4ff; }
  :host([theme="dark"]) .hl-attr { color: #fbbf24; }
  :host([theme="dark"]) .hl-string { color: #86efac; }
  :host([theme="dark"]) .hl-keyword { color: #a5b4fc; }
  :host([theme="dark"]) .hl-comment { color: #64748b; }
  :host([theme="dark"]) .hl-number { color: #67e8f9; }
  :host([theme="dark"]) .hl-builtin { color: #fca5a5; }
  :host([theme="dark"]) .hl-punct { color: #94a3b8; }
`;

/**
 * @vk-component
 * Syntax-highlighted code block with vk-copy button.
 * @category typography
 * @attr code string - Source text (or use slot)
 * @attr lang string default=text - Language: html, js, json
 * @attr linenumbers boolean - Show line numbers
 * @attr theme string values=light|dark
 * @slot default - Code content
 * @example <vk-source-code lang="html" linenumbers>&lt;vk-button variant="primary"&gt;Save&lt;/vk-button&gt;</vk-source-code>
 */
export class VkSourceCode extends VkBase {
  static tag = 'vk-source-code';
  static observedAttributes = ['lang', 'theme', 'code', 'linenumbers'];

  get lang() { return this.getAttribute('lang') || ''; }
  set lang(v) { this.setAttribute('lang', v); }

  get theme() { return this.getAttribute('theme') || 'light'; }
  set theme(v) { this.setAttribute('theme', v); }

  get code() { return this.getAttribute('code') || ''; }
  set code(v) { this.setAttribute('code', v); }

  get linenumbers() { return this.hasAttribute('linenumbers'); }
  set linenumbers(v) { this.toggleAttribute('linenumbers', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('vk-copy', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('vk-copy', this);
  }

  _announce(msg) {
    const live = this.$('.sr-only');
    if (live) live.textContent = msg;
  }

  handleEvent(e) {
    if (e.type !== 'vk-copy') return;
    this._announce('Copied to clipboard');
  }

  _renderBody(code, lang, hasLines) {
    if (hasLines) {
      const lines = code.split('\n');
      return lines.map((line, i) =>
        `<div class="line"><span class="line-no" aria-hidden="true">${i + 1}</span><span class="line-body">${highlightCode(line, lang) || '\u00a0'}</span></div>`,
      ).join('');
    }
    return highlightCode(code, lang);
  }

  render() {
    const code = this.code || this.textContent.trim();
    const hasLines = this.linenumbers;
    const lang = this.lang;
    const bodyHtml = this._renderBody(code, lang, hasLines);

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header">
        <span class="lang">${lang ? escapeHtml(lang) : '<slot name="lang">Code</slot>'}</span>
        <vk-copy icon-only label="Copy code" part="copy"></vk-copy>
      </div>
      <div class="body">
        <pre part="code"><code>${bodyHtml}</code></pre>
      </div>
      <span class="sr-only" role="status" aria-live="polite"></span>
    `;

    this._shadow.querySelector('vk-copy')?.setAttribute('text', code);
  }
}

VkSourceCode.define();
