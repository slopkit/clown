# vk-callout

feedback · `packages/components/feedback/vk-callout.js`

Aside box for research notes and status notes, with an optional leading icon.

## attrs
variant: note|tip|important|neutral|accent|success|muted|danger = note — Research tones are tinted; status tones (neutral, accent, success, muted, danger) sit on the surface with a coloured left rule
title: string — Bold heading line
icon: string — vk-icon name shown at the start (e.g. map, rocket, copy, ban)

## slots
default — Main content
title — Rich heading (used when the title attribute is absent)
icon — Custom leading icon (overrides the icon attribute)

## example

<vk-callout variant="accent" icon="map"><b>On roadmap.</b> Accepted and planned. Voting stays open until it ships.</vk-callout>

## mentions

src · bundle · demo · docs(api,example,live,variants) · skill
