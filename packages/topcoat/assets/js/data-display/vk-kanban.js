import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';

const styles = `
  :host {
    display: flex;
    gap: var(--vk-spacing-md);
    overflow-x: auto;
    padding: var(--vk-spacing-md) 0;
    font-family: var(--vk-font-family);
    min-height: 300px;
  }

  .column {
    flex: 0 0 280px;
    min-width: 260px;
    background: var(--vk-color-surface-sunken);
    border-radius: var(--vk-radius-xl);
    border: 1px solid var(--vk-color-border);
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }

  .col-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--vk-spacing-md);
    font-weight: var(--vk-font-weight-semibold);
    font-size: var(--vk-font-size-sm);
    letter-spacing: var(--vk-tracking-snug);
  }

  .col-count {
    color: var(--vk-color-text-muted);
    font-weight: var(--vk-font-weight-normal);
    font-size: var(--vk-font-size-xs);
    margin-left: var(--vk-spacing-xs);
  }

  .col-body {
    padding: var(--vk-spacing-sm);
    overflow-y: auto;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-sm);
  }

  .card {
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md);
    box-shadow: var(--vk-shadow-xs);
    padding: var(--vk-spacing-md);
    cursor: grab;
    font-size: var(--vk-font-size-sm);
    transition: box-shadow var(--vk-transition-fast), transform var(--vk-transition-fast), border-color var(--vk-transition-fast);
  }
  .card:hover { box-shadow: var(--vk-shadow-md); transform: translateY(-1px); border-color: var(--vk-color-border-strong); }
  .card:active { cursor: grabbing; }
  .card.dragging { opacity: 0.45; box-shadow: var(--vk-shadow-lg); }
  .card .card-title {
    font-weight: var(--vk-font-weight-semibold);
    letter-spacing: var(--vk-tracking-snug);
    margin-bottom: var(--vk-spacing-xs);
  }
  .card .card-desc {
    color: var(--vk-color-text-secondary);
    font-size: var(--vk-font-size-xs);
    line-height: 1.5;
  }

  .add-btn {
    padding: var(--vk-spacing-sm);
    background: none;
    border: 1px dashed var(--vk-color-border-strong);
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text-muted);
    cursor: pointer;
    font: inherit;
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    transition: border-color var(--vk-transition-fast), color var(--vk-transition-fast), background var(--vk-transition-fast);
  }
  .add-btn:hover { border-color: var(--vk-color-primary); color: var(--vk-color-primary); background: var(--vk-color-primary-light); }
`;

/**
 * @vk-component
 * Drag-and-drop kanban board.
 * @category data-display
 * @attr columns string - Comma-separated column names
 * @slot default - Main content
 * @event vk-add - { title: string }
 * @event vk-move - {}
 * @example <vk-kanban columns="Todo,Doing,Done"></vk-kanban>
 */
export class VkKanban extends VkBase {
  static tag = 'vk-kanban';
  static observedAttributes = ['columns'];
  _dragSrc = null;

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('dragstart', this);
    this._shadow.addEventListener('dragend', this);
    this._shadow.addEventListener('dragover', this);
    this._shadow.addEventListener('drop', this);
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('slotchange', this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('dragstart', this);
    this._shadow.removeEventListener('dragend', this);
    this._shadow.removeEventListener('dragover', this);
    this._shadow.removeEventListener('drop', this);
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('slotchange', this);
  }

  handleEvent(e) {
    if (e.type === 'slotchange') { this._updateCounts(); return; }

    const card = e.target.closest('.card');
    const addBtn = e.target.closest('.add-btn');

    if (addBtn && e.type === 'click') {
      const col = addBtn.closest('.column');
      const title = prompt('Card title:');
      if (!title) return;
      const newCard = document.createElement('div');
      newCard.className = 'card';
      newCard.draggable = true;
      newCard.innerHTML = `<div class="card-title">${escapeHtml(title)}</div>`;
      col.querySelector('.col-body').insertBefore(newCard, addBtn);
      this._updateCounts();
      this.emit('vk-add', { title });
      return;
    }

    if (e.type === 'dragstart' && card) {
      this._dragSrc = card;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      return;
    }

    if (e.type === 'dragend' && card) {
      card.classList.remove('dragging');
      this._dragSrc = null;
      return;
    }

    if (e.type === 'dragover') {
      if (!e.target.closest('.col-body')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      return;
    }

    if (e.type === 'drop') {
      const colBody = e.target.closest('.col-body');
      if (!colBody || !this._dragSrc) return;
      e.preventDefault();
      if (this._dragSrc !== card) {
        const addBtnEl = colBody.querySelector('.add-btn');
        if (card && card.parentNode === colBody) {
          colBody.insertBefore(this._dragSrc, card.nextSibling);
        } else {
          colBody.insertBefore(this._dragSrc, addBtnEl);
        }
        this._updateCounts();
        this.emit('vk-move');
      }
    }
  }

  _updateCounts() {
    this._shadow.querySelectorAll('.column').forEach(col => {
      const body = col.querySelector('.col-body');
      if (!body) return;
      const slot = body.querySelector('slot');
      const slotted = slot ? slot.assignedElements().length : 0;
      const shadowCards = body.querySelectorAll('.card').length;
      const el = col.querySelector('.col-count');
      if (el) el.textContent = `(${slotted + shadowCards})`;
    });
  }

  render() {
    const columns = this.getAttribute('columns') || 'To Do,In Progress,Done';
    const colList = columns.split(',').map(c => c.trim());

    let html = `<style>${styles}</style>`;
    colList.forEach((name, ci) => {
      const safeName = escapeHtml(name);
      html += `
        <section class="column" part="column" data-col="${ci}" role="group" aria-label="${safeName}">
          <div class="col-header" part="col-header">
            <span>${safeName} <span class="col-count">(0)</span></span>
          </div>
          <div class="col-body">
            <slot name="col-${ci}"></slot>
            <button class="add-btn" type="button" aria-label="Add card to ${safeName}">+ Add Card</button>
          </div>
        </section>
      `;
    });

    this._shadow.innerHTML = html;
    Array.from(this.children).forEach(child => {
      const col = parseInt(child.getAttribute('column'), 10) || 0;
      child.setAttribute('slot', `col-${col}`);
    });
    this._updateCounts();
  }
}

VkKanban.define();
