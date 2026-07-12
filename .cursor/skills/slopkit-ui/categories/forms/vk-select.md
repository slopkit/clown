# vk-select

forms · `packages/components/forms/vk-select.js`

Dropdown select with JSON or CSV options.

## attrs
label: string
value: string
options: string — JSON array or comma-separated labels
error: string
required: bool
disabled: bool

## slots
default — Main content

## events
vk-change — { value: string }

## example

<vk-select label="Role" options='[{"label":"Engineer","value":"eng"},{"label":"Designer","value":"des"}]'></vk-select>

## mentions

src · bundle · demo · docs(api,example,live) · docs-md · skill
