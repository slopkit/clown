import { VkBase } from '@slopkit/core/vk-base.js';

const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

const SCROLL_EDGE = 8;

const styles = `
  :host {
    display: block;
    width: 100%;
    --vk-scroll-fade: var(--vk-color-surface);
    --vk-scroll-fade-start: var(--vk-scroll-fade);
    --vk-scroll-fade-end: var(--vk-scroll-fade);
    --vk-scroll-control-size: 1.5rem;
    --vk-scroll-fade-width: 2.75rem;
    --vk-scroll-fade-width-start: var(--vk-scroll-fade-width);
    --vk-scroll-fade-width-end: var(--vk-scroll-fade-width);
    --vk-scroll-control-size-start: var(--vk-scroll-control-size);
    --vk-scroll-control-size-end: var(--vk-scroll-control-size);
    --vk-scroll-gutter-start: var(--vk-scroll-fade-width-start);
    --vk-scroll-gutter-end: var(--vk-scroll-fade-width-end);
    --vk-scroll-control-bg-start: linear-gradient(
      to right,
      color-mix(in srgb, var(--vk-scroll-fade-start) 98%, transparent) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 72%, transparent) 42%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 28%, transparent) 72%,
      transparent 100%
    );
    --vk-scroll-control-bg-end: linear-gradient(
      to left,
      color-mix(in srgb, var(--vk-scroll-fade-end) 98%, transparent) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 72%, transparent) 42%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 28%, transparent) 72%,
      transparent 100%
    );
    --vk-scroll-control-bg-hover-start: linear-gradient(
      to right,
      var(--vk-scroll-fade-start) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 84%, transparent) 48%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 36%, transparent) 78%,
      transparent 100%
    );
    --vk-scroll-control-bg-hover-end: linear-gradient(
      to left,
      var(--vk-scroll-fade-end) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 84%, transparent) 48%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 36%, transparent) 78%,
      transparent 100%
    );
    --vk-scroll-control-color-start: var(--vk-color-text-muted);
    --vk-scroll-control-color-end: var(--vk-color-text-muted);
  }

  .strip {
    display: flex;
    align-items: stretch;
    width: 100%;
    min-width: 0;
  }

  .edge-start,
  .edge-end {
    flex: 0 0 auto;
    display: none;
    align-items: center;
  }

  .strip.has-start .edge-start,
  .strip.has-end .edge-end {
    display: flex;
  }

  .edge-start {
    padding-right: var(--vk-spacing-xs);
  }

  .edge-end {
    padding-left: var(--vk-spacing-xs);
  }

  .wrap {
    position: relative;
    overflow: hidden;
    flex: 1 1 auto;
    min-width: 0;
  }

  .wrap::before,
  .wrap::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    pointer-events: none;
    z-index: 2;
    opacity: 0;
    transition: opacity var(--vk-duration-base) var(--vk-ease);
  }

  .wrap::before {
    left: 0;
    width: var(--vk-scroll-fade-width-start);
  }

  .wrap::after {
    right: 0;
    width: var(--vk-scroll-fade-width-end);
  }

  .wrap.can-scroll-left::before {
    opacity: 1;
    background: linear-gradient(
      to right,
      color-mix(in srgb, var(--vk-scroll-fade-start) 100%, transparent) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 78%, transparent) 32%,
      color-mix(in srgb, var(--vk-scroll-fade-start) 38%, transparent) 68%,
      transparent 100%
    );
  }

  .wrap.can-scroll-right::after {
    opacity: 1;
    background: linear-gradient(
      to left,
      color-mix(in srgb, var(--vk-scroll-fade-end) 100%, transparent) 0%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 78%, transparent) 32%,
      color-mix(in srgb, var(--vk-scroll-fade-end) 38%, transparent) 68%,
      transparent 100%
    );
  }

  .scroll-start,
  .scroll-end {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 3;
    display: flex;
    align-items: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--vk-duration-base) var(--vk-ease);
  }

  .scroll-start {
    left: 0;
    width: var(--vk-scroll-fade-width-start);
    min-width: var(--vk-scroll-fade-width-start);
    justify-content: flex-start;
    color: var(--vk-scroll-control-color-start);
    background: var(--vk-scroll-control-bg-start);
    transition:
      opacity var(--vk-duration-base) var(--vk-ease),
      background var(--vk-transition-fast);
  }

  .scroll-end {
    right: 0;
    width: var(--vk-scroll-fade-width-end);
    min-width: var(--vk-scroll-fade-width-end);
    justify-content: flex-end;
    color: var(--vk-scroll-control-color-end);
    background: var(--vk-scroll-control-bg-end);
    transition:
      opacity var(--vk-duration-base) var(--vk-ease),
      background var(--vk-transition-fast);
  }

  .wrap.can-scroll-left .scroll-start {
    opacity: 1;
    pointer-events: auto;
  }

  .wrap.can-scroll-right .scroll-end {
    opacity: 1;
    pointer-events: auto;
  }

  .scroll-start:hover {
    background: var(--vk-scroll-control-bg-hover-start);
  }

  .scroll-end:hover {
    background: var(--vk-scroll-control-bg-hover-end);
  }

  .scroll-prev,
  .scroll-next {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--vk-scroll-control-size);
    height: 100%;
    padding: 0;
    border: none;
    cursor: pointer;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  .scroll-prev:focus-visible,
  .scroll-next:focus-visible {
    outline: none;
    box-shadow: var(--vk-shadow-focus);
  }

  .scroll-prev svg {
    width: 0.8rem;
    height: 0.8rem;
    transform: rotate(180deg);
  }

  .scroll-next svg {
    width: 0.8rem;
    height: 0.8rem;
  }

  slot[name='scroll-start']::slotted(*),
  slot[name='scroll-end']::slotted(*) {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 100%;
    color: inherit;
    cursor: pointer;
  }

  .viewport {
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    box-sizing: border-box;
  }

  :host(:not([gutter])) .wrap.has-overflow .viewport,
  :host([gutter='reserve']) .wrap.has-overflow .viewport {
    padding-left: var(--vk-scroll-gutter-start);
    padding-right: var(--vk-scroll-gutter-end);
  }

  :host([gutter='active']) .wrap.can-scroll-left .viewport {
    padding-left: var(--vk-scroll-gutter-start);
  }

  :host([gutter='active']) .wrap.can-scroll-right .viewport {
    padding-right: var(--vk-scroll-gutter-end);
  }

  .viewport::-webkit-scrollbar { display: none; }

  ::slotted(*) {
    min-width: min-content;
  }
`;

/**
 * @vk-component
 * Horizontal scroll region with edge fades, arrow controls, and optional fixed side content.
 * @category layout
 * @slot default - Scrollable row content
 * @slot start - Fixed content on the left, outside the scroll area
 * @slot end - Fixed content on the right, outside the scroll area
 * @slot scroll-start - Custom left scroll control (defaults to chevron button)
 * @slot scroll-end - Custom right scroll control (defaults to chevron button)
 * @attr gutter string values=reserve|active|none default=reserve - Viewport inset for scroll controls: reserve keeps both gutters while overflow exists; active insets only where an arrow is shown; none overlays content (use for tabs)
 * @example <vk-scroll-strip style="--vk-scroll-fade-start: var(--vk-color-surface-alt); --vk-scroll-fade-end: var(--vk-color-surface-alt)"><vk-stack direction="row" gap="xs" nowrap>...</vk-stack></vk-scroll-strip>
 */
export class VkScrollStrip extends VkBase {
  static tag = 'vk-scroll-strip';

  constructor() {
    super();
    this._onSlotChange = () => this._syncScroll();
  }

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('click', this);
    this._bindScroll();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shadow.removeEventListener('click', this);
    this._teardownScroll();
  }

  handleEvent(e) {
    if (e.type !== 'click') return;
    if (e.target.closest('.scroll-start')) {
      e.preventDefault();
      this.scrollBy(-1);
      return;
    }
    if (e.target.closest('.scroll-end')) {
      e.preventDefault();
      this.scrollBy(1);
    }
  }

  scrollBy(direction) {
    const viewport = this._viewport();
    if (!viewport || !direction) return;

    const { max } = this._scrollMetrics();
    const cs = getComputedStyle(viewport);
    const innerWidth = viewport.clientWidth
      - parseFloat(cs.paddingLeft)
      - parseFloat(cs.paddingRight);
    const step = Math.max(innerWidth * 0.65, 96);
    const target = Math.min(Math.max(0, viewport.scrollLeft + direction * step), max);
    if (Math.abs(target - viewport.scrollLeft) < 1) return;

    if (this._scrollAnim) cancelAnimationFrame(this._scrollAnim);

    const start = viewport.scrollLeft;
    const distance = target - start;
    const duration = 360;
    const startTime = performance.now();
    const easeOut = (t) => 1 - (1 - t) ** 3;

    const tick = (now) => {
      const t = Math.min((now - startTime) / duration, 1);
      viewport.scrollLeft = start + distance * easeOut(t);
      if (t < 1) {
        this._scrollAnim = requestAnimationFrame(tick);
      } else {
        this._scrollAnim = null;
      }
    };

    this._scrollAnim = requestAnimationFrame(tick);
  }

  _viewport() {
    return this._shadow.querySelector('.viewport');
  }

  _wrap() {
    return this._shadow.querySelector('.wrap');
  }

  _strip() {
    return this._shadow.querySelector('.strip');
  }

  _slot(name) {
    return name
      ? this._shadow.querySelector(`slot[name="${name}"]`)
      : this._shadow.querySelector('slot:not([name])');
  }

  _hasSlotContent(name) {
    return !!this._slot(name)?.assignedElements().length;
  }

  _contentEl() {
    return this._slot(null)?.assignedElements()[0] ?? null;
  }

  _scrollMetrics() {
    const viewport = this._viewport();
    if (!viewport) return { max: 0, sl: 0 };

    const content = this._contentEl();
    const scrollWidth = Math.max(content?.scrollWidth ?? 0, viewport.scrollWidth);
    const max = Math.max(0, scrollWidth - viewport.clientWidth);
    return { max, sl: viewport.scrollLeft };
  }

  _measureGutters() {
    const start = this._shadow.querySelector('.scroll-start');
    const end = this._shadow.querySelector('.scroll-end');
    if (start) {
      this.style.setProperty('--vk-scroll-gutter-start', `${start.offsetWidth}px`);
    }
    if (end) {
      this.style.setProperty('--vk-scroll-gutter-end', `${end.offsetWidth}px`);
    }
  }

  _syncEdges() {
    const strip = this._strip();
    if (!strip) return;
    strip.classList.toggle('has-start', this._hasSlotContent('start'));
    strip.classList.toggle('has-end', this._hasSlotContent('end'));
  }

  _observeScrollTargets() {
    const viewport = this._viewport();
    if (!viewport || !this._scrollRo || !this._scrollSync) return;

    this._scrollRo.disconnect();
    this._scrollRo.observe(viewport);

    const content = this._contentEl();
    if (content) this._scrollRo.observe(content);

    const start = this._shadow.querySelector('.scroll-start');
    const end = this._shadow.querySelector('.scroll-end');
    if (start) this._scrollRo.observe(start);
    if (end) this._scrollRo.observe(end);
  }

  _bindScroll() {
    const viewport = this._viewport();
    if (!viewport) return;

    this._teardownScroll();

    this._scrollSync = () => {
      const wrap = this._wrap();
      if (!wrap) return;
      this._syncEdges();
      this._measureGutters();
      const { max, sl } = this._scrollMetrics();
      wrap.classList.toggle('has-overflow', max > SCROLL_EDGE);
      wrap.classList.toggle('can-scroll-left', sl > SCROLL_EDGE);
      wrap.classList.toggle('can-scroll-right', max - sl > SCROLL_EDGE);
    };

    viewport.addEventListener('scroll', this._scrollSync, { passive: true });
    this._scrollRo = new ResizeObserver(this._scrollSync);

    for (const name of [null, 'start', 'end', 'scroll-start', 'scroll-end']) {
      this._slot(name)?.addEventListener('slotchange', this._onSlotChange);
    }

    this._observeScrollTargets();
    requestAnimationFrame(this._scrollSync);
  }

  _syncScroll() {
    requestAnimationFrame(() => {
      this._scrollSync?.();
      this._observeScrollTargets();
    });
  }

  _teardownScroll() {
    const viewport = this._viewport();
    if (viewport && this._scrollSync) {
      viewport.removeEventListener('scroll', this._scrollSync);
    }

    for (const name of [null, 'start', 'end', 'scroll-start', 'scroll-end']) {
      this._slot(name)?.removeEventListener('slotchange', this._onSlotChange);
    }

    this._scrollRo?.disconnect();
    this._scrollRo = null;
    if (this._scrollAnim) cancelAnimationFrame(this._scrollAnim);
    this._scrollAnim = null;
    this._scrollSync = null;
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="strip" part="strip">
        <div class="edge-start" part="edge-start"><slot name="start"></slot></div>
        <div class="wrap" part="scroll-wrap">
          <div class="scroll-start" part="scroll-start">
            <slot name="scroll-start">
              <button type="button" class="scroll-prev" part="scroll-prev" aria-label="Scroll backward">${CHEVRON}</button>
            </slot>
          </div>
          <div class="viewport" part="viewport"><slot></slot></div>
          <div class="scroll-end" part="scroll-end">
            <slot name="scroll-end">
              <button type="button" class="scroll-next" part="scroll-next" aria-label="Scroll forward">${CHEVRON}</button>
            </slot>
          </div>
        </div>
        <div class="edge-end" part="edge-end"><slot name="end"></slot></div>
      </div>
    `;
    if (this.isConnected) this._bindScroll();
  }
}

VkScrollStrip.define();
