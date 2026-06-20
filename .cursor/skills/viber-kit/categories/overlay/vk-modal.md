# vk-modal

overlay · `packages/components/overlay/vk-modal.js`

Dialog modal with focus trap and backdrop.

## attrs
open: bool
max-width: string — CSS max-width

## slots
title — Dialog title
default — Body content
footer — Action buttons

## events
vk-open — {}
vk-close — {}

## example

<vk-button id="openModal">Open</vk-button> <vk-modal id="modal"> <span slot="title">Confirm</span> Are you sure? </vk-modal>

## mentions

src · bundle · demo · docs(api,example,live,init:modal) · docs-md · skill
