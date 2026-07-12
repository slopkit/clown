# vk-combobox

forms · `packages/components/forms/vk-combobox.js`

Searchable combobox with local or remote filtering and keyboard navigation.

## attrs
label: string
value: string
placeholder: string
options: string — JSON [{ value, label, hint?, initials? }]
disabled: bool
loading: bool
clearable: bool = true
filter: local|remote = local
debounce: num = 200

## events
vk-change — { value: string, option?: object }
vk-search — { value: string }
vk-open — {}
vk-close — {}

## example

<vk-combobox label="Assignee" options='[{"value":"a","label":"Alex","initials":"AL"}]'></vk-combobox>

## mentions

src · bundle · docs(api,example,live,variants,init:combobox) · skill
