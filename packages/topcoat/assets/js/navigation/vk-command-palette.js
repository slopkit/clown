import { VkBase } from '@slopkit/core/vk-base.js';
import { animateOverlayClose, CLOSING_ATTR, resolveOpenAttributeChange } from '@slopkit/core/vk-overlay-motion.js';
import { debounce, escapeHtml, readBreakpoint } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const SEARCH_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>';

function getStyles() {
  const bpSm = readBreakpoint('--vk-breakpoint-sm', '640px');
  return `
  :host {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 1100;
    align-items: flex-start;
    justify-content: center;
    padding: min(12vh, 6rem) var(--vk-spacing-md) var(--vk-spacing-md);
  }

  :host([open]),
  :host([data-closing]) {
    display: flex;
  }

  @media (max-width: ${bpSm}) {
    :host([open]),
    :host([data-closing]) {
      padding: var(--vk-spacing-md);
      align-items: stretch;
    }

    .panel {
      max-width: none;
    }

    .footer {
      flex-wrap: wrap;
      gap: var(--vk-spacing-xs);
    }
  }

  .backdrop {
    position: absolute;
    inset: 0;
    background: var(--vk-color-overlay);
    backdrop-filter: blur(6px) saturate(120%);
    -webkit-backdrop-filter: blur(6px) saturate(120%);
  }

  :host([open]):not([data-closing]) .backdrop {
    animation: vk-cmd-fade-in var(--vk-duration-base) var(--vk-ease) both;
  }

  :host([data-closing]) .backdrop {
    animation: vk-cmd-fade-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  .panel {
    position: relative;
    width: 100%;
    max-width: 560px;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-xl);
    box-shadow: var(--vk-shadow-xl);
    overflow: clip;
    z-index: 1;
  }

  :host([open]):not([data-closing]) .panel {
    animation: vk-cmd-pop-in var(--vk-duration-slow) var(--vk-ease-out) both;
  }

  :host([data-closing]) .panel {
    animation: vk-cmd-pop-out var(--vk-duration-base) var(--vk-ease) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop, .panel { animation: none; }
  }

  @keyframes vk-cmd-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes vk-cmd-fade-out { from { opacity: 1; } to { opacity: 0; } }
  @keyframes vk-cmd-pop-in {
    from { opacity: 0; transform: translateY(8px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes vk-cmd-pop-out {
    from { opacity: 1; transform: translateY(0) scale(1); }
    to { opacity: 0; transform: translateY(8px) scale(0.97); }
  }

  .search-row {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: var(--vk-spacing-md) var(--vk-spacing-lg);
    border-bottom: 1px solid var(--vk-color-border);
  }

  .search-icon {
    display: flex;
    color: var(--vk-color-text-muted);
    flex-shrink: 0;
  }

  input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font: inherit;
    font-size: var(--vk-font-size-lg);
    color: var(--vk-color-text);
    min-width: 0;
    letter-spacing: var(--vk-tracking-snug);
  }
  input::placeholder { color: var(--vk-color-text-muted); }

  .results {
    max-height: min(50vh, 420px);
    overflow-y: auto;
    padding: var(--vk-spacing-xs);
  }

  .section-label {
    padding: var(--vk-spacing-sm) var(--vk-spacing-md) var(--vk-spacing-xs);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
    color: var(--vk-color-text-muted);
  }

  .item {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    padding: 0.625rem var(--vk-spacing-md);
    border-radius: var(--vk-radius-md);
    color: var(--vk-color-text);
    cursor: pointer;
    transition: background var(--vk-transition-fast), color var(--vk-transition-fast);
  }
  .item:hover,
  .item.active {
    background: var(--vk-color-surface-hover);
  }

  .item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: var(--vk-radius-md);
    background: color-mix(in srgb, var(--vk-color-primary) 10%, transparent);
    color: var(--vk-color-primary);
    flex-shrink: 0;
  }

  .item-body { flex: 1; min-width: 0; }
  .item-label {
    font-weight: var(--vk-font-weight-medium);
    font-size: var(--vk-font-size-sm);
    line-height: 1.35;
  }
  .item-hint {
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-muted);
    line-height: 1.35;
    margin-top: 1px;
  }

  .empty {
    padding: var(--vk-spacing-xl) var(--vk-spacing-md);
    text-align: center;
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-sm);
  }

  .footer {
    display: flex;
    gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-sm) var(--vk-spacing-lg);
    border-top: 1px solid var(--vk-color-border);
    color: var(--vk-color-text-muted);
    font-size: var(--vk-font-size-xs);
  }

  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.25rem;
    padding: 0.1rem 0.35rem;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface-alt);
    font-family: inherit;
    font-size: 0.7rem;
    line-height: 1.2;
  }
`;
}

/**
 * @vk-component
 * Command palette with grouped results, recents, and keyboard navigation.
 * @category navigation
 * @attr open boolean
 * @attr placeholder string
 * @attr options string - JSON [{ group?, items: [{ value, label, hint?, icon? }] }]
 * @attr recents string - JSON [{ value, label, hint?, icon? }]
 * @attr debounce number default=200
 * @event vk-search - { value: string }
 * @event vk-select - { value: string, item: object }
 * @event vk-open - {}
 * @event vk-close - {}
 * @example <vk-command-palette open placeholder="Search commands…" options='[{"items":[{"value":"home","label":"Go home","icon":"home"}]}]'></vk-command-palette>
 */
export class VkCommandPalette extends VkBase {
  static tag = 'vk-command-palette';
  static observedAttributes = ['open', 'placeholder', 'options', 'recents', 'debounce'];

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', v); }

  constructor() {
    super();
    this._query = '';
    this._highlight = -1;
    this._flatItems = [];
    this._debounceMs = 200;
    this._emitSearch = debounce((value) => this.emit('vk-search', { value }), 200);
    this._onDocClick = this._onDocClick.bind(this);
    this._onDocKeydown = this._onDocKeydown.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('input', this);
    this._shadow.addEventListener('click', this);
    this._shadow.addEventListener('keydown', this);
    document.addEventListener('mousedown', this._onDocClick);
    document.addEventListener('keydown', this._onDocKeydown);
    if (this.open) this._onOpen();
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('input', this);
    this._shadow.removeEventListener('click', this);
    this._shadow.removeEventListener('keydown', this);
    document.removeEventListener('mousedown', this._onDocClick);
    document.removeEventListener('keydown', this._onDocKeydown);
    this._unlockScroll();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'open') {
      const action = resolveOpenAttributeChange(this, name, oldVal, newVal, () => this.close());
      if (action === 'open' && this.isConnected) this._onOpen();
      return;
    }
    if (name === 'options' || name === 'recents') {
      this._refreshResults();
      return;
    }
    if (name === 'debounce') {
      this._debounceMs = Number(newVal || 200);
      this._emitSearch = debounce((value) => this.emit('vk-search', { value }), this._debounceMs);
      return;
    }
    super.attributeChangedCallback(name, oldVal, newVal);
  }

  handleEvent(e) {
    if (e.type === 'mousedown') {
      this._onDocClick(e);
      return;
    }
    if (e.type === 'keydown') {
      this._onKeydown(e);
      return;
    }
    if (e.type === 'click') {
      this._onClick(e);
      return;
    }
    if (e.type === 'input') {
      this._onInput(e);
    }
  }

  _parseOptions() {
    try {
      const parsed = JSON.parse(this.getAttribute('options') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _parseRecents() {
    try {
      const parsed = JSON.parse(this.getAttribute('recents') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _matchesQuery(item, q) {
    const label = (item.label || '').toLowerCase();
    const hint = (item.hint || '').toLowerCase();
    const value = (item.value || '').toLowerCase();
    return label.includes(q) || hint.includes(q) || value.includes(q);
  }

  _buildSections() {
    const q = this._query.trim().toLowerCase();
    if (!q) {
      const recents = this._parseRecents();
      if (recents.length) return [{ group: 'Recent', items: recents }];
    }

    const sections = [];
    for (const section of this._parseOptions()) {
      const items = (section.items || []).filter((item) => !q || this._matchesQuery(item, q));
      if (items.length) sections.push({ group: section.group, items });
    }
    return sections;
  }

  _flattenSections(sections) {
    const flat = [];
    for (const section of sections) {
      for (const item of section.items) flat.push(item);
    }
    return flat;
  }

  _refreshResults() {
    const container = this.$('.results');
    if (!container) return;

    const sections = this._buildSections();
    this._flatItems = this._flattenSections(sections);

    if (this._highlight >= this._flatItems.length) {
      this._highlight = this._flatItems.length - 1;
    }
    if (this._query.trim() && this._flatItems.length && this._highlight < 0) {
      this._highlight = 0;
    }
    if (!this._flatItems.length) {
      this._highlight = -1;
    }

    if (!sections.length) {
      container.innerHTML = `<div class="empty">${escapeHtml(this._query.trim() ? 'No results found' : 'Start typing to search')}</div>`;
      return;
    }

    let idx = 0;
    container.innerHTML = sections.map((section) => {
      const heading = section.group
        ? `<div class="section-label">${escapeHtml(section.group)}</div>`
        : '';
      const items = section.items.map((item) => {
        const current = idx;
        const active = current === this._highlight ? ' active' : '';
        idx += 1;
        const icon = item.icon
          ? `<span class="item-icon"><vk-icon name="${escapeHtml(item.icon)}" size="16"></vk-icon></span>`
          : '';
        const hint = item.hint
          ? `<div class="item-hint">${escapeHtml(item.hint)}</div>`
          : '';
        return `
          <div class="item${active}" part="item" role="option" data-index="${current}" data-value="${escapeHtml(item.value)}" tabindex="-1">
            ${icon}
            <div class="item-body">
              <div class="item-label">${escapeHtml(item.label || item.value)}</div>
              ${hint}
            </div>
          </div>`;
      }).join('');
      return `${heading}${items}`;
    }).join('');

    if (this._highlight >= 0) {
      container.querySelector('.item.active')?.scrollIntoView({ block: 'nearest' });
    }
  }

  _selectItem(item) {
    if (!item) return;
    this.emit('vk-select', { value: String(item.value), item });
    this.close();
  }

  close() {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    animateOverlayClose(this, {
      selectors: ['.backdrop', '.panel'],
      fallbackMs: 400,
      onComplete: () => {
        this._onClose();
        this.emit('vk-close');
      },
    });
  }

  _onOpen() {
    this._query = '';
    this._highlight = -1;
    this.emit('vk-open');
    this._lockScroll();
    this._refreshResults();
    requestAnimationFrame(() => {
      const input = this.$('input');
      if (input) {
        input.value = '';
        input.focus();
      }
    });
  }

  _onClose() {
    this._query = '';
    this._highlight = -1;
    this._unlockScroll();
    this._refreshResults();
  }

  _lockScroll() {
    if (this._scrollLocked) return;
    this._prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  _unlockScroll() {
    if (!this._scrollLocked) return;
    document.body.style.overflow = this._prevBodyOverflow || '';
    this._scrollLocked = false;
  }

  _onInput(e) {
    const input = e.target.closest('input');
    if (!input) return;
    this._query = input.value;
    this._highlight = this._query.trim() ? 0 : -1;
    this._refreshResults();
    const ms = Number(this.getAttribute('debounce') || 200);
    if (this._debounceMs !== ms) {
      this._debounceMs = ms;
      this._emitSearch = debounce((value) => this.emit('vk-search', { value }), ms);
    }
    this._emitSearch(this._query);
  }

  _onClick(e) {
    if (this.hasAttribute(CLOSING_ATTR)) return;
    if (e.target.closest('.backdrop')) {
      this.close();
      return;
    }
    const item = e.target.closest('.item');
    if (!item) return;
    const index = Number(item.dataset.index);
    this._selectItem(this._flatItems[index]);
  }

  _onKeydown(e) {
    const input = e.target.closest('input');
    if (!input || !this.open || this.hasAttribute(CLOSING_ATTR)) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this._highlight = this._flatItems.length
          ? (this._highlight + 1) % this._flatItems.length
          : -1;
        this._refreshResults();
        break;
      case 'ArrowUp':
        e.preventDefault();
        this._highlight = this._flatItems.length
          ? (this._highlight <= 0 ? this._flatItems.length - 1 : this._highlight - 1)
          : -1;
        this._refreshResults();
        break;
      case 'Enter':
        e.preventDefault();
        if (this._highlight >= 0) {
          this._selectItem(this._flatItems[this._highlight]);
        } else if (this._flatItems.length === 1) {
          this._selectItem(this._flatItems[0]);
        }
        break;
      default:
        break;
    }
  }

  _onDocKeydown(e) {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      this.close();
    }
  }

  _onDocClick(e) {
    if (!this.open || this.hasAttribute(CLOSING_ATTR)) return;
    const path = e.composedPath();
    if (!path.includes(this)) this.close();
  }

  render() {
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="backdrop" part="backdrop"></div>
      <div class="panel" part="panel" role="dialog" aria-modal="true" aria-label="Command palette">
        <div class="search-row">
          <span class="search-icon">${SEARCH_ICON}</span>
          <input
            part="input"
            type="search"
            autocomplete="off"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            placeholder="${escapeHtml(this.getAttribute('placeholder') || 'Search commands…')}"
          >
        </div>
        <div class="results" part="results" role="listbox"></div>
        <div class="footer" part="footer">
          <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    `;
    this._refreshResults();
  }
}

VkCommandPalette.define();
