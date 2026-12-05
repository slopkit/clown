# vk-comment-thread

communication · `packages/components/communication/vk-comment-thread.js`

Nested comment thread: a list of vk-comment elements whose replies nest as child vk-comment elements, with guide lines, capped indent depth and optional collapsible reply subtrees.

## attrs
max-indent: num = 3 — Deepest level that still indents; deeper replies stay at that level and show which comment they answer
collapsible: bool = false — Comments with replies get a Hide/Show replies toggle
label: string = Comments — Accessible name of the list

## slots
default — vk-comment elements (top-level comments)

## example

<vk-comment-thread collapsible><vk-comment author="jules_r" time="2 weeks ago"><p>Top-level comment.</p><vk-comment author="slopkit" role-tag="Admin" time="12 days ago" edited><p>A reply.</p></vk-comment></vk-comment></vk-comment-thread>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
