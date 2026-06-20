# vk-input

forms · `packages/components/forms/vk-input.js`

Text input with label, hint, and validation.

## attrs
label: string
type: string = text
placeholder: string
value: string
hint: string — Helper text below input
error: string — Error message (sets invalid state)
required: bool
disabled: bool
variant: bool

## slots
default — Main content

## events
vk-input — { value: string }
vk-change — { value: string }

## example

<vk-input label="Email" type="email" placeholder="you@example.com" hint="We never share your email"></vk-input>

## mentions

src · bundle · demo · docs(api,example,live) · docs-md · skill
