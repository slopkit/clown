import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const LEVELS = { debug: 'debug', info: 'info', warn: 'warn', error: 'error' };

const styles = `
  :host {
    display: block; font-family: var(--vk-font-mono); font-size: var(--vk-font-size-xs);
    background: #0e1117; color: #c9d1d9; border-radius: var(--vk-radius-md);
    border: 1px solid var(--vk-color-border); overflow: hidden; max-height: 16rem;
  }
  .scroll { overflow: auto; max-height: inherit; padding: var(--vk-spacing-xs) 0; }
  .line { display: flex; gap: var(--vk-spacing-sm); padding: 0.15rem var(--vk-spacing-md); line-height: 1.45; }
  .time { color: #6e7681; flex-shrink: 0; }
  .level { width: 3rem; flex-shrink: 0; text-transform: uppercase; font-weight: 600; }
  .level.debug { color: #8b949e; }
  .level.info { color: #58a6ff; }
  .level.warn { color: #d29922; }
  .level.error { color: #f85149; }
  .msg { flex: 1; min-width: 0; word-break: break-word; }
`;

/**
 * @vk-component
 * Console-style log viewer with level colors.
 * @category feedback
 * @attr lines string - JSON array of { message, level }
 * @slot default - Main content
 * @example <vk-log lines='[{"level":"info","message":"Ready"}]'></vk-log>
 */
export class VkLog extends VkBase {
  static tag = 'vk-log';
  static observedAttributes = ['lines'];

  /**
   * Add a line. Shadows ParentNode.append(), hence the wide types.
   * @param {any} message
   * @param {any} [level] debug, info, warn or error
   */
  append(message, level = 'info') {
    const scroll = this.$('.scroll');
    if (!scroll) { this.render(); return this.append(message, level); }
    scroll.insertAdjacentHTML('beforeend', this._lineHtml(message, level));
    scroll.scrollTop = scroll.scrollHeight;
  }

  clear() {
    const scroll = this.$('.scroll');
    if (scroll) scroll.innerHTML = '';
  }

  _lineHtml(message, level) {
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const lv = LEVELS[level] ? level : 'info';
    return `<div class="line"><span class="time">${t}</span><span class="level ${lv}">${lv}</span><span class="msg">${escapeHtml(String(message))}</span></div>`;
  }

  _parseLines() {
    try { return JSON.parse(this.getAttribute('lines') || '[]'); } catch { return []; }
  }

  render() {
    const lines = this._parseLines();
    const body = lines.map((l) => this._lineHtml(l.message ?? l.text ?? l, l.level ?? 'info')).join('');
    this._shadow.innerHTML = `<style>${styles}</style><div class="scroll" part="log">${body}</div>`;
  }
}

VkLog.define();
