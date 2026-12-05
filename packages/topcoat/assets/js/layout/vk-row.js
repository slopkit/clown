import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';

function getStyles() {
  const bpSm = readBreakpoint('--vk-breakpoint-sm', '640px');
  return `
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    /* Establish a query container so both the row's own stack-sm and child
       <vk-col ratio-sm> respond to the row's width. The flex layout lives on an
       inner .row element (a descendant of this container) because an element
       cannot respond to its own @container query. */
    container-type: inline-size;
  }

  .row {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: var(--vk-gap, var(--vk-spacing-md));
    width: 100%;
    box-sizing: border-box;
  }

  :host([wrap]) .row { flex-wrap: wrap; }

  @container (max-width: ${bpSm}) {
    :host([stack-sm]) .row {
      flex-direction: column;
    }
  }

  :host([align="start"])   .row { align-items: flex-start; }
  :host([align="center"])  .row { align-items: center; }
  :host([align="end"])     .row { align-items: flex-end; }
  :host([align="stretch"]) .row { align-items: stretch; }

  :host([justify="start"])   .row { justify-content: flex-start; }
  :host([justify="center"])  .row { justify-content: center; }
  :host([justify="end"])     .row { justify-content: flex-end; }
  :host([justify="between"]) .row { justify-content: space-between; }
  :host([justify="around"])  .row { justify-content: space-around; }

  :host([gap="xs"])   { --vk-gap: var(--vk-spacing-xs); }
  :host([gap="sm"])   { --vk-gap: var(--vk-spacing-sm); }
  :host([gap="md"])   { --vk-gap: var(--vk-spacing-md); }
  :host([gap="lg"])   { --vk-gap: var(--vk-spacing-lg); }
  :host([gap="xl"])   { --vk-gap: var(--vk-spacing-xl); }
  :host([gap="2xl"])  { --vk-gap: var(--vk-spacing-2xl); }
  :host([gap="none"]) { --vk-gap: 0; }
`;
}

/**
 * @vk-component
 * Flex row with configurable gap and alignment.
 * @category layout
 * @attr gap string values=xs|sm|md|lg|xl|2xl default=md
 * @attr align string values=start|center|end|stretch
 * @attr justify string values=start|center|end|between|around
 * @attr wrap boolean - Allow columns to wrap to the next line
 * @attr stack-sm boolean - Stack columns vertically when row is narrower than --vk-breakpoint-sm
 * @slot default - Main content
 * @example <vk-row gap="md"> <vk-col ratio="1">Half</vk-col> <vk-col ratio="1">Half</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">Full width</vk-col> </vk-row>
 */
export class VkRow extends VkBase {
  static tag = 'vk-row';
  static observedAttributes = ['align', 'justify', 'gap', 'wrap', 'stack-sm'];

  get align() { return this.getAttribute('align') || 'stretch'; }
  set align(v) { this.setAttribute('align', v); }

  get justify() { return this.getAttribute('justify') || 'start'; }
  set justify(v) { this.setAttribute('justify', v); }

  get gap() { return this.getAttribute('gap') || 'md'; }
  set gap(v) { this.setAttribute('gap', v); }

  get wrap() { return this.hasAttribute('wrap'); }
  set wrap(v) { this.toggleAttribute('wrap', v); }

  get stackSm() { return this.hasAttribute('stack-sm'); }
  set stackSm(v) { this.toggleAttribute('stack-sm', v); }

  render() {
    this._shadow.innerHTML = `
      <style>${getStyles()}</style>
      <div class="row" part="row"><slot></slot></div>
    `;
  }
}

VkRow.define();
