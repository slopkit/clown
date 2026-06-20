# vk-row

layout · `packages/components/layout/vk-row.js`

CSS grid row with configurable gap and alignment.

## attrs
gap: xs|sm|md|lg|xl|2xl = md
align: start|center|end|stretch
justify: start|center|end|between|around
wrap: bool — Allow columns to wrap to the next line

## slots
default — Main content

## example

<vk-row gap="md"> <vk-col ratio="1">Half</vk-col> <vk-col ratio="1">Half</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> <vk-col ratio="1">One third</vk-col> </vk-row> <vk-row gap="md"> <vk-col ratio="1">Full width</vk-col> </vk-row>

## mentions

src · bundle · demo · docs(api,example,live) · docs-md · skill
