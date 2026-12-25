# vk-sparkline

charts · `packages/components/charts/vk-sparkline.js`

Dual-series scrolling canvas sparkline for live metrics.

## attrs
primary-value: num — Current primary series sample (scaled)
secondary-value: num — Current secondary series sample (scaled)
scale: megabits|megabytes|raw — Divisor applied by seed()
primary-variant: primary|success|warning|danger|accent|info
secondary-variant: primary|success|warning|danger|accent|info
running: bool — Enable scroll animation

## example

<vk-sparkline scale="megabits" primary-variant="primary" secondary-variant="success" running></vk-sparkline>

## mentions

src · bundle · docs(api,example) · skill
