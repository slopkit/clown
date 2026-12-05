# vk-tabs

navigation · `packages/components/navigation/vk-tabs.js`

Tabbed panels with underline or pill variant. With only <a href> children it is link navigation instead (no panels): each tab is a page, the current one has aria-current="page", and a data-count attribute shows a count after the label.

## attrs
labels: string — Comma-separated tab labels (panel mode)
active: num = 0 — Selected tab (panel mode)
variant: underline|pills = underline
embedded: bool — Panel-style chrome when nested in vk-panel
label: string — Accessible name of the <nav> (link mode) or tablist

## slots
default — Panel mode: one element per panel. Link mode: <a href> tabs, the current one with aria-current="page", optional data-count="7"

## events
vk-change — { index: number } (panel mode)

## example

<vk-tabs label="My suggestions"><a href="?tab=written" data-count="2">Written</a><a href="?tab=voted" aria-current="page" data-count="7">Voted</a></vk-tabs>
<vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div>...</div><div>...</div></vk-tabs></vk-panel>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
