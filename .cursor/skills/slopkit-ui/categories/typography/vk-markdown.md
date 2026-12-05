# vk-markdown

typography · `packages/components/typography/vk-markdown.js`

Lightweight markdown renderer for research notes. Supports headings, lists, quotes, fenced code, links and images (`![alt](url)`); output is sanitized. Set the `source` property for raw markdown taken as-is (wins over `content` and slotted text).

## attrs
content: string
prose: bool

## slots
default — Main content

## example

<vk-markdown content="# Title\n\nParagraph with **bold** and `code`."></vk-markdown>

## mentions

src · bundle · docs(api,example,live) · skill
