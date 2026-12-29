import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    display: block;
    padding: var(--vk-spacing-lg);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    font-family: var(--vk-font-family);
    transition: box-shadow var(--vk-transition-base), transform var(--vk-transition-base);
  }

  :host([variant="elevated"]) {
    border-color: transparent;
    box-shadow: var(--vk-shadow-md);
  }
  :host(:hover) { box-shadow: var(--vk-shadow-md); }

  .top {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-md);
  }

  .body { min-width: 0; flex: 1; }

  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--vk-radius-lg);
    color: var(--vk-color-primary);
    background: var(--vk-color-primary-light);
    flex-shrink: 0;
  }
  .icon.bare {
    width: auto;
    height: auto;
    background: transparent;
    border-radius: 0;
  }

  .title {
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-secondary);
    margin-bottom: var(--vk-spacing-xs);
    letter-spacing: var(--vk-tracking-snug);
  }

  .value {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    font-family: var(--vk-font-display);
    font-size: var(--vk-font-size-3xl);
    font-weight: var(--vk-font-weight-bold);
    letter-spacing: var(--vk-tracking-tight);
    color: var(--vk-color-text);
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  .description {
    margin-top: var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
  }

  .trend {
    display: inline-flex;
    align-items: center;
    gap: 1px;
    padding: 0.2em 0.5em;
    border-radius: var(--vk-radius-full);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    line-height: 1;
    letter-spacing: var(--vk-tracking-normal);
  }
  .trend.up { color: var(--vk-color-success-text); background: var(--vk-color-success-light); }
  .trend.down { color: var(--vk-color-danger-text); background: var(--vk-color-danger-light); }
`;

/**
 * @vk-component
 * KPI metric with optional trend and icon.
 * @category data-display
 * @attr title string
 * @attr value string
 * @attr description string
 * @attr trend string - e.g. +12.5% or -0.4%
 * @attr variant string values=outlined|elevated
 * @attr icon string
 * @slot icon - Leading icon or avatar
 * @example <vk-stat title="Revenue" value="$48.2k" trend="+12.5%" description="vs last month"> <vk-icon slot="icon" name="dollar" size="20"></vk-icon> </vk-stat>
 */
export class VkStat extends VkBase {
  static tag = 'vk-stat';
  static observedAttributes = ['title', 'value', 'description', 'trend', 'variant', 'icon'];

  get title() { return this.getAttribute('title') || ''; }
  set title(v) { this.setAttribute('title', v); }

  get icon() { return this.getAttribute('icon') || ''; }
  set icon(v) { this.setAttribute('icon', v); }

  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', v); }

  get description() { return this.getAttribute('description') || ''; }
  set description(v) { this.setAttribute('description', v); }

  get trend() { return this.getAttribute('trend') || ''; }
  set trend(v) { this.setAttribute('trend', v); }

  get variant() { return this.getAttribute('variant') || 'outlined'; }
  set variant(v) { this.setAttribute('variant', v); }

  render() {
    const trend = this.trend;
    let trendHtml = '';
    if (trend) {
      const isUp = trend.startsWith('+') || trend.startsWith('↑');
      const cls = isUp ? 'up' : 'down';
      const label = isUp ? 'Trending up' : 'Trending down';
      const text = trend.replace(/^[↑↓\s]+/, '');
      trendHtml = `<span class="trend ${cls}" part="trend" role="img" aria-label="${escapeHtml(`${label}: ${text}`)}"><span aria-hidden="true">${isUp ? '↑' : '↓'} ${escapeHtml(text)}</span></span>`;
    }

    const icon = this.icon;
    const iconDefault = icon ? `<vk-icon name="${escapeHtml(icon)}" size="20"></vk-icon>` : '';

    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="top">
        <div class="icon" part="icon"><slot name="icon">${iconDefault}</slot></div>
        <div class="body">
          ${this.title ? `<div class="title" part="title">${escapeHtml(this.title)}</div>` : ''}
          ${this.value ? `<div class="value" part="value">${escapeHtml(this.value)} ${trendHtml}</div>` : ''}
          ${this.description ? `<div class="description" part="description">${escapeHtml(this.description)}</div>` : ''}
        </div>
      </div>
      <slot></slot>
    `;
    this._toggleIcon();
  }

  _toggleIcon() {
    const slot = this._shadow.querySelector('slot[name="icon"]');
    const wrap = this._shadow.querySelector('.icon');
    if (!slot || !wrap) return;
    const assigned = slot.assignedNodes({ flatten: true });
    const has = assigned.some(
      n => n.nodeType === Node.ELEMENT_NODE ||
        (n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== '')
    );
    wrap.style.display = has ? '' : 'none';
    const bare = assigned.some(
      n => n.nodeType === Node.ELEMENT_NODE &&
        ['VK-AVATAR', 'VK-IMAGE', 'IMG'].includes(n.tagName)
    );
    wrap.classList.toggle('bare', bare);
  }

  constructor() {
    super();
    this._shadow.addEventListener('slotchange', () => this._toggleIcon());
  }
}

VkStat.define();
