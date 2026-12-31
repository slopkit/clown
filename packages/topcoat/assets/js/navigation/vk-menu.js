import { VkBase } from '@slopkit/core/vk-base.js';
import { adoptLightStyles } from '@slopkit/core/vk-light-styles.js';

const styles = `
  :host {
    display: inline-block;
    position: relative;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  .trigger {
    cursor: pointer;
  }

  .menu {
    position: absolute;
    z-index: 1000;
    min-width: 200px;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-lg);
    padding: var(--vk-spacing-xs);
    display: none;
  }
  :host([open]) .menu { display: block; animation: menuIn var(--vk-duration-base) var(--vk-ease-out); }

  :host([placement="bottom-start"]) .menu { top: 100%; left: 0; margin-top: 4px; }
  :host([placement="bottom"])       .menu { top: 100%; left: 50%; transform: translateX(-50%); margin-top: 4px; }
  :host([placement="bottom-end"])   .menu { top: 100%; right: 0; margin-top: 4px; }

  .submenu {
    position: relative;
  }
  .submenu .menu {
    left: 100%;
    top: 0;
    margin-left: 4px;
  }

  @keyframes menuIn {
    from { opacity: 0; transform: translateY(-4px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

/** The items are the page's own markup, out of reach of the shadow styles. */
const lightStyles = `
  :where(vk-menu .item) {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: 0.5rem var(--vk-spacing-md);
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text);
    cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
    white-space: nowrap;
    text-decoration: none;
    font-weight: var(--vk-font-weight-medium);
  }
  :where(vk-menu .item:hover) { background: var(--vk-color-surface-hover); }
  :where(vk-menu .item.danger) { color: var(--vk-color-danger-text); }
  :where(vk-menu .item.danger:hover) { background: var(--vk-color-danger-light); }

  :where(vk-menu .item .icon) { width: 18px; height: 18px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }

  :where(vk-menu .divider) {
    height: 1px;
    background: var(--vk-color-border);
    margin: var(--vk-spacing-xs) 0;
  }

  :where(vk-menu .shortcut) {
    margin-left: auto;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-xs);
  }
`;

/**
 * @vk-component
 * Dropdown menu with keyboard navigation.
 * @category navigation
 * @attr open boolean
 * @attr placement string values=bottom|top
 * @slot default - Main content
 * @event vk-select - { text: string }
 * @example <vk-menu> <vk-button slot="trigger">Actions</vk-button> <div class="item">Edit</div> <div class="item">Delete</div> </vk-menu>
 */
export class VkMenu extends VkBase {
  static tag = 'vk-menu';
  static observedAttributes = ['open', 'placement'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  get placement() { return this.getAttribute('placement') || 'bottom-start'; }
  set placement(v) { this.setAttribute('placement', v); }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'open') {
      this._syncOpenState();
      if (this.open) this._focusFirstItem();
    } else {
      this.render();
    }
  }

  connectedCallback() {
    adoptLightStyles(this, 'vk-menu', lightStyles);
    super.connectedCallback();
    this.addEventListener('click', this._onTrigger);
    this.addEventListener('keydown', this._onKeydown);
    document.addEventListener('click', this._onDocClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('click', this._onTrigger);
    this.removeEventListener('keydown', this._onKeydown);
    document.removeEventListener('click', this._onDocClick);
  }

  _items() {
    return Array.from(this.querySelectorAll('.item')).filter(el => !el.closest('.submenu'));
  }

  _syncOpenState() {
    const trigger = this.$('.trigger');
    if (trigger) trigger.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    this._items().forEach(item => {
      if (!item.hasAttribute('role')) item.setAttribute('role', 'menuitem');
      item.tabIndex = -1;
    });
  }

  _focusFirstItem() {
    const items = this._items();
    if (items.length) {
      items[0].tabIndex = 0;
      items[0].focus();
    }
  }

  _moveFocus(dir) {
    const items = this._items();
    if (!items.length) return;
    const activeEl = items.find(i => i === document.activeElement);
    let idx = activeEl ? items.indexOf(activeEl) : -1;
    idx = (idx + dir + items.length) % items.length;
    items.forEach((it, i) => { it.tabIndex = i === idx ? 0 : -1; });
    items[idx].focus();
  }

  _onTrigger = (e) => {
    // From out here `e.target` is the page's element, never one of the shadow tree.
    const path = e.composedPath();
    if (path.includes(this.$('.menu'))) {
      const item = e.target.closest('.item');
      if (item && !item.closest('.submenu')) {
        this.emit('vk-select', { text: item.textContent.trim() });
        this.open = false;
      }
      return;
    }
    if (path.includes(this.$('.trigger'))) {
      this.open = !this.open;
    }
  };

  _onKeydown = (e) => {
    if (e.key === 'Escape' && this.open) {
      this.open = false;
      const triggerEl = this.querySelector('[slot="trigger"]');
      (triggerEl || this).focus?.();
      e.stopPropagation();
      return;
    }
    if (!this.open) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.open = true;
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); this._moveFocus(1); break;
      case 'ArrowUp': e.preventDefault(); this._moveFocus(-1); break;
      case 'Home': e.preventDefault(); { const it = this._items(); if (it.length) { it.forEach((x, i) => x.tabIndex = i === 0 ? 0 : -1); it[0].focus(); } } break;
      case 'End': e.preventDefault(); { const it = this._items(); if (it.length) { it.forEach((x, i) => x.tabIndex = i === it.length - 1 ? 0 : -1); it[it.length - 1].focus(); } } break;
      default: break;
    }
  };

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="trigger" part="trigger" aria-haspopup="menu" aria-expanded="${this.open ? 'true' : 'false'}"><slot name="trigger"><slot></slot></slot></div>
      <div class="menu" part="menu" role="menu"><slot name="items"></slot></div>
    `;
    this._syncOpenState();
  }
}

VkMenu.define();
