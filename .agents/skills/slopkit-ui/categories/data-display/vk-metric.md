# vk-metric

data-display · `packages/components/data-display/vk-metric.js`

A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already, until an answer from `src` replaces it; the property `marks`, `[{ at, label, href }]`, draws lines in the chart; `load()` asks again at once. An address that answers 404 has no data yet, and after any other failure a button offers another try; an older answer stays in both cases. Style it with `::part()`: `card`, `title`, `value`, `change`, `chart`, `marks` and `source`.

## attrs
src: string — Address of the card, for example /metrics/visitors
as: tile|row|number|chart = tile
refresh: num = 60 — Seconds between two requests, 0 for never

## events
vk-load — { data: object }
vk-metric-error — { error: Error }, also for 404; it does not bubble

## example

<vk-metric src="/demo/visitors.json"></vk-metric>

## mentions

src · bundle · docs(api,example,live,variants) · skill
