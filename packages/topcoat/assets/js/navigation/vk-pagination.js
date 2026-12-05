import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
  }

  nav {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2.25rem;
    height: 2.25rem;
    padding: 0 var(--vk-spacing-xs);
    border: 1px solid transparent;
    border-radius: var(--vk-radius-md);
    background: transparent;
    color: var(--vk-color-text-secondary);
    cursor: pointer;
    font: inherit;
    font-variant-numeric: tabular-nums;
    font-weight: var(--vk-font-weight-medium);
    transition: background var(--vk-transition-fast), border-color var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  button:hover:not(:disabled):not(.active) {
    background: var(--vk-color-surface-hover);
    color: var(--vk-color-text);
  }
  button:focus-visible { outline: none; box-shadow: var(--vk-shadow-focus); }
  button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  button.active {
    background: var(--vk-color-primary);
    border-color: transparent;
    color: var(--vk-color-on-primary);
    box-shadow: var(--vk-shadow-xs);
  }

  .ellipsis {
    color: var(--vk-color-text-muted);
    padding: 0 var(--vk-spacing-xs);
  }
`;

/**
 * @vk-component
 * Page number pagination control.
 * @category navigation
 * @attr total number - Total pages
 * @attr current number default=1
 * @attr siblings number - Pages shown each side
 * @slot default - Main content
 * @event vk-change - { page: number }
 * @example <vk-pagination total="10" current="3" siblings="1"></vk-pagination>
 */
export class VkPagination extends VkBase {
  static tag = 'vk-pagination';
  static observedAttributes = ['total', 'current', 'siblings'];

  get total() { return parseInt(this.getAttribute('total')) || 1; }
  set total(v) { this.setAttribute('total', v); }

  get current() {
    const raw = parseInt(this.getAttribute('current')) || 1;
    return Math.min(Math.max(1, raw), Math.max(1, this.total));
  }
  set current(v) { this.setAttribute('current', v); this.render(); }

  get siblings() { return parseInt(this.getAttribute('siblings')) || 1; }
  set siblings(v) { this.setAttribute('siblings', v); }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
  }

  handleEvent(e) {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.page) {
      const page = parseInt(btn.dataset.page);
      this.current = page;
      this.emit('vk-change', { page });
    }
  }

  render() {
    const total = this.total;
    const cur = this.current;
    const sib = this.siblings;
    const range = sib * 2 + 1;
    let start = Math.max(1, cur - sib);
    let end = Math.min(total, cur + sib);

    if (end - start + 1 < range) {
      if (start === 1) end = Math.min(total, start + range - 1);
      else start = Math.max(1, end - range + 1);
    }

    let html = `<style>${styles}</style><nav aria-label="Pagination" part="nav">`;
    html += `<button data-page="${cur - 1}" ${cur <= 1 ? 'disabled' : ''} type="button" part="prev" aria-label="Go to previous page"><span aria-hidden="true">&laquo;</span></button>`;

    if (start > 1) {
      html += `<button data-page="1" type="button" part="page" aria-label="Go to page 1">1</button>`;
      if (start > 2) html += '<span class="ellipsis" aria-hidden="true">&hellip;</span>';
    }

    for (let i = start; i <= end; i++) {
      const isCur = i === cur;
      html += `<button data-page="${i}" class="${isCur ? 'active' : ''}" type="button" part="page${isCur ? ' page-active' : ''}" aria-label="${isCur ? 'Current page, page ' + i : 'Go to page ' + i}"${isCur ? ' aria-current="page"' : ''}>${i}</button>`;
    }

    if (end < total) {
      if (end < total - 1) html += '<span class="ellipsis" aria-hidden="true">&hellip;</span>';
      html += `<button data-page="${total}" type="button" part="page" aria-label="Go to page ${total}">${total}</button>`;
    }

    html += `<button data-page="${cur + 1}" ${cur >= total ? 'disabled' : ''} type="button" part="next" aria-label="Go to next page"><span aria-hidden="true">&raquo;</span></button>`;
    html += '</nav>';

    this._shadow.innerHTML = html;
  }
}

VkPagination.define();
