# vk-combobox

forms · `packages/components/forms/vk-combobox.js`

Searchable combobox with local or remote filtering and keyboard navigation (arrow keys, Enter, Escape; `aria-activedescendant` on a listbox). `inline` keeps the list always shown under the search field instead of a popup. Options may be two-part: a short mono `meta` key (e.g. `#4`) before the title. Form-associated: set `name` and the chosen value posts with the form. Server-rendered forms: slot a native `<select>` or radio `<label>`s as the no-JS fallback; once defined they become the options and are disabled so only the combobox posts.

## attrs
label: string
name: string — Form field name (defaults to the slotted fallback's name)
value: string
placeholder: string
options: string — JSON [{ value, label, meta?, hint?, initials? }]; when absent, read from a slotted `<select>` or radio labels
inline: bool — Always open: the option list is rendered under the search field, not in a popup
required: bool
disabled: bool
loading: bool
clearable: bool = true
filter: local|remote = local — `remote`: no local filtering; listen to `vk-search` and set `options`
debounce: num = 200 — Milliseconds before `vk-search` fires

## slots
default — No-JS fallback: a native `<select name>` (`<option data-meta="#4">`) or `<label><input type="radio" name value data-meta="#4"> Title</label>` per option

## events
vk-change — { value: string, option?: object }
vk-search — { value: string } — the query changed (debounced); fetch and set `options` in remote mode
vk-open — {}
vk-close — {}

## example

<vk-combobox label="Assignee" options='[{"value":"a","label":"Alex","initials":"AL"}]'></vk-combobox> <vk-combobox inline filter="remote" name="duplicate_of" label="Original suggestion" options='[{"value":"4","meta":"#4","label":"Attach a Roast review to a line"}]'></vk-combobox>

## mentions

src · bundle · docs(api,example,live,variants,init:combobox) · skill
