# vk-input

forms · `packages/components/forms/vk-input.js`

Text input with label, hint, and validation. Server-rendered forms: slot a native `<input>` (posts without JS, autofill works); without one the element is form-associated.

## attrs
label: string
type: string = text
placeholder: string
value: string
name: string — Form field name (form-associated mode)
autocomplete: string — Forwarded to the inner input (form-associated mode)
minlength: num
maxlength: num
pattern: string
inputmode: string
autofocus: bool
hint: string — Helper text below input
error: string — Error message (sets invalid state)
required: bool
disabled: bool
variant: outlined|filled = outlined

## slots
default — Optional native `<input>` (primary path for server-rendered forms)
label — Optional `<label>` (otherwise generated from `label`)
prefix — Content before the input
suffix — Content after the input

## events
vk-input — { value: string }
vk-change — { value: string }

## example

<form method="post"> <vk-input label="Email" hint="We never share your email"><input name="email" type="email" autocomplete="email" required></vk-input> </form> <vk-input label="Search" name="q" placeholder="Search…"></vk-input>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
