# vk-table

data-display · `packages/components/data-display/vk-table.js`

Data table from JSON `columns`/`rows`, or a server-rendered light-DOM `<table>` (direct child) whose cells hold any markup; the slotted table is styled by `slopkit-ui.css` so it also reads right before upgrade and with JS off (it scrolls sideways instead of stacking). `striped`, `striped-cols`, `hover` and `stack-sm` apply to both modes; with `stack-sm`, slotted cells get `data-label` from the `<thead>` text unless set (an empty header gives an unlabeled full-width cell). Rows with `aria-selected="true"` or `aria-current` are highlighted. `sortable`/`vk-sort` are JSON-mode only; the author's rows are never moved, cloned or re-rendered.

## attrs
columns: string — Comma-separated column names (JSON mode)
rows: string — JSON array of row objects (JSON mode)
caption: string — Caption text (JSON mode; slotted tables use their own `<caption>`)
striped: bool — Alternate row background stripes
striped-cols: bool — Alternate column background stripes
hover: bool — Highlight the row under the pointer
sortable: bool — Clickable column headers with sort affordance (JSON mode only)
stack-sm: bool — Stack rows as labeled cards when narrower than --vk-table-stack-bp

## slots
default — A `<table>` with `<thead>`/`<tbody>` (slotted mode); otherwise fallback content shown when `rows` is empty

## events
vk-sort — { key: string, dir: "asc"|"desc" } (JSON mode)

## example

<vk-table hover stack-sm><table><thead><tr><th>Member</th><th>Roles</th><th></th></tr></thead><tbody><tr><td>ada</td><td><vk-tag>Admin</vk-tag></td><td><vk-button size="sm" variant="ghost">Edit</vk-button></td></tr></tbody></table></vk-table>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
