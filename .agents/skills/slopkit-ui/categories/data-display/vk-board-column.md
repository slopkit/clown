# vk-board-column

data-display · `packages/components/data-display/vk-board-column.js`

One `vk-board` column: a heading (e.g. a status badge with its icon), an optional count, then cards, which are light-DOM `<a href>` links styled as quiet tiles by `slopkit-ui.css` (also without JS) or any element such as `vk-card`.

## slots
heading — Column heading element, e.g. `<h2 slot="heading">`
count — Number shown at the end of the heading row
default — Cards: `<a href>` tiles (an inner `<h3>` is the title) or `vk-card`s

## example

<vk-board-column><h2 slot="heading"><vk-badge variant="neutral"><vk-icon name="lightbulb" size="13"></vk-icon>Open</vk-badge> Most voted</h2><span slot="count">2</span><a href="#a"><h3>Run stacks on macOS</h3></a><a href="#b"><h3>Show CPU profiles</h3></a></vk-board-column>

## mentions

src · bundle · docs(api,example,live,variants) · skill
