# vk-tabs

navigation · `packages/components/navigation/vk-tabs.js`

Tabbed panels with underline or pill variant.

## attrs
labels: string — Comma-separated tab labels
active: num = 0
variant: underline|pills
embedded: bool — Panel-style chrome when nested in vk-panel

## slots
default — Main content

## events
vk-change — { index: number }

## example

<vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div>...</div><div>...</div></vk-tabs></vk-panel>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
