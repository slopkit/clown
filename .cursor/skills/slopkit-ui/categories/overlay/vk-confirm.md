# vk-confirm

overlay · `packages/components/overlay/vk-confirm.js`

Confirmation dialog preset (replaces window.confirm).

## attrs
open: bool
title: string
message: string
confirm-label: string = Confirm
cancel-label: string = Cancel
variant: default|danger = default — Confirm button styling

## slots
default — Optional message content (overrides message attribute)

## events
vk-confirm — {}
vk-cancel — {}

## example

<vk-confirm title="Delete?" message="This cannot be undone." variant="danger" confirm-label="Delete"></vk-confirm>

## mentions

src · bundle · docs(api,example,live,variants,init:confirm) · skill
