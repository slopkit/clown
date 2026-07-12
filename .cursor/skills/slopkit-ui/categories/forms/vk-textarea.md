# vk-textarea

forms · `packages/components/forms/vk-textarea.js`

Multi-line text input for prompts, notes, and JSON paste.

## attrs
label: string
rows: num = 4
maxlength: num
resize: none|vertical|both
hint: string
error: bool
placeholder: string
value: string
disabled: bool
required: string

## slots
default — Main content

## events
vk-change — { value: string }

## example

<vk-textarea label="Notes" rows="5" placeholder="Enter research notes…"></vk-textarea>

## mentions

src · bundle · docs(api,example,live) · skill
