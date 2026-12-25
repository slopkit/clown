# vk-select

forms · `packages/components/forms/vk-select.js`

Dropdown select with JSON or CSV options. Server-rendered forms: slot a native `<select>` with `<option>`s; without one the element is form-associated.

## attrs
label: string
name: string — Form field name (form-associated mode)
value: string
options: string — JSON array or comma-separated labels
autocomplete: string
hint: string
error: string — Error message (sets invalid state)
required: bool
disabled: bool

## slots
default — Optional native `<select>` (primary path for server-rendered forms)
label — Optional `<label>` (otherwise generated from `label`)

## events
vk-change — { value: string }

## example

<vk-select label="Country"><select name="country" autocomplete="country"><option value="pl">Poland</option><option value="de">Germany</option></select></vk-select> <vk-select label="Role" name="role" options='[{"label":"Engineer","value":"eng"},{"label":"Designer","value":"des"}]'></vk-select>

## mentions

src · bundle · demo · docs(api,example,live,variants) · docs-md · skill
