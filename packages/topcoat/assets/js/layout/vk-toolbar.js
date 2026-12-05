import { VkBase } from '@slopkit/core/vk-base.js';

const styles = `
  :host {
    display: flex; align-items: center; gap: var(--vk-spacing-md);
    padding: var(--vk-spacing-sm) var(--vk-spacing-md);
    background: color-mix(in srgb, var(--vk-color-surface) 92%, transparent);
    backdrop-filter: blur(12px); border-bottom: 1px solid var(--vk-color-border);
    font-family: var(--vk-font-family);
  }
  :host([position="bottom"]) { border-bottom: none; border-top: 1px solid var(--vk-color-border); }
  :host([sticky]) { position: sticky; top: 0; z-index: 100; }
  :host([sticky][position="bottom"]) { top: auto; bottom: 0; }
  .start, .center, .end { display: flex; align-items: center; gap: var(--vk-spacing-sm); flex-wrap: wrap; }
  .start { flex: 1; justify-content: flex-start; min-width: 0; }
  .center { justify-content: center; }
  .end { flex: 1; justify-content: flex-end; min-width: 0; }
  .start:empty, .center:empty, .end:empty { display: none; }
`;

/**
 * @vk-component
 * Sticky action bar with start/center/end slots.
 * @category layout
 * @attr sticky boolean
 * @attr position string values=top|bottom
 * @slot start
 * @slot center
 * @slot end
 * @example <vk-toolbar sticky><vk-button slot="start" size="sm">Back</vk-button><vk-button slot="end" size="sm">Save</vk-button></vk-toolbar>
 */
export class VkToolbar extends VkBase {
  static tag = 'vk-toolbar';
  static observedAttributes = ['sticky', 'position'];

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <div class="start" part="start"><slot name="start"></slot></div>
      <div class="center" part="center"><slot name="center"></slot></div>
      <div class="end" part="end"><slot name="end"></slot></div>
    `;
  }
}

VkToolbar.define();
