# vk-chat-bubble

communication · `packages/components/communication/vk-chat-bubble.js`

Individual chat message bubble.

## attrs
side: left|right = left
name: string
time: string
status: sent|delivered|read
variant: filled|outlined
size: sm|md = md — Avatar size

## slots
default — Message text
avatar — Custom avatar

## example

<vk-chat-bubble name="Ada" time="9:02 AM">Hello!</vk-chat-bubble> <vk-chat-bubble side="right" status="read">Hi there</vk-chat-bubble>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
