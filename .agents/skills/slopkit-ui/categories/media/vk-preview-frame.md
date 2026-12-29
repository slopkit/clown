# vk-preview-frame

media · `packages/components/media/vk-preview-frame.js`

A running website inside the page, with an address bar, load again, and the width of a tablet or a phone, for previews of a change. It opens only web addresses, and never a page of its own origin, which would run with the reader's session.

## attrs
src: string — Address to open
size: full|tablet|phone = full
label: string = Preview — Accessible name of the frame

## slots
start — Between load again and the address, such as a choice of previews

## events
vk-navigate — { url: string } the reader opened another address

## example

<vk-preview-frame src="https://example.com/" label="Example"></vk-preview-frame>

## mentions

src · bundle · docs(api,example,live) · skill
