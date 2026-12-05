import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    width: 100%;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    overflow: hidden;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--vk-spacing-sm);
  }

  .header[hidden] { display: none; }

  .label:empty { display: none; }

  .actions {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-xs);
    margin-left: auto;
    flex-shrink: 0;
  }

  .actions:empty { display: none; }

  .body {
    min-width: 0;
  }

  /* Light · surface (code / JSON panels) — default when variant is absent or light */
  :host(:not([variant="dark"])) {
    background: var(--vk-color-surface);
    box-shadow: var(--vk-shadow-xs);
  }

  :host(:not([variant="dark"])) .header {
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: var(--vk-color-surface-sunken);
    border-bottom: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs);
    color: var(--vk-color-text-secondary);
  }

  :host(:not([variant="dark"])) .label {
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
  }

  :host(:not([variant="dark"])[padding="md"]) .body { padding: var(--vk-spacing-lg); }
  :host(:not([variant="dark"])[padding="sm"]) .body { padding: var(--vk-spacing-md); }
  :host(:not([variant="dark"]):not([padding="md"]):not([padding="sm"]):not([fill="sunken"])) .body {
    padding: 0;
  }

  /* Light · sunken (demo gallery frames) */
  :host(:not([variant="dark"])[fill="sunken"]) {
    background: var(--vk-color-surface-sunken);
    box-shadow: none;
  }

  :host(:not([variant="dark"])[fill="sunken"]) .header {
    padding: 0.35rem var(--vk-spacing-md);
    font-size: var(--vk-font-size-xs);
    font-weight: var(--vk-font-weight-semibold);
    text-transform: uppercase;
    letter-spacing: var(--vk-tracking-wide);
    color: var(--vk-color-text-muted);
    background: var(--vk-color-surface-alt);
    border-bottom: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-mono);
  }

  :host(:not([variant="dark"])[fill="sunken"]) .label {
    font-weight: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
  }

  :host(:not([variant="dark"])[fill="sunken"]:not([data-has-tabs])) .body {
    padding: var(--vk-spacing-lg);
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 8rem;
    width: 100%;
    box-sizing: border-box;
  }

  :host([data-has-tabs]) .body { padding: 0; width: 100%; }

  /* Dark · surface (code panels) */
  :host([variant="dark"]) {
    background: #11131a;
    border-color: #20242e;
    box-shadow: var(--vk-shadow-xs);
  }

  :host([variant="dark"]) .header {
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: #0e1117;
    color: #aab4c5;
    border-bottom: 1px solid #20242e;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-xs);
  }

  :host([variant="dark"]) .label {
    font-weight: var(--vk-font-weight-medium);
    letter-spacing: var(--vk-tracking-wide);
    text-transform: uppercase;
  }

  :host([variant="dark"]:not([padding="md"]):not([padding="sm"])) .body { padding: 0; }
`;

function slotHasContent(slot) {
  return slot?.assignedNodes({ flatten: true }).some(
    (n) => n.nodeType === Node.ELEMENT_NODE
      || (n.nodeType === Node.TEXT_NODE && n.textContent.trim()),
  );
}

/**
 * @vk-component
 * Bordered frame with optional label header — for demos, code blocks, and structured viewers.
 * @category data-display
 * @attr variant string values=light|dark default=light - Color scheme
 * @attr fill string values=surface|sunken default=surface - Light panel chrome style
 * @attr label string - Header label text
 * @attr padding string values=none|sm|md default=none - Body padding (sunken fill always uses lg)
 * @slot label - Header label (overrides attr)
 * @slot actions - Header trailing actions (e.g. copy button)
 * @slot default - Body content (use vk-tabs embedded for tabbed variants)
 * @example <vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div><vk-button variant="primary">Save</vk-button></div><div><vk-button variant="secondary">Cancel</vk-button></div></vk-tabs></vk-panel>
 */
export class VkPanel extends VkBase {
  static tag = 'vk-panel';
  static observedAttributes = ['variant', 'fill', 'label', 'padding'];

  get variant() { return this.getAttribute('variant') || 'light'; }
  set variant(v) { this.setAttribute('variant', v); }

  get fill() { return this.getAttribute('fill') || 'surface'; }
  set fill(v) { this.setAttribute('fill', v); }

  get label() { return this.getAttribute('label') || ''; }
  set label(v) { this.setAttribute('label', v); }

  get padding() { return this.getAttribute('padding') || 'none'; }
  set padding(v) { this.setAttribute('padding', v); }

  constructor() {
    super();
    this._shadow.addEventListener('slotchange', () => {
      this._syncHeader();
      this._syncTabs();
    });
  }

  connectedCallback() {
    super.connectedCallback();
    queueMicrotask(() => {
      this._syncHeader();
      this._syncTabs();
    });
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;
    if (name === 'label') this._syncHeader();
  }

  _syncTabs() {
    const slot = this._shadow.querySelector('.body slot:not([name])')
      || this._shadow.querySelector('slot:not([name])');
    const assigned = slot?.assignedElements?.() || [];
    const tabs = assigned.find((el) => el.tagName === 'VK-TABS');
    this.toggleAttribute('data-has-tabs', Boolean(tabs));
    for (const el of assigned) {
      if (el.tagName === 'VK-TABS') el.toggleAttribute('embedded', true);
    }
  }

  _syncHeader() {
    const header = this.$('.header');
    const labelEl = this.$('.label');
    if (!header || !labelEl) return;

    const labelSlot = this._shadow.querySelector('slot[name="label"]');
    const actionsSlot = this._shadow.querySelector('slot[name="actions"]');
    const hasLabelSlot = slotHasContent(labelSlot);
    const hasActions = slotHasContent(actionsSlot);
    const hasLabelAttr = Boolean(this.label.trim());

    if (!hasLabelSlot && hasLabelAttr) {
      labelEl.textContent = this.label;
    } else if (!hasLabelSlot && !hasLabelAttr) {
      labelEl.textContent = '';
    } else if (hasLabelSlot) {
      labelEl.textContent = '';
    }

    header.hidden = !(hasLabelSlot || hasLabelAttr || hasActions);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="header" part="header" hidden>
        <span class="label" part="label"><slot name="label"></slot></span>
        <div class="actions" part="actions"><slot name="actions"></slot></div>
      </div>
      <div class="body" part="body"><slot></slot></div>
    `;
    this._syncHeader();
    this._syncTabs();
  }
}

VkPanel.define();
