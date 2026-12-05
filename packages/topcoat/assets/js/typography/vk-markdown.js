import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import { sanitizeHtml } from '@slopkit/core/vk-url-safe.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height); color: var(--vk-color-text);
  }
  :host([prose]) .content { max-width: 65ch; }
  h1,h2,h3,h4 { font-family: var(--vk-font-display); font-weight: var(--vk-font-weight-heading); letter-spacing: var(--vk-tracking-tight); line-height: var(--vk-line-height-tight); margin: 1.25em 0 0.5em; color: var(--vk-color-text); }
  h1 { font-size: var(--vk-font-size-2xl); }
  h2 { font-size: var(--vk-font-size-xl); }
  h3 { font-size: var(--vk-font-size-lg); }
  p { margin: 0 0 1em; color: var(--vk-color-text-secondary); }
  a { color: var(--vk-color-primary); text-decoration: underline; text-underline-offset: 2px; }
  ul, ol { margin: 0 0 1em; padding-left: 1.5em; color: var(--vk-color-text-secondary); }
  li { margin-bottom: 0.35em; }
  code {
    font-family: var(--vk-font-mono); font-size: 0.9em;
    background: var(--vk-color-surface-sunken); padding: 0.1em 0.35em; border-radius: var(--vk-radius-xs);
  }
  pre {
    margin: 0 0 1em; padding: var(--vk-spacing-md); overflow-x: auto;
    background: var(--vk-color-surface-sunken); border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md); font-family: var(--vk-font-mono); font-size: var(--vk-font-size-sm);
  }
  pre code { background: none; padding: 0; }
  blockquote {
    margin: 0 0 1em; padding-left: var(--vk-spacing-md);
    border-left: 3px solid var(--vk-color-primary); color: var(--vk-color-text-secondary);
  }
  hr { border: none; border-top: 1px solid var(--vk-color-border); margin: 1.5em 0; }
  img { max-width: 100%; height: auto; vertical-align: middle; border-radius: var(--vk-radius-sm); }
  .content > :last-child { margin-bottom: 0; }
`;

function normalizeMarkdownSrc(src) {
  return String(src)
    .replace(/\r\n/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t');
}

function inlineMd(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

export function parseMarkdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
      out.push(`<pre><code${lang ? ` data-lang="${escapeHtml(lang)}"` : ''}>${escapeHtml(buf.join('\n'))}</code></pre>`);
      i++;
      continue;
    }
    if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^(#+)/)[1].length;
      out.push(`<h${level}>${inlineMd(line.replace(/^#+\s*/, ''))}</h${level}>`);
      i++; continue;
    }
    if (/^[-*]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^[-*]\s*/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(`<li>${inlineMd(lines[i].replace(/^\d+\.\s*/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
    if (/^>\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^>\s/.test(lines[i])) {
        items.push(lines[i].replace(/^>\s*/, ''));
        i++;
      }
      out.push(`<blockquote><p>${inlineMd(items.join(' '))}</p></blockquote>`);
      continue;
    }
    if (/^---+$/.test(line.trim())) { out.push('<hr>'); i++; continue; }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|[-*]|\d+\.|>|```|---)/.test(lines[i])) {
      para.push(lines[i]);
      i++;
    }
    out.push(`<p>${inlineMd(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

/**
 * Markdown source → sanitized HTML. The single renderer behind `vk-markdown`
 * (and `vk-markdown-editor`'s preview, which renders through a `vk-markdown`).
 */
export function renderMarkdown(src) {
  return src ? sanitizeHtml(parseMarkdown(String(src))) : '';
}

/**
 * @vk-component
 * Lightweight markdown renderer for research notes. Supports headings, lists, quotes, fenced code, links and images (`![alt](url)`); output is sanitized. Set the `source` property for raw markdown taken as-is (wins over `content` and slotted text).
 * @category typography
 * @attr content string
 * @attr prose boolean
 * @slot default - Main content
 * @example <vk-markdown content="# Title\n\nParagraph with **bold** and `code`."></vk-markdown>
 */
export class VkMarkdown extends VkBase {
  static tag = 'vk-markdown';
  static observedAttributes = ['content', 'prose'];

  /** @type {string|null} */
  _source = null;

  get source() { return this._source ?? ''; }
  set source(v) {
    this._source = v == null ? null : String(v);
    if (this.isConnected) this.render();
  }

  render() {
    let src;
    if (this._source != null) {
      src = this._source;
    } else {
      const raw = this.getAttribute('content') ?? this.textContent.trim();
      src = raw ? normalizeMarkdownSrc(raw) : '';
    }
    const html = src ? renderMarkdown(src) : (this._source != null ? '' : '<slot></slot>');
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="content" part="content">${html}</div>
    `;
  }
}

VkMarkdown.define();
