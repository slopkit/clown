# vk-scroll-strip

layout · `packages/components/layout/vk-scroll-strip.js`

Horizontal scroll region with edge fades, arrow controls, and optional fixed side content.

## attrs
gutter: reserve|active|none = reserve — Viewport inset for scroll controls: reserve keeps both gutters while overflow exists; active insets only where an arrow is shown; none overlays content (use for tabs)

## slots
default — Scrollable row content
start — Fixed content on the left, outside the scroll area
end — Fixed content on the right, outside the scroll area
scroll-start — Custom left scroll control (defaults to chevron button)
scroll-end — Custom right scroll control (defaults to chevron button)

## example

<vk-scroll-strip style="--vk-scroll-fade-start: var(--vk-color-surface-alt); --vk-scroll-fade-end: var(--vk-color-surface-alt)"><vk-stack direction="row" gap="xs" nowrap>...</vk-stack></vk-scroll-strip>

## mentions

src · bundle · docs(api,example,live,variants) · skill
