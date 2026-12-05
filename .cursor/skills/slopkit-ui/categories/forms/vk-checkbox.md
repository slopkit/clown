# vk-checkbox

forms · `packages/components/forms/vk-checkbox.js`

Toggle checkbox with optional indeterminate state. Server-rendered forms: slot a native `<input type="checkbox">` plus its label text; without one the element is form-associated.

## attrs
checked: bool
indeterminate: bool
disabled: bool
required: bool
name: string — Form field name (form-associated mode)
value: string = on — Submitted value when checked (form-associated mode)

## slots
default — Label text, and optionally a native `<input type="checkbox">` (primary path for server-rendered forms)

## events
vk-change — { checked: boolean }

## example

<vk-checkbox><input type="checkbox" name="newsletter" value="yes"> Subscribe to newsletter</vk-checkbox> <vk-checkbox name="terms" required>I accept the terms</vk-checkbox>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
