# vk-comment

communication · `packages/components/communication/vk-comment.js`

One comment in a vk-comment-thread: avatar, author, role tag, time, edited, deleted-member and removed states, an actions row (score, Reply link) and nested replies as child vk-comment elements.

## attrs
author: string — Author display name (or use the author slot)
avatar: string — Avatar image URL; falls back to initials from author
role-tag: string — Role label next to the name, e.g. Admin (not `role`, which is ARIA)
time: string — Display time, e.g. 2 weeks ago
datetime: string — Machine-readable timestamp for the time element (ISO 8601)
href: string — Permalink to the comment; wraps the time
edited: bool = false — Shows "edited" after the time
deleted: bool = false — The author's account was deleted: shows a muted "Deleted member" (deleted-label) and a placeholder avatar; the body stays
deleted-label: string = Deleted — member - Author text for deleted members
removed: bool = false — The comment itself was removed: replaces the body with removed-label
removed-label: string = This — comment was removed - Text shown instead of a removed body
collapsed: bool = false — Hides the replies (when the thread is collapsible)

## slots
default — Comment body: pre-sanitised HTML (p, a, code, pre, blockquote, lists, img)
avatar — Custom avatar element
author — Custom author markup, e.g. a profile link
actions — Actions row, e.g. `<div slot="actions"><vk-score …></vk-score><a href="?reply=12">Reply</a></div>`
replies — Nested vk-comment elements (assigned automatically to child vk-comment elements)

## events
vk-toggle — { collapsed: boolean } when the replies toggle is used

## example

<vk-comment author="slopkit" role-tag="Admin" time="12 days ago" datetime="2026-11-23" edited><p>Planned.</p><div slot="actions"><vk-button variant="ghost" size="sm" href="?reply=2">Reply</vk-button></div></vk-comment>

## mentions

src · bundle · docs(api,example,live,variants) · skill
