# vk-table

data-display · `packages/components/data-display/vk-table.js`

Data table from JSON columns and rows.

## attrs
columns: string — Comma-separated column names
rows: string — JSON array of row objects
caption: string
striped: bool
hover: bool

## slots
default — Main content

## events
vk-sort — { key: string, dir: "asc"|"desc" }

## example

<vk-table striped hover columns="Name,Role" rows='[{"Name":"Ada","Role":"Engineer"}]'> </vk-table>

## mentions

src · bundle · demo · docs(api,example,live) · docs-md · skill
