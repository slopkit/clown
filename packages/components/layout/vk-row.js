import { VkBase } from '../core/vk-base.js';

const styles = `
  :host {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: var(--vk-gap, var(--vk-spacing-md));
    width: 100%;
    box-sizing: border-box;
    /* Query container so child <vk-col ratio-sm> responds to row width. */
    container-type: inline-size;
  }

  :host([wrap]) { flex-wrap: wrap; }

  :host([align="start"])   { align-items: flex-start; }
  :host([align="center"])  { align-items: center; }
  :host([align="end"])     { align-items: flex-end; }
  :host([align="stretch"]) { align-items: stretch; }

  :host([justify="start"])   { justify-content: flex-start; }
  :host([justify="center"])  { justify-content: center; }
  :host([justify="end"])     { justify-content: flex-end; }
  :host([justify="between"]) { justify-content: space-between; }
  :host([justify="around"])  { justify-content: space-around; }

  :host([gap="xs"])   { --vk-gap: var(--vk-spacing-xs); }
  :host([gap="sm"])   { --vk-gap: var(--vk-spacing-sm); }
  :host([gap="md"])   { --vk-gap: var(--vk-spacing-md); }
  :host([gap="lg"])   { --vk-gap: var(--vk-spacing-lg); }
  :host([gap="xl"])   { --vk-gap: var(--vk-spacing-xl); }
  :host([gap="2xl"])  { --vk-gap: var(--vk-spacing-2xl); }
  :host([gap="none"]) { --vk-gap: 0; }
`;

/**
 * @vk-component
 * CSS grid row with configurable gap and alignment.
 * @category layout
 * @attr gap string values=xs|sm|md|lg|xl|2xl default=md
 * @attr align string values=start|center|end|stretch
 * @attr justify string values=start|center|end|between|around
 * @attr wrap boolean - Allow columns to wrap to the next line
 * @slot default - Main content
 * @example <vk-row gap="md"> <vk-col ratio="1">Half</vk-col> <vk-col ratio="1">Half</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">Full width</vk-col> </vk-row>
 */
export class VkRow extends VkBase {
  static tag = 'vk-row';
  static observedAttributes = ['align', 'justify', 'gap', 'wrap'];

  get align() { return this.getAttribute('align') || 'stretch'; }
  set align(v) { this.setAttribute('align', v); }

  get justify() { return this.getAttribute('justify') || 'start'; }
  set justify(v) { this.setAttribute('justify', v); }

  get gap() { return this.getAttribute('gap') || 'md'; }
  set gap(v) { this.setAttribute('gap', v); }

  get wrap() { return this.hasAttribute('wrap'); }
  set wrap(v) { this.toggleAttribute('wrap', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${styles}</style>
      <slot></slot>
    `;
  }
}

VkRow.define();
