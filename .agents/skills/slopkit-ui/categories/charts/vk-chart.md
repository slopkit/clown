# vk-chart

charts · `packages/components/charts/vk-chart.js`

Bar, line, area, and pie charts powered by ECharts. The property `overrides` takes ECharts options that may hold functions, such as formatters; each of its top-level keys replaces the one of `options`.

## attrs
type: bar|line|area|pie
data: string — JSON chart data
height: num = 300
theme: string — ECharts theme override
options: string

## slots
default — Main content

## example

<vk-chart type="bar" height="260" data='{"labels":["A","B"],"datasets":[{"label":"Sales","values":[10,20]}]}'> </vk-chart>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
