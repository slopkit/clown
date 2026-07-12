# vk-form-dialog

overlay · `packages/components/overlay/vk-form-dialog.js`

Form dialog preset with validation, built-in actions, and submit loading state.

## attrs
open: bool
title: string
description: string — Supporting text below the title
cancel-label: string = Cancel
submit-label: string = Save
submitting: bool — Disables actions and shows loading on submit
dismissible: bool = true — Close on backdrop click and Escape
max-width: string = 480px

## slots
default — Form fields (e.g. vk-input, vk-select)
actions — Optional footer actions (replaces default Cancel/Save buttons)

## events
vk-open — {}
vk-close — {}
vk-cancel — {}
vk-submit — { data: Record<string, unknown> }
vk-error — { errors: string[] }

## example

<vk-button id="openProfile">Edit profile</vk-button> <vk-form-dialog id="profileDialog" title="Edit profile" description="Update your public profile details."> <vk-input label="Display name" name="name" required value="Alex"></vk-input> <vk-input label="Email" name="email" type="email" required value="alex@example.com"></vk-input> </vk-form-dialog>

## mentions

src · bundle · docs(api,example,live,init:formDialog) · skill
