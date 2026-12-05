# vk-chip-select

forms · `packages/components/forms/vk-chip-select.js`

Multi-select drawn as toggle chips. Each chip is a native checkbox inside a `<label>` in light DOM, so a server-rendered `<form>` posts every chosen value under the same name (`project=pot&project=rig`) with JS on or off, and keyboard focus and Space toggling stay native. `slopkit-ui.css` styles the chips before the element is defined. Without slotted labels, `name` + `options` generate them.

## attrs
label: string — Group label
hint: string — Help text under the chips
error: string — Error message (sets invalid state)
max: num — Most chips that can be on at once (others are blocked and announced)
required: bool — At least one chip must be on (validated on the first checkbox)
disabled: bool — Disables every checkbox
name: string — Field name for generated chips (options mode)
options: string — JSON [{ value, label?, checked? }] — generates the chips when no `<label>` is slotted

## slots
default — `<label><input type="checkbox" name="…" value="…"> Text</label>` per chip (primary path for server-rendered forms)

## events
vk-change — { values: string[], value: string, checked: boolean } — a chip was toggled

## example

<vk-chip-select label="Projects" hint="Pick every Project it changes." max="3"><label><input type="checkbox" name="project" value="clown"> Clown</label><label><input type="checkbox" name="project" value="pot" checked> Pot</label><label><input type="checkbox" name="project" value="rig"> Rig</label></vk-chip-select>

## mentions

src · bundle · docs(api,example,live,variants) · skill
