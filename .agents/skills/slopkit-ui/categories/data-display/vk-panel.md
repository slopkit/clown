# vk-panel

data-display · `packages/components/data-display/vk-panel.js`

Bordered frame with optional label header — for demos, code blocks, and structured viewers.

## attrs
variant: light|dark = light — Color scheme
fill: surface|sunken = surface — Light panel chrome style
label: string — Header label text
padding: none|sm|md = none — Body padding (sunken fill always uses lg)

## slots
label — Header label (overrides attr)
actions — Header trailing actions (e.g. copy button)
default — Body content (use vk-tabs embedded for tabbed variants)

## example

<vk-panel fill="sunken" padding="none"><vk-tabs embedded labels="Primary,Secondary"><div><vk-button variant="primary">Save</vk-button></div><div><vk-button variant="secondary">Cancel</vk-button></div></vk-tabs></vk-panel>

## mentions

src · bundle · docs(api,example,live,variants) · skill
