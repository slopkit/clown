# vk-popover

overlay · `packages/components/overlay/vk-popover.js`

Floating popover anchored to trigger.

## attrs
open: bool
placement: top|bottom|left|right
trigger: click|hover

## slots
default — Trigger
content — Popover body

## events
vk-open — {}
vk-close — {}

## example

<vk-popover placement="bottom" trigger="click"> <vk-button slot="trigger">Menu</vk-button> <div slot="content">Popover content</div> </vk-popover>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
