# vk-chart-map

charts · `packages/components/charts/vk-chart-map.js`

Country/region choropleth map with optional markers, powered by ECharts and echarts-maps.

## attrs
region: string = France — Country bundle name from echarts-maps/echarts-countries-js (e.g. France, United_Kingdom)
height: num = 300
data: string — JSON array of {name, value} for region coloring
markers: string — JSON array of {lng, lat, label?, value?} scatter points
roam: bool = true — Enable pan and zoom

## events
vk-chart-map-click — Fired with { name, value, seriesType } when a region is clicked

## example

<vk-chart-map region="France" height="280" markers='[{"lng":2.3522,"lat":48.8566,"label":"Paris"}]'></vk-chart-map>

## mentions

src · bundle · docs(api,example,live,variants) · skill
