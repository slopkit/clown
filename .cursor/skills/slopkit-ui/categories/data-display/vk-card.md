# vk-card

data-display · `packages/components/data-display/vk-card.js`

Content card with header, body, and footer slots.

## attrs
variant: outlined|elevated|filled
padding: none|sm|md|lg = md
hoverable: bool — Lift on hover
fill: bool — Stretch body to fill available card height

## slots
default — Body
header — Card title area
footer — Actions area

## example

<vk-card variant="elevated" hoverable> <span slot="header">Title</span> Card body content. <span slot="footer"><vk-button size="sm">Action</vk-button></span> </vk-card>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
