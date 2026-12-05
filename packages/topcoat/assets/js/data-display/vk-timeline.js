import { VkBase } from '@slopkit/core/vk-base.js';
import { escapeHtml } from '@slopkit/core/vk-utils.js';
import '@slopkit/media/vk-icon.js';

const styles = `
  :host {
    display: block;
    container-type: inline-size;
    font-family: var(--vk-font-family);
    --vk-timeline-gutter: 3rem;
    --vk-timeline-spine: calc(var(--vk-timeline-gutter) / 2);
    --vk-timeline-nest: 2rem;
    --vk-timeline-node-sub: 2.25rem;
    --vk-timeline-node-primary: 2.75rem;
    --vk-timeline-line: var(--vk-color-border);
    position: relative;
  }

  @container (min-width: 768px) {
    :host {
      --vk-timeline-gutter: 3.25rem;
      --vk-timeline-nest: 2.5rem;
    }
  }

  :host([size="sm"]) {
    --vk-timeline-gutter: 2.5rem;
    --vk-timeline-nest: 1.5rem;
    --vk-timeline-node-sub: 1.875rem;
    --vk-timeline-node-primary: 2.25rem;
  }

  .timeline {
    position: relative;
    margin: 0;
    padding: 0;
  }

  .timeline::before {
    content: "";
    position: absolute;
    left: var(--vk-timeline-spine);
    top: calc(var(--vk-timeline-node-primary) / 2 + 0.125rem);
    bottom: 0.5rem;
    width: 0;
    border-left: 2px solid var(--vk-timeline-line);
    transform: translateX(-50%);
    pointer-events: none;
  }

  .stage {
    margin-bottom: 0.5rem;
  }

  .row {
    display: grid;
    grid-template-columns: var(--vk-timeline-gutter) 1fr;
    gap: 0 1.25rem;
    align-items: start;
  }

  .row--primary {
    padding-bottom: 0.75rem;
  }

  .row--sub {
    padding-bottom: 1rem;
    list-style: none;
  }

  .flat-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .row--flat {
    padding-bottom: 1rem;
    list-style: none;
    align-items: center;
  }

  .row--flat.row--node-start {
    align-items: start;
  }

  .row--flat .gutter {
    min-height: auto;
    align-self: center;
  }

  .row--flat.row--node-start .gutter {
    align-self: start;
    min-height: var(--vk-timeline-node-primary);
  }

  .row--flat:last-child {
    padding-bottom: 0;
  }

  .row--flat .card {
    margin-top: 0;
  }

  :host([flat]) .timeline::before {
    top: calc(var(--vk-timeline-node-primary) / 2 + 0.125rem);
  }

  .gutter {
    position: relative;
    display: flex;
    justify-content: center;
    min-height: var(--vk-timeline-node-primary);
  }

  .row--sub .gutter {
    min-height: var(--vk-timeline-node-sub);
  }

  .branch {
    position: absolute;
    top: calc(var(--vk-timeline-node-sub) / 2);
    left: 50%;
    width: calc(var(--vk-timeline-gutter) / 2 + 1.25rem + var(--vk-timeline-nest) + var(--vk-timeline-node-sub) / 2);
    height: 0;
    border-top: 2px solid var(--vk-timeline-line);
    transform: translateY(-50%);
    pointer-events: none;
  }

  .node {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border-radius: 50%;
    box-shadow: 0 0 0 3px var(--vk-color-bg, var(--vk-color-surface));
  }

  .node--primary {
    width: var(--vk-timeline-node-primary);
    height: var(--vk-timeline-node-primary);
    color: var(--vk-color-primary);
    border: 2px solid var(--vk-color-primary);
    background: var(--vk-color-surface);
    font-family: var(--vk-font-display);
    font-size: 1.0625rem;
    font-weight: var(--vk-font-weight-semibold);
    line-height: 1;
  }

  .node--sub {
    width: var(--vk-timeline-node-sub);
    height: var(--vk-timeline-node-sub);
    color: var(--vk-color-text);
    border: 2px solid var(--vk-color-border);
    background: var(--vk-color-surface);
    font-family: var(--vk-font-family);
    font-size: 0.6875rem;
    font-weight: var(--vk-font-weight-semibold);
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .primary-body h2 {
    margin: 0 0 0.375rem;
    font-family: var(--vk-font-display);
    font-size: 1.375rem;
    font-weight: var(--vk-font-weight-semibold);
    line-height: 1.25;
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  .primary-body p {
    margin: 0;
    font-size: 0.9375rem;
    line-height: var(--vk-line-height);
    color: var(--vk-color-text-muted);
  }

  .substeps {
    list-style: none;
    margin: 0;
    padding: 0 0 0.5rem;
  }

  .sub-body {
    display: grid;
    grid-template-columns: var(--vk-timeline-node-sub) 1fr;
    gap: 1rem;
    align-items: start;
    padding-left: var(--vk-timeline-nest);
  }

  .card {
    padding: 1.25rem 1.375rem;
    min-width: 0;
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-lg);
    box-shadow: var(--vk-shadow-xs);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 0.875rem;
    margin-bottom: 0.625rem;
    color: var(--vk-color-primary);
  }

  .card-header h3 {
    margin: 0;
    font-family: var(--vk-font-family);
    font-size: 1.0625rem;
    font-weight: var(--vk-font-weight-semibold);
    color: var(--vk-color-text);
  }

  .card-header vk-icon {
    --vk-icon-size: 2rem;
    flex-shrink: 0;
  }

  :host([size="sm"]) .card-header vk-icon {
    --vk-icon-size: 1.5rem;
  }

  .card p {
    margin: 0;
    font-size: 0.9375rem;
    line-height: var(--vk-line-height);
    color: var(--vk-color-text-secondary);
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  slot:not([name]) {
    display: none;
  }

  /* ── Horizontal orientation ── */

  :host([orientation="horizontal"]) .timeline::before {
    top: calc(var(--vk-timeline-node-primary) / 2);
    left: calc(var(--vk-timeline-node-primary) / 2 + 0.125rem);
    right: 0.5rem;
    bottom: auto;
    width: auto;
    height: 0;
    border-left: none;
    border-top: 2px solid var(--vk-timeline-line);
    transform: none;
  }

  :host([orientation="horizontal"]) .flat-list {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 1.25rem;
    overflow-x: auto;
    padding-bottom: 0.25rem;
  }

  :host([orientation="horizontal"]) .row--flat {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
    flex: 1 1 11rem;
    min-width: 11rem;
    max-width: 16rem;
    padding-bottom: 0;
    grid-template-columns: unset;
  }

  :host([orientation="horizontal"]) .row--flat .gutter {
    min-height: auto;
    justify-content: center;
  }

  :host([orientation="horizontal"]) .row--flat .card {
    flex: 1;
  }

  :host([orientation="horizontal"]) .timeline--staged {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    gap: 0;
    overflow-x: auto;
    padding-bottom: 0.25rem;
    --vk-timeline-h-header-min: 4.5rem;
    --vk-timeline-h-spine-y: calc(var(--vk-timeline-h-header-min) + 1rem + var(--vk-timeline-node-primary) / 2);
  }

  :host([orientation="horizontal"]) .timeline--staged::before {
    display: none;
  }

  :host([orientation="horizontal"]) .h-spine {
    position: absolute;
    top: var(--vk-timeline-h-spine-y);
    left: calc(var(--vk-timeline-node-primary) / 2);
    right: calc(var(--vk-timeline-node-primary) / 2);
    height: 0;
    border-top: 2px solid var(--vk-timeline-line);
    pointer-events: none;
    z-index: 0;
  }

  :host([orientation="horizontal"]) .stage--h {
    flex: 1 1 14rem;
    min-width: 14rem;
    max-width: 18rem;
    margin-bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    z-index: 1;
    padding: 0 0.75rem;
  }

  :host([orientation="horizontal"]) .stage-header {
    width: 100%;
    min-height: var(--vk-timeline-h-header-min);
    margin-bottom: 1rem;
    text-align: center;
  }

  :host([orientation="horizontal"]) .stage-header h2 {
    margin: 0 0 0.375rem;
    font-family: var(--vk-font-display);
    font-size: 1.125rem;
    font-weight: var(--vk-font-weight-semibold);
    line-height: 1.25;
    letter-spacing: var(--vk-tracking-snug);
    color: var(--vk-color-text);
  }

  :host([orientation="horizontal"]) .stage-header p {
    margin: 0;
    font-size: 0.875rem;
    line-height: var(--vk-line-height);
    color: var(--vk-color-text-muted);
  }

  :host([orientation="horizontal"]) .stage-axis {
    position: relative;
    display: flex;
    justify-content: center;
    width: 100%;
    margin-bottom: 0;
  }

  :host([orientation="horizontal"]) .stage-axis::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    width: 0;
    height: 1rem;
    border-left: 2px solid var(--vk-timeline-line);
    transform: translateX(-50%);
    pointer-events: none;
  }

  :host([orientation="horizontal"]) .stage-axis--terminal::after {
    display: none;
  }

  :host([orientation="horizontal"]) .substeps--h {
    list-style: none;
    margin: 0;
    padding: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  :host([orientation="horizontal"]) .substep--h {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding-bottom: 0.75rem;
  }

  :host([orientation="horizontal"]) .substep--h:last-child {
    padding-bottom: 0;
  }

  :host([orientation="horizontal"]) .drop-line {
    display: block;
    width: 0;
    height: 1rem;
    border-left: 2px solid var(--vk-timeline-line);
    flex-shrink: 0;
  }

  :host([orientation="horizontal"]) .substep-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
  }

  :host([orientation="horizontal"]) .substep-stack .card {
    width: 100%;
  }

  :host([orientation="horizontal"]) .substep-stack .card-header {
    justify-content: center;
    text-align: center;
  }

  :host([orientation="horizontal"]) .card-header {
    flex-wrap: wrap;
  }

  :host([orientation="horizontal"][size="sm"]) .row--flat {
    flex-basis: 9rem;
    min-width: 9rem;
  }

  :host([orientation="horizontal"][size="sm"]) .stage--h {
    min-width: 12rem;
  }

  :host([orientation="horizontal"][size="sm"]) {
    --vk-timeline-h-header-min: 3.75rem;
  }
`;

/**
 * @vk-component
 * Staged or flat vertical/horizontal timeline with numbered nodes, connectors, and icon cards.
 * @category data-display
 * @attr stages string - JSON array of { step, title, desc?, items?: [{ step, icon?, title, desc? }] }
 * @attr items string - JSON array of flat { step, icon?, title, desc? } (single-level, no phases)
 * @attr orientation string values=vertical|horizontal
 * @attr node-align string values=auto|center|start - Vertical flat node alignment to card (auto centers short cards, starts long ones)
 * @attr size string values=md|sm
 * @slot default - Stage elements (`step`, `title`, `desc`) with nested sub-steps, or flat item elements
 * @example <vk-timeline items='[{"step":"1","icon":"edit","title":"Brief","desc":"Share context"},{"step":"2","icon":"rocket","title":"Launch","desc":"Ship to production"}]'></vk-timeline>
 */
export class VkTimeline extends VkBase {
  static tag = 'vk-timeline';
  static observedAttributes = ['stages', 'items', 'orientation', 'node-align', 'size'];

  static LONG_DESC_CHARS = 100;

  get orientation() { return this.getAttribute('orientation') || 'vertical'; }
  set orientation(v) { this.setAttribute('orientation', v); }

  get nodeAlign() { return this.getAttribute('node-align') || 'auto'; }
  set nodeAlign(v) { this.setAttribute('node-align', v); }

  get size() { return this.getAttribute('size') || 'md'; }
  set size(v) { this.setAttribute('size', v); }

  get flat() { return this.hasAttribute('flat') || this.hasAttribute('items'); }
  set flat(v) { this.toggleAttribute('flat', v); }

  _parseJsonAttr(name) {
    const raw = this.getAttribute(name);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  _parseStagesAttr() {
    return this._parseJsonAttr('stages');
  }

  _parseItemsAttr() {
    return this._parseJsonAttr('items');
  }

  _normalizeItem(raw = {}, el = null) {
    return {
      step: raw.step ?? el?.getAttribute('step') ?? '',
      icon: raw.icon ?? el?.getAttribute('icon') ?? '',
      title: raw.title ?? el?.getAttribute('title') ?? '',
      desc: raw.desc ?? el?.getAttribute('desc') ?? '',
      align: raw.align ?? el?.getAttribute('align') ?? '',
      el,
    };
  }

  _normalizeStage(raw = {}, el = null) {
    const childEls = el ? Array.from(el.children) : [];
    const itemsFromRaw = Array.isArray(raw.items)
      ? raw.items.map((item) => this._normalizeItem(item))
      : null;
    const items = itemsFromRaw
      ?? childEls.map((child) => this._normalizeItem({}, child));

    return {
      step: raw.step ?? el?.getAttribute('step') ?? '',
      title: raw.title ?? el?.getAttribute('title') ?? '',
      desc: raw.desc ?? el?.getAttribute('desc') ?? '',
      items,
      el,
    };
  }

  _stagesFromChildren() {
    return Array.from(this.children).map((child) => this._normalizeStage({}, child));
  }

  _itemsFromChildren() {
    return Array.from(this.children).map((child) => this._normalizeItem({}, child));
  }

  _isFlatMode() {
    if (this._parseItemsAttr()) return true;
    if (this._parseStagesAttr()) return false;
    const children = Array.from(this.children);
    return children.length > 0 && children.every((child) => child.children.length === 0);
  }

  _getItems() {
    const fromAttr = this._parseItemsAttr();
    if (fromAttr) {
      return fromAttr.map((item) => this._normalizeItem(item));
    }
    if (this._isFlatMode()) {
      return this._itemsFromChildren();
    }
    return null;
  }

  _getStages() {
    if (this._isFlatMode()) return [];
    const fromAttr = this._parseStagesAttr();
    if (fromAttr) {
      return fromAttr.map((stage) => this._normalizeStage(stage));
    }
    return this._stagesFromChildren();
  }

  _stageId(stage, index) {
    const base = stage.step || String(index + 1);
    return `vk-tl-${this._uid}-stage-${base.replace(/\W+/g, '-')}`;
  }

  _renderIcon(icon) {
    if (!icon) return '';
    return `<vk-icon name="${escapeHtml(icon)}" aria-hidden="true"></vk-icon>`;
  }

  _renderSubstepHorizontal(item) {
    const { step, icon, title, desc } = item;

    return `
      <li class="substep--h" part="item">
        <span class="drop-line" aria-hidden="true"></span>
        <div class="substep-stack">
          <div class="node node--sub" aria-hidden="true">
            ${step ? `<span>${escapeHtml(step)}</span>` : ''}
          </div>
          ${this._renderCard(icon, title, desc)}
        </div>
      </li>
    `;
  }

  _renderSubstep(item) {
    const { step, icon, title, desc } = item;

    return `
      <li class="row row--sub" part="item">
        <div class="gutter" aria-hidden="true">
          <span class="branch"></span>
        </div>
        <div class="sub-body">
          <div class="node node--sub" aria-hidden="true">
            ${step ? `<span>${escapeHtml(step)}</span>` : ''}
          </div>
          ${this._renderCard(icon, title, desc)}
        </div>
      </li>
    `;
  }

  _renderCard(icon, title, desc, headingId = '') {
    const heading = title
      ? `<h3${headingId ? ` id="${headingId}"` : ''}>${escapeHtml(title)}</h3>`
      : '';
    return `
      <article class="card" part="card">
        ${title || icon ? `
          <div class="card-header">
            ${this._renderIcon(icon)}
            ${heading}
          </div>
        ` : ''}
        ${desc ? `<p>${escapeHtml(desc)}</p>` : ''}
      </article>
    `;
  }

  _itemId(item, index) {
    const base = item.step || String(index + 1);
    return `vk-tl-${this._uid}-item-${base.replace(/\W+/g, '-')}`;
  }

  _resolveNodeAlign(item) {
    const itemAlign = item.align?.trim();
    if (itemAlign === 'start' || itemAlign === 'center') return itemAlign;

    const hostAlign = this.nodeAlign.trim();
    if (hostAlign === 'start' || hostAlign === 'center') return hostAlign;

    const desc = item.desc || '';
    return desc.length > VkTimeline.LONG_DESC_CHARS ? 'start' : 'center';
  }

  _renderFlatItem(item, index) {
    const { step, icon, title, desc } = item;
    const itemId = this._itemId(item, index);
    const nodeAlign = this.orientation === 'horizontal' ? '' : this._resolveNodeAlign(item);
    const alignClass = nodeAlign ? ` row--node-${nodeAlign}` : '';

    return `
      <li class="row row--flat${alignClass}" part="item" aria-labelledby="${itemId}">
        <div class="gutter">
          <div class="node node--primary" aria-hidden="true">
            ${step ? `<span>${escapeHtml(step)}</span>` : ''}
          </div>
        </div>
        ${this._renderCard(icon, title, desc, itemId)}
      </li>
    `;
  }

  _renderStageHorizontal(stage, index) {
    const stageId = this._stageId(stage, index);
    const { step, title, desc, items } = stage;
    const hasSubsteps = items.length > 0;

    const substeps = hasSubsteps
      ? `<ol class="substeps substeps--h" part="substeps">${items.map((item) => this._renderSubstepHorizontal(item)).join('')}</ol>`
      : '';

    return `
      <section class="stage stage--h" part="stage" aria-labelledby="${stageId}">
        <div class="stage-header">
          ${title ? `<h2 id="${stageId}">${escapeHtml(title)}</h2>` : ''}
          ${desc ? `<p>${escapeHtml(desc)}</p>` : ''}
        </div>
        <div class="stage-axis${hasSubsteps ? '' : ' stage-axis--terminal'}">
          <div class="node node--primary" aria-hidden="true">
            ${step ? `<span>${escapeHtml(step)}</span>` : ''}
          </div>
        </div>
        ${substeps}
      </section>
    `;
  }

  _renderStage(stage, index) {
    if (this.orientation === 'horizontal') {
      return this._renderStageHorizontal(stage, index);
    }

    const stageId = this._stageId(stage, index);
    const { step, title, desc, items } = stage;

    const substeps = items.length
      ? `<ol class="substeps" part="substeps">${items.map((item) => this._renderSubstep(item)).join('')}</ol>`
      : '';

    return `
      <section class="stage" part="stage" aria-labelledby="${stageId}">
        <div class="row row--primary">
          <div class="gutter">
            <div class="node node--primary" aria-hidden="true">
              ${step ? `<span>${escapeHtml(step)}</span>` : ''}
            </div>
          </div>
          <div class="primary-body">
            ${title ? `<h2 id="${stageId}">${escapeHtml(title)}</h2>` : ''}
            ${desc ? `<p>${escapeHtml(desc)}</p>` : ''}
          </div>
        </div>
        ${substeps}
      </section>
    `;
  }

  constructor() {
    super();
    this._uid = Math.random().toString(36).slice(2, 9);
  }

  render() {
    const flat = this._isFlatMode();
    this.toggleAttribute('flat', flat);

    let html = `<style>${styles}</style><div class="timeline ${flat ? 'timeline--flat' : 'timeline--staged'}" part="list">`;

    if (flat) {
      const items = this._getItems() ?? [];
      html += `<ol class="flat-list" part="items">${items.map((item, i) => this._renderFlatItem(item, i)).join('')}</ol>`;
    } else {
      const stages = this._getStages();
      const horizontal = this.orientation === 'horizontal';
      if (horizontal) {
        html += '<div class="h-spine" aria-hidden="true"></div>';
      }
      html += stages.map((stage, i) => this._renderStage(stage, i)).join('');
    }

    html += '</div><slot></slot>';
    this._shadow.innerHTML = html;
  }
}

VkTimeline.define();
