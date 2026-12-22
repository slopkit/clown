# vk-reactions

communication · `packages/components/communication/vk-reactions.js`

Read-only reaction chips (emoji + count) under a chat message or post; each child element is one reaction: its text (or a custom-emoji img alt) is the key, data-count the count, data-mine marks that the viewer reacted, title lists who.

## attrs
label: string = Reactions — Accessible name of the reaction list

## slots
default — One element per reaction, e.g. `<span data-count="3" data-mine title="kuba, devlin and you">👍</span>`; custom emoji as `<span data-count="1"><img src="…" alt=":blobcat:"></span>`

## example

<vk-reactions><span data-count="3" data-mine>👍</span><span data-count="2">👀</span><span data-count="1">🎉</span></vk-reactions>

## mentions

src · bundle · docs(api,example,live,variants) · skill
