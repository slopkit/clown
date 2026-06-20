import { VkBase } from '../core/vk-base.js';

const styles = `
  :host {
    display: flex; height: var(--vk-split-height, 20rem); min-height: 8rem;
    border: 1px solid var(--vk-color-border); border-radius: var(--vk-radius-md); overflow: hidden;
    font-family: var(--vk-font-family);
  }
  :host([direction="vertical"]) { flex-direction: column; }
  .pane { flex: 1 1 50%; min-width: 0; min-height: 0; overflow: auto; padding: var(--vk-spacing-md); }
  .pane:first-child { border-right: 1px solid var(--vk-color-border); }
  :host([direction="vertical"]) .pane:first-child { border-right: none; border-bottom: 1px solid var(--vk-color-border); }
  .handle {
    flex: 0 0 6px; background: var(--vk-color-surface-sunken); cursor: col-resize;
    border-left: 1px solid var(--vk-color-border); border-right: 1px solid var(--vk-color-border);
    touch-action: none;
  }
  :host([direction="vertical"]) .handle { cursor: row-resize; border: none; border-top: 1px solid var(--vk-color-border); border-bottom: 1px solid var(--vk-color-border); }
  :host(:not([resizable])) .handle { display: none; }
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

  connectedCallback() {
    super.connectedCallback();
    this._shadow.addEventListener('pointerdown', this);
  }

  disconnectedCallback() {
    this._shadow.removeEventListener('pointerdown', this);
    this._endDrag?.();
  }

  handleEvent(e) {
    if (!e.target.closest('.handle') || !this.hasAttribute('resizable')) return;
    e.preventDefault();
    const start = e.clientX;
    const startY = e.clientY;
    const host = this;
    const vertical = this.getAttribute('direction') === 'vertical';
    const left = this.$('.pane.start');
    const onMove = (ev) => {
      const rect = host.getBoundingClientRect();
      if (vertical) {
        const pct = ((ev.clientY - rect.top) / rect.height) * 100;
        left.style.flex = `0 0 ${Math.min(80, Math.max(20, pct))}%`;
      } else {
        const pct = ((ev.clientX - rect.left) / rect.width) * 100;
        left.style.flex = `0 0 ${Math.min(80, Math.max(20, pct))}%`;
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    this._endDrag = onUp;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="pane start" part="start"><slot name="start"></slot></div>
      <div class="handle" part="handle" role="separator" aria-orientation="${this.getAttribute('direction') === 'vertical' ? 'horizontal' : 'vertical'}"></div>
      <div class="pane end" part="end"><slot name="end"></slot></div>
    `;
  }
}

VkSplit.define();
