# vk-sortable

data-display · `packages/components/data-display/vk-sortable.js`

Reorder rows by dragging a grip (mouse, pen or touch) or from the keyboard, and post the new order. Wraps light-DOM markup it does not move into Shadow DOM: a `<table>` (its `<tbody>` rows), a `<ul>`/`<ol>` (its items), or direct children. Put a hidden `<input name="order" value="id">` in each row and the order posts in DOM order with the enclosing form. Without JS, author-provided `<button name="move" value="id:up">` fallbacks marked `data-sort-fallback` let the server reorder; once defined they are hidden. Keyboard on a grip: Space/Enter picks up, ArrowUp/ArrowDown (Home/End) move, Space/Enter drops, Escape cancels; Alt+ArrowUp/ArrowDown moves directly. Moves are announced.

## attrs
items: string — CSS selector for the rows (default: the first table's `tbody > tr`, else the first list's `li`, else direct children)
auto-submit: bool — Submit the enclosing form after each completed move
disabled: bool — Grips stop working
label: string — Word for one row in grip labels, e.g. "project" (default "row")

## slots
default — The sortable markup. Per row: optional `[data-sort-handle]` (else a grip button is added to the `[data-sort-grip]` cell, or the first cell), `data-id` or a hidden input for the id, `data-label` for announcements, `data-sort-locked` to pin the row

## events
vk-reorder — { order: string[], id: string, from: number, to: number } — a move was completed (0-based indexes)

## example

<form method="post" action="/admin/projects/order"><vk-sortable label="project"><table><thead><tr><th></th><th>Project</th><th data-sort-fallback>Move</th></tr></thead><tbody><tr data-label="Clown"><td data-sort-grip><input type="hidden" name="order" value="clown"></td><td>Clown</td><td data-sort-fallback><button name="move" value="clown:down">Down</button></td></tr><tr data-label="Pot"><td data-sort-grip><input type="hidden" name="order" value="pot"></td><td>Pot</td><td data-sort-fallback><button name="move" value="pot:up">Up</button></td></tr></tbody></table></vk-sortable><button>Save order</button></form>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
