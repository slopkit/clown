# vk-lightbox

media · `packages/components/media/vk-lightbox.js`

Full-screen media lightbox with navigation and optional overlay slot.

## attrs
open: bool
index: num = 0 — Active item index
items: string — JSON array of {src, alt?, caption?}

## slots
default — Optional overlay content (e.g. face boxes) shown over the image

## events
vk-close — {}
vk-change — { index, item }

## example

<vk-lightbox open items='[{"src":"/a.jpg","caption":"Photo A"}]'></vk-lightbox>

## mentions

src · bundle · docs(api,example,live,init:lightbox) · skill
