# vk-chat-history

communication · `packages/components/communication/vk-chat-history.js`

Full chat thread with header and input.

## attrs
name: string = Chat
presence: string
variant: outlined|elevated
no-input: bool
no-header: bool

## slots
default — vk-chat-bubble children

## events
vk-send — { text: string }

## example

<vk-chat-history name="Team"> <vk-chat-bubble name="Ada">Hello</vk-chat-bubble> </vk-chat-history>

## mentions

src · bundle · demo · docs(api,example,live,variants,init:chat) · docs-md · skill
