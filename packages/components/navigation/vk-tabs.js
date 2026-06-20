import { VkBase } from '../core/vk-base.js';
import { escapeHtml } from '../core/vk-utils.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
  }

  .tablist {
    display: flex;
    gap: 0.25rem;
    border-bottom: 1px solid var(--vk-color-border);
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tablist::-webkit-scrollbar { display: none; }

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
  .panel.active { display: block; }
  .panel:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); border-radius: var(--vk-radius-sm); }
`;

/**
 * @vk-component
 * Tabbed panels with underline or pill variant.
 * @category navigation
 * @attr labels string - Comma-separated tab labels
 * @attr active number default=0
 * @attr variant string values=underline|pills
 * @slot default - Main content
 * @event vk-change - { index: number }
 * @example <vk-tabs labels="Overview,Settings" variant="pills"> <div>Tab one</div> <div>Tab two</div> </vk-tabs>
 */
export class VkTabs extends VkBase {
  static tag = 'vk-tabs';
  static observedAttributes = ['variant', 'active'];

  get variant() { return this.getAttribute('variant') || 'underline'; }
  set variant(v) { this.setAttribute('variant', v); }

  get active() { return this._clampIndex(parseInt(this.getAttribute('active')) || 0); }
  set active(v) { this.setAttribute('active', v); }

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
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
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
    const tabs = this._shadow.querySelectorAll('.tab');
    const panels = this._shadow.querySelectorAll('.panel');
    tabs.forEach((t, i) => {
      const isActive = i === idx;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      t.tabIndex = isActive ? 0 : -1;
    });
    panels.forEach((p, i) => {
      const isActive = i === idx;
      p.classList.toggle('active', isActive);
      p.toggleAttribute('hidden', !isActive);
    });
  }

  render() {
    const uid = (this._uid ||= `vk-tabs-${Math.random().toString(36).slice(2, 9)}`);
    const labels = this.getAttribute('labels') || '';
    const labelList = labels.split(',').map(l => l.trim()).filter(Boolean);
    const active = this._clampIndex(parseInt(this.getAttribute('active')) || 0);

    let tabHtml = '<div class="tablist" role="tablist" part="tablist">';
    labelList.forEach((label, i) => {
      const isActive = i === active;
      tabHtml += `<button class="tab ${isActive ? 'active' : ''}" part="tab${isActive ? ' tab-active' : ''}" data-index="${i}" id="${uid}-tab-${i}" role="tab" type="button" aria-selected="${isActive}" aria-controls="${uid}-panel-${i}" tabindex="${isActive ? 0 : -1}">${escapeHtml(label)}</button>`;
    });
    tabHtml += '</div>';

    let panelHtml = '<div class="panels" part="panels">';
    const children = Array.from(this.children);
    children.forEach((child, i) => {
      child.setAttribute('slot', `tab-${i}`);
      const isActive = i === active;
      panelHtml += `<div class="panel ${isActive ? 'active' : ''}" part="panel" role="tabpanel" id="${uid}-panel-${i}" aria-labelledby="${uid}-tab-${i}" tabindex="0" ${isActive ? '' : 'hidden'}><slot name="tab-${i}"></slot></div>`;
    });
    panelHtml += '</div>';

    this._shadow.innerHTML = `<style>${styles}</style>${tabHtml}${panelHtml}`;
  }
}

VkTabs.define();
