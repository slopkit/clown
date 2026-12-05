# vk-textarea

forms · `packages/components/forms/vk-textarea.js`

Multi-line text input for prompts, notes, and JSON paste. Server-rendered forms: slot a native `<textarea>`; without one the element is form-associated.

## attrs
label: string
name: string — Form field name (form-associated mode)
rows: num = 4
minlength: num
maxlength: num — Also shows a character counter
autocomplete: string
autofocus: bool
resize: none|vertical|both
hint: string
error: string — Error message (sets invalid state)
placeholder: string
value: string
disabled: bool
required: bool

## slots
default — Optional native `<textarea>` (primary path for server-rendered forms)
label — Optional `<label>` (otherwise generated from `label`)

## events
vk-input — { value: string }
vk-change — { value: string }

## example

<vk-textarea label="Notes" hint="Markdown is fine"><textarea name="notes" rows="5" maxlength="500"></textarea></vk-textarea> <vk-textarea label="Prompt" name="prompt" rows="3" placeholder="Describe the change…"></vk-textarea>

## mentions

src · bundle · docs(api,example,live,variants) · skill
