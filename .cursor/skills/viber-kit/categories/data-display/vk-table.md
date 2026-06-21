# vk-table

data-display · `packages/components/data-display/vk-table.js`

Data table from JSON columns and rows.

## attrs
columns: string — Comma-separated column names
rows: string — JSON array of row objects
caption: string
striped: bool — Alternate row background stripes
striped-cols: bool — Alternate column background stripes
hover: bool
sortable: bool — Clickable column headers with sort affordance
stack-sm: bool — Stack rows as labeled cards when narrower than --vk-table-stack-bp

## slots
default — Main content

## events
vk-sort — { key: string, dir: "asc"|"desc" }

## example

<vk-table striped striped-cols hover stack-sm columns="Name,Role" rows='[{"Name":"Ada","Role":"Engineer"}]'> </vk-table>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
