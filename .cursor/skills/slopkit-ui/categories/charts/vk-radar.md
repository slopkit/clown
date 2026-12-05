# vk-radar

charts · `packages/components/charts/vk-radar.js`

Radar chart for comparing one or more series across shared axes.

## attrs
data: string — JSON `{ "axes": [...], "series": [{ "label", "values" }] }`; an axis may be a string or `{ "name", "max" }`
options: string — Additional ECharts option overrides (JSON)
theme: string — ECharts theme override
height: num = 320

## slots
default — Main content

## example

<vk-radar height="320" data='{"axes":["Safety","Coverage"],"series":[{"label":"protector","values":[90,72]}]}'></vk-radar>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
