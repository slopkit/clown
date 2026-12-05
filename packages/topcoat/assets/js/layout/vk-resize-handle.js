import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: block;
    position: relative;
    flex-shrink: 0;
    touch-action: none;
    user-select: none;
    background: var(--vk-color-surface-sunken);
  }

  :host([direction="horizontal"]) {
    width: 6px;
    min-width: 6px;
    height: 100%;
    cursor: col-resize;
  }

  :host([direction="vertical"]) {
    height: 6px;
    min-height: 6px;
    width: 100%;
    cursor: row-resize;
  }

  .hit {
    position: absolute;
    inset: -4px;
  }

  :host([direction="horizontal"]) .hit {
    inset: 0 -4px;
  }

  :host([direction="vertical"]) .hit {
    inset: -4px 0;
  }

  .line {
    position: absolute;
    inset: 0;
    background: var(--vk-color-border);
    opacity: 0.6;
    transition: opacity var(--vk-transition-fast), background var(--vk-transition-fast);
    pointer-events: none;
  }

  :host(:hover) .line,
  :host([active]) .line,
  :host(:focus-visible) .line {
    opacity: 1;
    background: var(--vk-color-primary);
  }

  :host(:focus-visible) {
    outline: none;
  }

  :host(:focus-visible) .line {
    box-shadow: var(--vk-shadow-focus);
  }
`;

/**
 * @vk-component
 * Drag handle for resizing panels (used by vk-dock, vk-split, custom layouts).
 * @category layout
 * @attr direction string values=horizontal|vertical default=horizontal
 * @event vk-resize - { delta: number } during drag
 * @event vk-resize-end - { delta: number } when drag ends
 * @example <vk-resize-handle direction="horizontal" aria-label="Resize"></vk-resize-handle>
 */
export class VkResizeHandle extends VkBase {
  static tag = 'vk-resize-handle';
  static observedAttributes = ['direction'];

  /** @type {boolean} */
  _dragging = false;

  /** @type {number} */
  _startCoord = 0;

  /** @type {((ev: PointerEvent) => void)|null} */
  _onMove = null;

  /** @type {((ev: PointerEvent) => void)|null} */
  _onUp = null;

  get direction() {
    return this.getAttribute('direction') === 'vertical' ? 'vertical' : 'horizontal';
  }

  set direction(v) {
    this.setAttribute('direction', v === 'vertical' ? 'vertical' : 'horizontal');
  }

  connectedCallback() {
    super.connectedCallback();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopDrag();
  }

  /** @param {KeyboardEvent} e */
  _onKeydown = (e) => {
    const horiz = this.direction === 'horizontal';
    const step = e.shiftKey ? 32 : 8;
    let delta = 0;
    if (horiz && e.key === 'ArrowLeft') delta = step;
    else if (horiz && e.key === 'ArrowRight') delta = -step;
    else if (!horiz && e.key === 'ArrowUp') delta = step;
    else if (!horiz && e.key === 'ArrowDown') delta = -step;
    else return;
    e.preventDefault();
    this.emit('vk-resize', { delta });
    this.emit('vk-resize-end', { delta });
  };

  /** @param {PointerEvent} e */
  _onPointerDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const hit = e.currentTarget;
    if (!(hit instanceof Element)) return;

    hit.setPointerCapture(e.pointerId);
    this._dragging = true;
    this.toggleAttribute('active', true);
    this._startCoord = this.direction === 'horizontal' ? e.clientX : e.clientY;
    let last = this._startCoord;

    this._onMove = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const curr = this.direction === 'horizontal' ? ev.clientX : ev.clientY;
      const delta = curr - last;
      last = curr;
      if (delta !== 0) this.emit('vk-resize', { delta });
    };

    this._onUp = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      try { hit.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
      const curr = this.direction === 'horizontal' ? ev.clientX : ev.clientY;
      this.emit('vk-resize-end', { delta: curr - this._startCoord });
      this._stopDrag();
    };

    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  };

  _stopDrag() {
    if (this._onMove) {
      window.removeEventListener('pointermove', this._onMove);
      this._onMove = null;
    }
    if (this._onUp) {
      window.removeEventListener('pointerup', this._onUp);
      window.removeEventListener('pointercancel', this._onUp);
      this._onUp = null;
    }
    this._dragging = false;
    this.toggleAttribute('active', false);
  }

  render() {
    if (this._dragging) return;
    const orient = this.direction === 'horizontal' ? 'vertical' : 'horizontal';
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="hit" part="hit" role="separator" aria-orientation="${orient}" tabindex="0"></div>
      <div class="line" part="line"></div>
    `;
    const hit = this.$('.hit');
    hit?.addEventListener('pointerdown', this._onPointerDown);
    hit?.addEventListener('keydown', this._onKeydown);
  }
}

VkResizeHandle.define();
