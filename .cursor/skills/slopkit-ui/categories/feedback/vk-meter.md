# vk-meter

feedback · `packages/components/feedback/vk-meter.js`

Threshold-aware gauge for quotas, confidence, and KPIs. Colors adapt to low/high/optimum zones.

## attrs
value: num
min: num
max: num
low: num — Lower threshold (default 25% of range)
high: num — Upper threshold (default 75% of range)
optimum: num — Ideal value; drives auto coloring
label: string
variant: primary|success|warning|danger — Override auto zone color
size: sm|md|lg
show-markers: bool — Show low/high threshold ticks

## slots
default — Main content

## example

<vk-meter label="Quota" value="72" min="0" max="100"></vk-meter>

## mentions

src · bundle · docs(api,example,live,variants) · skill
