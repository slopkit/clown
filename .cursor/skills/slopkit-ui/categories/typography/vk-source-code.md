# vk-source-code

typography · `packages/components/typography/vk-source-code.js`

Syntax-highlighted code block with vk-copy button.

## attrs
code: string — Source text (or use slot)
language: string = text — Language: html, js, json
lang: string — Deprecated alias of `language`. `lang` is the global attribute for the human language of the content, so a value like `html` fails accessibility checks.
linenumbers: bool — Show line numbers
wrap: bool — Soft-wrap long lines instead of horizontal scroll
theme: light|dark

## slots
default — Code content

## example

<vk-source-code language="html" linenumbers>&lt;vk-button variant="primary"&gt;Save&lt;/vk-button&gt;</vk-source-code>

## mentions

src · bundle · docs(api,example,live,variants) · docs-md · skill
