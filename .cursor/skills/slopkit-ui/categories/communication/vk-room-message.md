# vk-room-message

communication · `packages/components/communication/vk-room-message.js`

Flat, read-only Matrix room message (avatar, name, time, formatted body, reply quote, thread link, reactions, edited, day separator); the body is the server's ALREADY-SANITISED formatted_body HTML in light DOM and is never sanitised again.

## attrs
author: string — Sender display name (or use the author slot)
avatar: string — Avatar image URL; falls back to initials from author
time: string — Display time, e.g. 16:20
datetime: string — Machine-readable timestamp for the time element (ISO 8601)
href: string — Permalink to the event; wraps the time
day: string — Day separator label rendered above this message, e.g. Today
edited: bool = false — Shows "(edited)" after the body
continuation: bool = false — Same sender as the previous message: hides avatar and name (still announced to screen readers); time shows in the gutter on hover

## slots
default — Message body: pre-sanitised Matrix formatted_body HTML (p, a, code, pre, blockquote, ul/ol, img, del, strong/em, h1-h6); mx-reply is hidden
avatar — Custom avatar element
author — Custom author markup, e.g. a profile link
reply — Reply quote, e.g. `<span slot="reply">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span>`
thread — Thread link, e.g. `<a slot="thread" href="…">3 replies in thread</a>`
reactions — A vk-reactions element

## example

<vk-room-message author="kuba" time="14:52" datetime="2026-12-05T14:52:00Z" day="Today"><span slot="reply">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span><p>Does <code>pot clean</code> still need <code>--force</code>?</p><vk-reactions slot="reactions"><span data-count="2">👀</span></vk-reactions></vk-room-message>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
