# vk-heatmap

date · `packages/components/date/vk-heatmap.js`

GitHub-style yearly activity heatmap with selectable days and months.

## attrs
year: num = current — year
data: string — JSON array of { month: 1-12, day: 1-31, count }
selected-month: num — Highlighted month (1-12)
selected-day: num — Highlighted day (1-31)

## events
vk-select — { year, month, day?, count? }
vk-year-change — { year }

## example

<vk-heatmap year="2026" data='[{"month":6,"day":20,"count":12}]'></vk-heatmap>

## mentions

src · bundle · docs(api,example,live) · docs-md · skill
