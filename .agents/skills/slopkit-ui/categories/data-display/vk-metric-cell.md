# vk-metric-cell

data-display · `packages/components/data-display/vk-metric-cell.js`

Metric cell with optional icon, label, and value.

## attrs
label: string
value: string
icon: string — vk-icon name
variant: primary|success|warning|danger|info|muted|accent
layout: compact|detailed|badge — Auto when omitted (icon → detailed, else compact)

## slots
icon — Custom leading icon

## example

<vk-metric-cell label="Download" value="42 Mb/s" icon="download" variant="info"></vk-metric-cell>

## mentions

src · bundle · docs(api,example,live,variants) · skill
