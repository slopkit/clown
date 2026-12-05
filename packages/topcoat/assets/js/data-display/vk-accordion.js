import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

let uid = 0;

const styles = `
  :host {
    display: block;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
    font-family: var(--vk-font-family);
  }

  .item {
    border-bottom: 1px solid var(--vk-color-border);
  }
  .item:last-child { border-bottom: none; }

  .heading {
    margin: 0;
    font: inherit;
    font-weight: inherit;
  }

  .trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-md);
    width: 100%;
    padding: var(--vk-spacing-md);
    background: transparent;
    border: none;
    color: var(--vk-color-text);
    font: inherit;
    font-size: var(--vk-font-size-base);
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-snug);
    text-align: left;
    cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .trigger:hover { background: var(--vk-color-surface-hover); }
  .trigger:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  .item[open] .trigger { color: var(--vk-color-primary); }

  .indicator {
    display: inline-flex;
    flex-shrink: 0;
    transition: transform var(--vk-duration-base) var(--vk-ease-out);
    color: var(--vk-color-text-muted);
  }
  .item[open] .indicator { transform: rotate(180deg); color: var(--vk-color-primary); }

  .content {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--vk-duration-base) var(--vk-ease-out);
  }
  .item[open] .content { grid-template-rows: 1fr; }
  .content > .inner {
    overflow: hidden;
    color: var(--vk-color-text-secondary);
    font-size: var(--vk-font-size-base);
    line-height: var(--vk-line-height);
  }
  .content > .inner > div {
    padding: 0 var(--vk-spacing-md) var(--vk-spacing-md);
  }
`;

/**
 * @vk-component
 * Expandable sections with animated panels.
 * @category data-display
 * @attr multiple boolean - Allow multiple open items
 * @slot default - Child divs with summary attribute
 * @event vk-open - { index: number }
 * @event vk-close - { index: number }
 * @example <vk-accordion> <div summary="Question one?">Answer one.</div> <div summary="Question two?" open>Answer two.</div> </vk-accordion>
 */
export class VkAccordion extends VkBase {
  static tag = 'vk-accordion';
  static observedAttributes = ['multiple'];

  get multiple() { return this.hasAttribute('multiple'); }
  set multiple(v) { this.toggleAttribute('multiple', v); }

  constructor() {
    super();
    this._uid = ++uid;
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

  handleEvent(e) {
    if (e.type === 'keydown') return this._onKeydown(e);
    const trigger = e.target.closest('.trigger');
    if (!trigger) return;
    const item = trigger.closest('.item');
    if (!item) return;
    const idx = Array.from(this.$$('.item')).indexOf(item);

    if (item.hasAttribute('open')) {
      this._setOpen(item, false);
      this.emit('vk-close', { index: idx });
    } else {
      if (!this.multiple) {
        this.$$('.item[open]').forEach(el => this._setOpen(el, false));
      }
      this._setOpen(item, true);
      this.emit('vk-open', { index: idx });
    }
  }

  _setOpen(item, open) {
    item.toggleAttribute('open', open);
    const trigger = item.querySelector('.trigger');
    const content = item.querySelector('.content');
    if (trigger) trigger.setAttribute('aria-expanded', String(open));
    if (content) content.toggleAttribute('inert', !open);
  }

  _onKeydown(e) {
    const trigger = e.target.closest('.trigger');
    if (!trigger) return;
    const triggers = Array.from(this.$$('.trigger'));
    const i = triggers.indexOf(trigger);
    if (i === -1) return;
    let next = -1;
    switch (e.key) {
      case 'ArrowDown': next = (i + 1) % triggers.length; break;
      case 'ArrowUp': next = (i - 1 + triggers.length) % triggers.length; break;
      case 'Home': next = 0; break;
      case 'End': next = triggers.length - 1; break;
      default: return;
    }
    e.preventDefault();
    triggers[next].focus();
  }

  render() {
    const children = Array.from(this.children);
    let html = `<style>${styles}</style>`;

    children.forEach((child, i) => {
      const summary = child.getAttribute('summary') || `Item ${i + 1}`;
      const isOpen = child.hasAttribute('open');
      const tid = `vk-acc-${this._uid}-trigger-${i}`;
      const pid = `vk-acc-${this._uid}-panel-${i}`;
      html += `
        <div class="item" ${isOpen ? 'open' : ''}>
          <h3 class="heading">
            <button class="trigger" type="button" id="${tid}" aria-controls="${pid}" aria-expanded="${isOpen}">
              <span>${escapeHtml(summary)}</span>
              <span class="indicator" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span>
            </button>
          </h3>
          <div class="content" id="${pid}" role="region" aria-labelledby="${tid}" ${isOpen ? '' : 'inert'}><div class="inner"><div><slot name="item-${i}"></slot></div></div></div>
        </div>
      `;
    });

    this._shadow.innerHTML = html;
    children.forEach((child, i) => {
      child.setAttribute('slot', `item-${i}`);
    });
  }
}

VkAccordion.define();
