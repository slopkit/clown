# vk-board

data-display · `packages/components/data-display/vk-board.js`

Read-only board of server-rendered `vk-board-column`s (heading, count, card links); nothing drags (use `vk-kanban` for that). Columns sit side by side and scroll sideways when they don't fit; below --vk-breakpoint-sm they stack, or keep scrolling with `layout="scroll"`. Without JS, `slopkit-ui.css` lays the columns out in a wrapping row.

## attrs
layout: stack|scroll = stack — Narrow-width behavior: stack columns, or keep them in a sideways-scrolling row

## slots
default — `vk-board-column` elements (give the board an `aria-label` to make it a named region)

## example

<vk-board aria-label="Roadmap"><vk-board-column><h2 slot="heading"><vk-badge variant="primary"><vk-icon name="map" size="13"></vk-icon>On roadmap</vk-badge></h2><span slot="count">1</span><a href="#s1"><h3>Pin a comment to a line of the diff</h3></a></vk-board-column><vk-board-column><h2 slot="heading"><vk-badge variant="success"><vk-icon name="rocket" size="13"></vk-icon>Shipped</vk-badge></h2><span slot="count">1</span><a href="#s2"><h3>Manage worktrees with plain git</h3></a></vk-board-column></vk-board>

## mentions

src · bundle · docs(api,example,live,variants) · skill
