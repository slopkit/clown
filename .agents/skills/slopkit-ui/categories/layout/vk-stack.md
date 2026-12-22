# vk-stack

layout · `packages/components/layout/vk-stack.js`

Flex stack for vertical or horizontal layouts.

## attrs
direction: column|row|column-reverse|row-reverse = column
gap: xs|sm|md|lg|xl|2xl|none = md
align: start|center|end|stretch
justify: start|center|end|between|around
wrap: bool — Allow wrapping

## slots
default — Main content

## example

<vk-stack gap="sm"> <vk-button>First</vk-button> <vk-button variant="secondary">Second</vk-button> </vk-stack> <vk-stack direction="row" gap="sm" align="center"> <vk-button size="sm">Copy</vk-button> <vk-button size="sm" variant="secondary">Paste</vk-button> </vk-stack>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
