# vk-popover

overlay · `packages/components/overlay/vk-popover.js`

Floating popover anchored to trigger, coordinates, or DOM element.

## attrs
open: bool
placement: top|bottom|left|right|top-start|bottom-start|…
trigger: click|hover = click
anchor-x: num — — viewport X (px); ignores trigger positioning
anchor-y: num — — viewport Y (px)
anchor-offset-x: num — — X offset inside anchorElement (px)
anchor-offset-y: num — — Y offset inside anchorElement (px)
anchor-rect: string — — JSON `{ top, left, width, height }` in viewport px
dismissible: bool = true — — close on outside click
arrow: bool — — draw a wedge pointing at the anchor

## slots
trigger — Click/hover target (optional with programmatic anchor)
content — Popover body

## events
vk-open — {}
vk-close — {}

## example

<vk-popover placement="bottom" trigger="click"><vk-button slot="trigger">Menu</vk-button><div slot="content">Popover content</div></vk-popover>

## mentions

src · bundle · docs(api,example,live,variants,init:popover) · docs-md · skill
