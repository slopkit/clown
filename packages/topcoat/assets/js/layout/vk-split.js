import { VkBase } from '@slopkit/core/vk-base.js';
import '@slopkit/layout/vk-divider.js';
import '@slopkit/media/vk-icon.js';

const HANDLE = '20px';

const styles = `
  :host {
    display: grid;
    height: var(--vk-split-height, 20rem);
    min-height: 8rem;
    grid-template-columns: var(--vk-split-start, 1fr) ${HANDLE} 1fr;
    grid-template-rows: 1fr;
    border: 1px solid var(--vk-color-border);
    border-radius: var(--vk-radius-md);
    overflow: hidden;
    font-family: var(--vk-font-family);
  }

  :host([direction="vertical"]) {
    grid-template-columns: 1fr;
    grid-template-rows: var(--vk-split-start, 1fr) ${HANDLE} 1fr;
  }

  .pane {
    min-width: 0;
    min-height: 0;
    overflow: auto;
    padding: var(--vk-spacing-md);
  }

  .pane.start {
    grid-column: 1;
    grid-row: 1;
  }

  .pane.end {
    grid-column: 3;
    grid-row: 1;
  }

  :host([direction="vertical"]) .pane.start {
    grid-column: 1;
    grid-row: 1;
  }

  :host([direction="vertical"]) .pane.end {
    grid-column: 1;
    grid-row: 3;
  }

  .handle {
    position: relative;
    grid-column: 2;
    grid-row: 1;
    cursor: col-resize;
    touch-action: none;
    user-select: none;
    background: var(--vk-color-surface-sunken);
  }

  :host([direction="vertical"]) .handle {
    grid-column: 1;
    grid-row: 2;
    width: 100%;
    cursor: row-resize;
  }

  :host(:not([resizable])) .handle { cursor: default; }

  .handle > * {
    pointer-events: none;
  }

  .handle-line {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: auto;
    display: block;
    pointer-events: none;
  }

  :host([direction="vertical"]) .handle-line {
    top: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: auto;
    bottom: auto;
  }

  .grip {
    position: absolute;
    top: 50%;
    left: 0;
    z-index: 1;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px;
    border-radius: var(--vk-radius-sm);
    background: var(--vk-color-surface);
    border: 1px solid var(--vk-color-border);
    box-shadow: var(--vk-shadow-xs);
    color: var(--vk-color-text-muted);
    line-height: 0;
  }

  :host([direction="vertical"]) .grip {
    top: 0;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  .grip vk-icon {
    display: block;
  }

  :host([resizable]) .handle:hover .grip,
  :host([dragging]) .grip {
    color: var(--vk-color-primary);
    border-color: var(--vk-color-border-strong);
  }
`;

/**
 * @vk-component
 * Resizable two-pane layout for compare views.
 * @category layout
 * @attr direction string values=horizontal|vertical
 * @attr resizable boolean
 * @slot start
 * @slot end
 * @example <vk-split resizable><div slot="start">Before</div><div slot="end">After</div></vk-split>
 */
export class VkSplit extends VkBase {
  static tag = 'vk-split';
  static observedAttributes = ['direction', 'resizable'];

  /** @type {boolean} */
  _mounted = false;

  /** @type {boolean} */
  _dragging = false;

  /** @type {number|null} */
  _startSize = null;

  /** @type {((ev: PointerEvent) => void)|null} */
  _onPointerMove = null;

  /** @type {((ev: PointerEvent) => void)|null} */
  _onPointerUp = null;

  connectedCallback() {
    super.connectedCallback();
    this._scheduleSnap();
  }

  disconnectedCallback() {
    this._stopDrag();
    this._mounted = false;
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || this._dragging) return;
    if (name === 'direction') {
      this._startSize = null;
      this.style.removeProperty('--vk-split-start');
    }
    this.render();
    this._scheduleSnap();
  }

  _isVertical() {
    return this.getAttribute('direction') === 'vertical';
  }

  _scheduleSnap() {
    requestAnimationFrame(() => {
      if (!this.isConnected || this._dragging) return;
      this._snapStartFromLayout();
    });
  }

  _measureMax() {
    const handlePx = parseInt(HANDLE, 10);
    const vertical = this._isVertical();
    const hostSize = vertical ? this.clientHeight : this.clientWidth;
    return Math.max(0, hostSize - handlePx);
  }

  _measureStartSize() {
    const startPane = this.$('.pane.start');
    if (!startPane) return null;
    return this._isVertical() ? startPane.clientHeight : startPane.clientWidth;
  }

  _snapStartFromLayout() {
    const max = this._measureMax();
    if (max <= 0) return;
    const size = this._measureStartSize();
    if (size == null) return;
    this._applyStartSize(size, max);
  }

  _applyStartSize(px, max) {
    const clamped = Math.min(max * 0.8, Math.max(max * 0.2, px));
    this._startSize = clamped;
    this.style.setProperty('--vk-split-start', `${clamped}px`);
  }

  _stopDrag() {
    if (this._onPointerMove) {
      window.removeEventListener('pointermove', this._onPointerMove);
      this._onPointerMove = null;
    }
    if (this._onPointerUp) {
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerUp);
      this._onPointerUp = null;
    }
    this._dragging = false;
    this.toggleAttribute('dragging', false);
  }

  /** @param {PointerEvent} e */
  _onPointerDown = (e) => {
    if (e.button !== 0 || !this.hasAttribute('resizable')) return;
    e.preventDefault();

    const vertical = this._isVertical();
    const handle = e.currentTarget;
    if (!(handle instanceof Element) || !handle.classList.contains('handle')) return;

    const max = this._measureMax();
    const measured = this._measureStartSize();
    if (measured == null) return;

    // Snap fr→px before drag so the first pointermove does not jump the grid track.
    this._applyStartSize(measured, max);
    const initialSize = this._startSize;
    const startCoord = vertical ? e.clientY : e.clientX;

    handle.setPointerCapture(e.pointerId);
    this._dragging = true;
    this.toggleAttribute('dragging', true);

    this._onPointerMove = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const curr = vertical ? ev.clientY : ev.clientX;
      this._applyStartSize(initialSize + (curr - startCoord), max);
    };

    this._onPointerUp = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      try { handle.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
      this._stopDrag();
    };

    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  };

  _gripIconName() {
    // Match separator orientation: vertical line → ⋮, horizontal line → ⋯
    return this._isVertical() ? 'more_h' : 'more_v';
  }

  _syncChrome() {
    if (this._dragging) return;

    const vertical = this._isVertical();
    const divider = this.$('.handle-line');
    divider?.setAttribute('orientation', vertical ? 'horizontal' : 'vertical');

    const icon = this.$('.grip vk-icon');
    if (icon) icon.name = this._gripIconName();

    if (this._startSize != null) {
      this.style.setProperty('--vk-split-start', `${this._startSize}px`);
    }
  }

  render() {
    if (this._dragging) return;

    if (!this._mounted) {
      const vertical = this._isVertical();
      const dividerOrientation = vertical ? 'horizontal' : 'vertical';
      const sepOrientation = vertical ? 'horizontal' : 'vertical';
      const gripIcon = this._gripIconName();

      this._shadow.innerHTML = `
        <style>${styles}</style>
        <div class="pane start" part="start"><slot name="start"></slot></div>
        <div class="handle" part="handle" role="separator" aria-orientation="${sepOrientation}" aria-label="Resize panels">
          <vk-divider class="handle-line" orientation="${dividerOrientation}"></vk-divider>
          <span class="grip" part="grip">
            <vk-icon name="${gripIcon}" size="14" aria-hidden="true"></vk-icon>
          </span>
        </div>
        <div class="pane end" part="end"><slot name="end"></slot></div>
      `;

      this.$('.handle')?.addEventListener('pointerdown', this._onPointerDown);
      this._mounted = true;
    }

    this._syncChrome();
  }
}

VkSplit.define();
