# vk-command-palette

navigation · `packages/components/navigation/vk-command-palette.js`

Command palette with grouped results, recents, and keyboard navigation.

## attrs
open: bool
placeholder: string
options: string — JSON [{ group?, items: [{ value, label, hint?, icon? }] }]
recents: string — JSON [{ value, label, hint?, icon? }]
debounce: num = 200

## events
vk-search — { value: string }
vk-select — { value: string, item: object }
vk-open — {}
vk-close — {}

## example

<vk-command-palette open placeholder="Search commands…" options='[{"items":[{"value":"home","label":"Go home","icon":"home"}]}]'></vk-command-palette>

## mentions

src · bundle · docs(api,example,live,init:commandPalette) · skill
