# vk-col

layout · `packages/components/layout/vk-col.js`

Proportional column for use inside vk-row. Width is relative to sibling ratios (e.g. ratio="99" and ratio="34" → 99:34 split).

## attrs
ratio: num = 1 — Proportional weight (any positive number)
ratio-sm: num — Ratio override below --vk-breakpoint-sm row width (container query)

## slots
default — Main content

## example

<vk-row gap="md"> <vk-col ratio="99">Main</vk-col> <vk-col ratio="34">Sidebar</vk-col> </vk-row>

## mentions

src · bundle · demo · docs(api,example,live) · docs-md · skill
