import { VkBase } from '@slopkit/core/vk-base.js';

const columnStyles = `
  :host {
    display: block;
    min-width: 0;
    font-family: var(--vk-font-family);
    color: var(--vk-color-text);
  }

  .header {
    display: flex;
    align-items: center;
    gap: var(--vk-spacing-sm);
    min-height: 2rem;
    padding-bottom: var(--vk-spacing-sm);
    margin-bottom: var(--vk-spacing-sm);
    border-bottom: 1px solid var(--vk-color-border-strong);
  }

  ::slotted([slot="heading"]) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vk-spacing-sm);
    min-width: 0;
    margin: 0;
    font-family: var(--vk-font-family);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-semibold);
    line-height: var(--vk-line-height-tight);
    color: var(--vk-color-text);
  }

  .count {
    margin-left: auto;
    font-family: var(--vk-font-mono);
    font-size: var(--vk-font-size-sm);
    font-weight: var(--vk-font-weight-medium);
    color: var(--vk-color-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .cards {
    display: flex;
    flex-direction: column;
    gap: var(--vk-spacing-sm);
  }
`;

/**
 * @vk-component
 * One `vk-board` column: a heading (e.g. a status badge with its icon), an optional count, then cards, which are light-DOM `<a href>` links styled as quiet tiles by `slopkit-ui.css` (also without JS) or any element such as `vk-card`.
 * @category data-display
 * @slot heading - Column heading element, e.g. `<h2 slot="heading">`
 * @slot count - Number shown at the end of the heading row
 * @slot default - Cards: `<a href>` tiles (an inner `<h3>` is the title) or `vk-card`s
 * @css-part header - Heading row
 * @css-part count - Count wrapper
 * @css-part cards - Card list
 * @example <vk-board-column><h2 slot="heading"><vk-badge variant="neutral"><vk-icon name="lightbulb" size="13"></vk-icon>Open</vk-badge> Most voted</h2><span slot="count">2</span><a href="#a"><h3>Run stacks on macOS</h3></a><a href="#b"><h3>Show CPU profiles</h3></a></vk-board-column>
 */
export class VkBoardColumn extends VkBase {
  static tag = 'vk-board-column';

  render() {
    if (this._rendered) return;
    this._rendered = true;
    this._shadow.innerHTML = `<style>${columnStyles}</style>
      <div class="header" part="header"><slot name="heading"></slot><span class="count" part="count"><slot name="count"></slot></span></div>
      <div class="cards" part="cards"><slot></slot></div>`;
  }
}

VkBoardColumn.define();
