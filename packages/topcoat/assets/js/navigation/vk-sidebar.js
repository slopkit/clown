import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex;
    flex-direction: column;
    width: var(--vk-sidebar-width, 260px);
    min-width: var(--vk-sidebar-width, 260px);
    height: 100%;
    background: var(--vk-color-surface);
    border-right: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    transition: width var(--vk-transition-base), min-width var(--vk-transition-base);
    overflow: hidden;
  }

  :host([collapsed]) {
    width: 60px;
    min-width: 60px;
  }

  .header {
    display: flex;
    align-items: center;
    padding: var(--vk-spacing-md);
    border-bottom: 1px solid var(--vk-color-border);
    min-height: 56px;
  }

  .toggle {
    margin-left: auto;
    background: none;
    border: none;
    color: var(--vk-color-text-muted);
    cursor: pointer;
    padding: 4px;
    font-size: var(--vk-font-size-lg);
    line-height: 1;
  }
  .toggle:hover { color: var(--vk-color-text); }
  .toggle:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); border-radius: var(--vk-radius-sm); }
  :host([collapsed]) .toggle { margin-left: 0; }

  .nav {
    flex: 1;
    overflow-y: auto;
    padding: var(--vk-spacing-xs);
  }

  .item {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: 0.55rem var(--vk-spacing-md);
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text-secondary);
    cursor: pointer;
    text-decoration: none;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
    white-space: nowrap;
    margin-bottom: 2px;
    font-weight: var(--vk-font-weight-medium);
  }
  .item:hover { background: var(--vk-color-surface-hover); color: var(--vk-color-text); }
  .item.active {
    background: var(--vk-color-primary-light);
    color: var(--vk-color-primary);
    font-weight: var(--vk-font-weight-semibold);
  }
  .item.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 20%;
    bottom: 20%;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--vk-color-primary);
  }

  .item .icon {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .item .label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([collapsed]) .item .label { display: none; }
  :host([collapsed]) .item { justify-content: center; padding: var(--vk-spacing-sm); }
  :host([collapsed]) .header > :not(.toggle) { display: none; }

  .section-title {
    padding: var(--vk-spacing-md) var(--vk-spacing-md) var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    color: var(--vk-color-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  :host([collapsed]) .section-title { display: none; }
`;

/**
 * @vk-component
 * Collapsible sidebar navigation shell.
 * @category navigation
 * @attr collapsed boolean
 * @slot default - Navigation links
 * @event vk-toggle - { collapsed: boolean }
 * @example <vk-sidebar> <a href="#">Dashboard</a> </vk-sidebar>
 */
export class VkSidebar extends VkBase {
  static tag = 'vk-sidebar';
  static observedAttributes = ['collapsed'];

  get collapsed() { return this.hasAttribute('collapsed'); }
  set collapsed(v) { this.toggleAttribute('collapsed', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    const toggle = e.target.closest('.toggle');
    if (toggle) {
      this.collapsed = !this.collapsed;
      toggle.setAttribute('aria-expanded', this.collapsed ? 'false' : 'true');
      this.emit('vk-toggle', { collapsed: this.collapsed });
    }
  }

  render() {
    const expanded = !this.collapsed;
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header">
        <slot name="brand"><strong>SlopKit UI</strong></slot>
        <button class="toggle" part="toggle" type="button" aria-label="${expanded ? 'Collapse sidebar' : 'Expand sidebar'}" aria-expanded="${expanded ? 'true' : 'false'}">
          <span aria-hidden="true">${this.collapsed ? '&#9654;' : '&#9664;'}</span>
        </button>
      </div>
      <nav class="nav" part="nav" aria-label="Sidebar">
        <slot></slot>
      </nav>
    `;
  }
}

VkSidebar.define();
