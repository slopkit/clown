# vk-badge

feedback · `packages/components/feedback/vk-badge.js`

Small status label or count, optionally led by an icon.

## attrs
variant: primary|success|warning|danger|info|neutral|muted = primary — Tone; muted is quiet and dashed (e.g. a Duplicate)
size: sm|md|lg = md
solid: bool — Solid background
icon: string — vk-icon name shown before the label (e.g. lightbulb, map, rocket, copy, ban)
dot: bool — Legacy status dot; prefer icon

## slots
default — Label
icon — Custom leading icon (overrides the icon attribute)

## example

<vk-badge variant="primary" icon="map">On roadmap</vk-badge>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
