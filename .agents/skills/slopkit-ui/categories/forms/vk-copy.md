# vk-copy

forms · `packages/components/forms/vk-copy.js`

Copy-to-clipboard button with icon; switches to a checkmark when copied. With `block` it also shows the text, for a command, an address or a token, and selects it where the browser does not let the page copy.

## attrs
text: string
target: string — CSS selector
label: string
icon-only: bool — Icon button without visible label
block: bool — The text in a box, with the button in its corner

## slots
default — Main content

## events
vk-copy — { text: string }
vk-copy-error — { text: string } the browser refused, as it does without a secure connection

## example

<vk-copy text="npm run dev" label="Copy command"></vk-copy> <vk-copy block text="npm run dev" label="Copy the command"></vk-copy>

## mentions

src · bundle · docs(api,example,live,variants) · skill
