# vk-segmented

forms · `packages/components/forms/vk-segmented.js`

Single-select segmented control. With <a href> children it is a link switcher (sort order, admin section) that works without JS.

## attrs
options: string — Button mode: comma list or JSON [{label,value}]
value: string — Button mode: selected value
label: string — Accessible name (link mode: the <nav>; button mode: the group)
wrap: bool — Separate chips that wrap onto new lines, for many items
full: bool — Fill the available width; items share it

## slots
default — Link mode: <a href> items, the current one with aria-current="page"

## events
vk-change — { value: string } (button mode)

## example

<vk-segmented label="Sort"><a href="?sort=top" aria-current="page">Top</a><a href="?sort=new">New</a></vk-segmented>

## mentions

src · bundle · docs(api,example,live,variants) · skill
