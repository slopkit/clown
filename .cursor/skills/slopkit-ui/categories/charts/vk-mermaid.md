# vk-mermaid

charts · `packages/components/charts/vk-mermaid.js`

Mermaid diagrams rendered with Craft's beautiful-mermaid library.

## attrs
content: string — Mermaid diagram source
theme: auto|zinc-light|zinc-dark|tokyo-night|tokyo-night-storm|tokyo-night-light|catppuccin-mocha|catppuccin-latte|nord|nord-light|dracula|github-light|github-dark|solarized-light|solarized-dark|one-dark = auto — Built-in theme or auto (SlopKit UI tokens)
mode: svg|ascii = svg
plain: bool — ASCII mode: use plain ASCII box drawing instead of Unicode
interactive: bool — Enable hover tooltips on XY charts

## slots
default — Mermaid source when content attribute is omitted

## example

<vk-mermaid content="graph TD&#10;  A[Start] --> B{Decision}&#10;  B -->|Yes| C[Done]&#10;  B -->|No| D[Retry]"></vk-mermaid>

## mentions

src · bundle · demo · docs(api,example,live,variants) · skill
