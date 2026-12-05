import { VkBase } from '@slopkit/core/vk-base.js';
import { readBreakpoint } from '@slopkit/core/vk-utils.js';
import '@slopkit/data-display/vk-board-column.js';

function getStyles() {
  const bpSm = readBreakpoint('--vk-breakpoint-sm', '640px');
  return `
  :host {
    display: block;
    /* The grid lives on the inner .board so it can answer the host's
       @container query (an element cannot query itself). */
    container-type: inline-size;
    --vk-board-column-min: 12rem;
    --vk-board-gap: var(--vk-spacing-lg);
  }

  .board {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(var(--vk-board-column-min), 1fr);
    gap: var(--vk-board-gap);
    align-items: start;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    scroll-padding-inline: 0;
  }

  ::slotted(*) { scroll-snap-align: start; min-width: 0; }

  @container (max-width: ${bpSm}) {
    :host(:not([layout="scroll"])) .board {
      grid-auto-flow: row;
      grid-auto-columns: auto;
      grid-template-columns: minmax(0, 1fr);
      gap: calc(var(--vk-board-gap) * 1.5);
      overflow-x: visible;
    }
    :host([layout="scroll"]) .board {
      grid-auto-columns: minmax(min(85%, var(--vk-board-column-min)), 1fr);
    }
  }
`;
}

/**
 * @vk-component
 * Read-only board of server-rendered `vk-board-column`s (heading, count, card links); nothing drags (use `vk-kanban` for that). Columns sit side by side and scroll sideways when they don't fit; below --vk-breakpoint-sm they stack, or keep scrolling with `layout="scroll"`. Without JS, `slopkit-ui.css` lays the columns out in a wrapping row.
 * @category data-display
 * @attr layout string values=stack|scroll default=stack - Narrow-width behavior: stack columns, or keep them in a sideways-scrolling row
 * @slot default - `vk-board-column` elements (give the board an `aria-label` to make it a named region)
 * @css-var --vk-board-column-min - Minimum column width before the board scrolls (default 12rem)
 * @css-var --vk-board-gap - Gap between columns
 * @css-part board - The column grid
 * @example <vk-board aria-label="Roadmap"><vk-board-column><h2 slot="heading"><vk-badge variant="primary"><vk-icon name="map" size="13"></vk-icon>On roadmap</vk-badge></h2><span slot="count">1</span><a href="#s1"><h3>Pin a comment to a line of the diff</h3></a></vk-board-column><vk-board-column><h2 slot="heading"><vk-badge variant="success"><vk-icon name="rocket" size="13"></vk-icon>Shipped</vk-badge></h2><span slot="count">1</span><a href="#s2"><h3>Manage worktrees with plain git</h3></a></vk-board-column></vk-board>
 */
export class VkBoard extends VkBase {
  static tag = 'vk-board';
  static observedAttributes = ['layout'];

  get layout() { return this.getAttribute('layout') || 'stack'; }
  set layout(v) { this.setAttribute('layout', v); }

  connectedCallback() {
    // A labelled board is a landmark; an unlabelled one stays generic.
    if (!this.hasAttribute('role') && (this.hasAttribute('aria-label') || this.hasAttribute('aria-labelledby'))) {
      this.setAttribute('role', 'region');
    }
    super.connectedCallback();
  }

  render() {
    if (this._rendered) return;
    this._rendered = true;
    this._shadow.innerHTML = `<style>${getStyles()}</style><div class="board" part="board"><slot></slot></div>`;
  }
}

VkBoard.define();
