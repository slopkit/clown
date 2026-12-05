import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: block; font-family: var(--vk-font-family); font-size: var(--vk-font-size-sm);
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md); overflow: auto;
    max-height: 20rem;
  }
  ul { list-style: none; margin: 0; padding: var(--vk-spacing-xs) 0; }
  .item { user-select: none; }
  .row {
    display: flex; align-items: center; gap: var(--vk-spacing-xs);
    padding: 0.25rem var(--vk-spacing-sm); cursor: pointer; border-radius: var(--vk-radius-sm);
  }
  .row:hover { background: var(--vk-color-surface-hover); }
  .row[aria-selected="true"] { background: var(--vk-color-primary-light); color: var(--vk-color-primary); }
  .toggle {
    width: 1rem; border: none; background: none; cursor: pointer; color: var(--vk-color-text-muted);
    padding: 0; font: inherit; flex-shrink: 0;
  }
  .toggle.hidden { visibility: hidden; }
  .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .children { margin-left: 1rem; }
  .children[hidden] { display: none; }
`;

function renderNode(node, depth = 0) {
  const hasKids = node.children?.length;
  const id = `t${Math.random().toString(36).slice(2, 9)}`;
  const kids = hasKids
    ? `<ul class="children" id="${id}">${node.children.map((c) => renderNode(c, depth + 1)).join('')}</ul>`
    : '';
  return `<li class="item" role="treeitem" aria-expanded="${node.open !== false}">
    <div class="row" tabindex="${depth === 0 ? '0' : '-1'}">
      <button type="button" class="toggle ${hasKids ? '' : 'hidden'}" aria-label="Toggle">${node.open !== false ? '▾' : '▸'}</button>
      <span class="label">${escapeHtml(node.label ?? node.name ?? 'Item')}</span>
    </div>
    ${kids}
  </li>`;
}

/**
 * @vk-component
 * Expandable tree from JSON nodes.
 * @category data-display
 * @attr data string - JSON tree nodes
 * @slot default - Main content
 * @event vk-select - { label: string }
 * @example <vk-tree data='[{"label":"src","children":[{"label":"app.js"}]}]'></vk-tree>
 */
export class VkTree extends VkBase {
  static tag = 'vk-tree';
  static observedAttributes = ['data'];

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
  }

  handleEvent(e) {
    if (e.type === 'keydown') {
      const row = e.target.closest('.row');
      if (!row) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        row.click();
      }
      return;
    }
    const toggle = e.target.closest('.toggle');
    if (toggle && !toggle.classList.contains('hidden')) {
      const item = toggle.closest('.item');
      const children = item?.querySelector(':scope > .children');
      const open = toggle.textContent.trim() === '▸';
      toggle.textContent = open ? '▾' : '▸';
      item?.setAttribute('aria-expanded', String(open));
      if (children) children.hidden = !open;
      return;
    }
    const row = e.target.closest('.row');
    if (row) {
      this._shadow.querySelectorAll('.row[aria-selected="true"]').forEach((r) => r.removeAttribute('aria-selected'));
      row.setAttribute('aria-selected', 'true');
      const label = row.querySelector('.label')?.textContent || '';
      this.emit('vk-select', { label });
    }
  }

  render() {
    let body = '';
    const raw = this.getAttribute('data');
    if (raw) {
      try {
        const nodes = JSON.parse(raw);
        const list = Array.isArray(nodes) ? nodes : [nodes];
        body = `<ul role="tree">${list.map((n) => renderNode(n)).join('')}</ul>`;
      } catch {
        body = '<p>Invalid tree data</p>';
      }
    } else {
      body = '<slot></slot>';
    }
    this._shadow.innerHTML = `<style>${styles}</style>${body}`;
  }
}

VkTree.define();
