import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/layout/vk-scroll-strip.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    font-family: var(--vk-font-family);
  }

  vk-scroll-strip {
    display: block;
    width: 100%;
  }

  .tablist {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid var(--vk-color-border);
    width: max-content;
    min-width: 100%;
    box-sizing: border-box;
  }

  .tab {
    position: relative;
    padding: 0.6rem var(--vk-spacing-md);
    background: none;
    border: none;
    color: var(--vk-color-text-secondary);
    cursor: pointer;
    font: inherit;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    white-space: nowrap;
    border-radius: var(--vk-radius-sm) var(--vk-radius-sm) 0 0;
    transition: color var(--vk-transition-fast), background var(--vk-transition-fast);
  }
  .tab::after {
    content: '';
    position: absolute;
    left: var(--vk-spacing-sm);
    right: var(--vk-spacing-sm);
    bottom: -1px;
    height: 2px;
    border-radius: 2px 2px 0 0;
    background: var(--vk-color-primary);
    transform: scaleX(0);
    transition: transform var(--vk-duration-base) var(--vk-ease-out);
  }
  .tab:hover { color: var(--vk-color-text); }
  .tab:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  .tab.active { color: var(--vk-color-primary); }
  .tab.active::after { transform: scaleX(1); }

  :host([variant="pills"]) .tablist {
    border-bottom: none;
    gap: var(--vk-spacing-xs);
    background: var(--vk-color-surface-sunken);
    padding: 0.25rem;
    border-radius: var(--vk-radius-lg);
  }
  :host([variant="pills"]) .tab {
    border-radius: var(--vk-radius-md);
    padding: 0.4rem var(--vk-spacing-md);
  }
  :host([variant="pills"]) .tab::after { display: none; }
  :host([variant="pills"]) .tab:hover { background: var(--vk-color-surface-hover); }
  :host([variant="pills"]) .tab.active {
    background: var(--vk-color-surface);
    color: var(--vk-color-text);
    box-shadow: var(--vk-shadow-sm);
  }

  .panels {
    padding-top: var(--vk-spacing-md);
  }
  .panel { display: none; }
  .panel.active {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    width: 100%;
    box-sizing: border-box;
  }
  .panel:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); border-radius: var(--vk-radius-sm); }

  /* Embedded in vk-panel — tablist replaces panel header chrome */
  :host([embedded]) .tablist {
    gap: 0;
    border-bottom: 1px solid var(--vk-color-border);
    background: var(--vk-color-surface-alt);
    padding: 0;
    border-radius: 0;
  }
  :host([embedded]) .tab {
    padding: 0.5rem var(--vk-spacing-md);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    font-family: var(--vk-font-mono);
    border-radius: 0;
    color: var(--vk-color-text-muted);
    border-right: 1px solid var(--vk-color-border);
    transition:
      color var(--vk-transition-fast),
      background var(--vk-transition-fast),
      box-shadow var(--vk-transition-fast);
  }
  :host([embedded]) .tab:last-child { border-right: none; }
  :host([embedded]) .tab::after { display: none; }
  :host([embedded]) .tab:hover:not(.active) {
    color: var(--vk-color-text-secondary);
    background: var(--vk-color-surface-hover);
  }
  :host([embedded]) .tab.active {
    color: var(--vk-color-text);
    background: var(--vk-color-surface-sunken);
    box-shadow: inset 0 2px 0 var(--vk-color-primary);
    margin-bottom: -1px;
    padding-bottom: calc(0.5rem + 1px);
    position: relative;
    z-index: 1;
  }
  :host([embedded]) .panels {
    padding: var(--vk-spacing-lg);
    padding-top: var(--vk-spacing-lg);
    background: var(--vk-color-surface-sunken);
  }
  :host([embedded]) .panel.active {
    min-height: 8rem;
    width: 100%;
  }
  :host([embedded][variant="pills"]) .tablist {
    background: var(--vk-color-surface-alt);
    padding: var(--vk-spacing-xs);
    gap: var(--vk-spacing-xs);
    border-bottom: 1px solid var(--vk-color-border);
  }
  :host([embedded][variant="pills"]) .tab {
    font-family: var(--vk-font-mono);
    text-transform: uppercase;
    font-size: var(--vk-font-size-xs);
    border-right: none;
    border-radius: var(--vk-radius-sm);
    border: 1px solid transparent;
    margin-bottom: 0;
    padding-bottom: 0.5rem;
  }
  :host([embedded][variant="pills"]) .tab:hover:not(.active) {
    color: var(--vk-color-text-secondary);
    background: var(--vk-color-surface-hover);
    border-color: var(--vk-color-border);
  }
  :host([embedded][variant="pills"]) .tab.active {
    color: var(--vk-color-text);
    background: var(--vk-color-surface-sunken);
    border-color: var(--vk-color-border);
    box-shadow: var(--vk-shadow-xs);
  }
`;

/**
 * @vk-component
 * Tabbed panels with underline or pill variant.
 * @category navigation
 * @attr labels string - Comma-separated tab labels
 * @attr active number default=0
 * @attr variant string values=underline|pills
 * @attr embedded boolean - Panel-style chrome when nested in vk-panel
 * @slot default - Main content
 * @event vk-change - { index: number }
 * @example <vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div>...</div><div>...</div></vk-tabs></vk-panel>
 */
export class VkTabs extends VkBase {
  static tag = 'vk-tabs';
  static observedAttributes = ['variant', 'active', 'labels', 'embedded'];

  get variant() { return this.getAttribute('variant') || 'underline'; }
  set variant(v) { this.setAttribute('variant', v); }

  get embedded() { return this.hasAttribute('embedded'); }
  set embedded(v) { this.toggleAttribute('embedded', v); }

  get active() { return this._clampIndex(parseInt(this.getAttribute('active')) || 0); }
  set active(v) { this.setAttribute('active', v); }

  constructor() {
    super();
    this._mo = new MutationObserver(() => {
      if (this.isConnected) this.render();
    });
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'active') {
      this._activate(this._clampIndex(parseInt(newVal) || 0));
    } else {
      this.render();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this._mo.observe(this, { childList: true });
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._mo.disconnect();
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
  }

  get _count() {
    return this._shadow.querySelectorAll('.tab').length;
  }

  _clampIndex(idx) {
    const count = this._count;
    if (!count) return Math.max(0, idx);
    return Math.min(Math.max(0, idx), count - 1);
  }

  _scrollFade() {
    if (this.embedded) return 'var(--vk-color-surface-alt)';
    if (this.variant === 'pills') return 'var(--vk-color-surface-sunken)';
    return 'var(--vk-color-surface)';
  }

  handleEvent(e) {
    if (e.type === 'click') {
      const tab = e.target.closest('.tab');
      if (!tab) return;
      this._select(parseInt(tab.dataset.index) || 0);
      return;
    }
    if (e.type === 'keydown') {
      const tab = e.target.closest('.tab');
      if (!tab) return;
      const count = this._count;
      if (!count) return;
      const cur = parseInt(tab.dataset.index) || 0;
      let next = null;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (cur + 1) % count; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (cur - 1 + count) % count; break;
        case 'Home': next = 0; break;
        case 'End': next = count - 1; break;
        default: return;
      }
      e.preventDefault();
      this._select(next);
      const tabs = this._shadow.querySelectorAll('.tab');
      if (tabs[next]) tabs[next].focus();
    }
  }

  _select(idx) {
    const clamped = this._clampIndex(idx);
    this.active = clamped;
    this.emit('vk-change', { index: clamped });
  }

  _activate(idx) {
    const clamped = this._clampIndex(idx);
    const tabs = this._shadow.querySelectorAll('.tab');
    const panels = this._shadow.querySelectorAll('.panel');
    const children = Array.from(this.children);
    tabs.forEach((t, i) => {
      const isActive = i === clamped;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      t.tabIndex = isActive ? 0 : -1;
    });
    panels.forEach((p, i) => {
      const isActive = i === clamped;
      p.classList.toggle('active', isActive);
      p.toggleAttribute('hidden', !isActive);
    });
    children.forEach((child, i) => {
      child.toggleAttribute('hidden', i !== clamped);
    });
  }

  render() {
    const uid = (this._uid ||= `vk-tabs-${Math.random().toString(36).slice(2, 9)}`);
    const labels = this.getAttribute('labels') || '';
    const labelList = labels.split(',').map(l => l.trim()).filter(Boolean);
    const active = this._clampIndex(parseInt(this.getAttribute('active')) || 0);
    const children = Array.from(this.children);
    const fade = this._scrollFade();

    let tabHtml = `<vk-scroll-strip gutter="none" part="scroll-strip" style="--vk-scroll-fade: ${fade}"><div class="tablist" role="tablist" part="tablist">`;
    const tabCount = Math.max(labelList.length, children.length);
    for (let i = 0; i < tabCount; i++) {
      const label = labelList[i] || `Tab ${i + 1}`;
      const isActive = i === active;
      tabHtml += `<button class="tab ${isActive ? 'active' : ''}" part="tab${isActive ? ' tab-active' : ''}" data-index="${i}" id="${uid}-tab-${i}" role="tab" type="button" aria-selected="${isActive}" aria-controls="${uid}-panel-${i}" tabindex="${isActive ? 0 : -1}">${escapeHtml(label)}</button>`;
    }
    tabHtml += '</div></vk-scroll-strip>';

    let panelHtml = '<div class="panels" part="panels">';
    children.forEach((child, i) => {
      child.setAttribute('slot', `tab-${i}`);
      const isActive = i === active;
      panelHtml += `<div class="panel ${isActive ? 'active' : ''}" part="panel" role="tabpanel" id="${uid}-panel-${i}" aria-labelledby="${uid}-tab-${i}" tabindex="0" ${isActive ? '' : 'hidden'}><slot name="tab-${i}"></slot></div>`;
    });
    panelHtml += '</div>';

    this._shadow.innerHTML = `<style>${styles}</style>${tabHtml}${panelHtml}`;
    this._activate(active);
  }
}

VkTabs.define();
