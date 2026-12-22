# vk-timeline

data-display · `packages/components/data-display/vk-timeline.js`

Staged or flat vertical/horizontal timeline with numbered nodes, connectors, and icon cards.

## attrs
stages: string — JSON array of { step, title, desc?, items?: [{ step, icon?, title, desc? }] }
items: string — JSON array of flat { step, icon?, title, desc? } (single-level, no phases)
orientation: vertical|horizontal
node-align: auto|center|start — Vertical flat node alignment to card (auto centers short cards, starts long ones)
size: md|sm

## slots
default — Stage elements (`step`, `title`, `desc`) with nested sub-steps, or flat item elements

## example

<vk-timeline items='[{"step":"1","icon":"edit","title":"Brief","desc":"Share context"},{"step":"2","icon":"rocket","title":"Launch","desc":"Ship to production"}]'></vk-timeline>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
