# vk-metric

data-display · `packages/components/data-display/vk-metric.js`

A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already; the property `marks`, `[{ at, label, href }]`, draws lines in the chart.

## attrs
src: string — Address of the card, for example /metrics/visitors
as: tile|row|number|chart = tile
refresh: num = 60 — Seconds between two requests, 0 for never

## events
vk-load — { data: object }
vk-error — { error: Error }

## example

<vk-metric src="/demo/visitors.json"></vk-metric>

## mentions

src · bundle · docs(api,example,live,variants) · skill
