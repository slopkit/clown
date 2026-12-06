# Source Code

## vk-source-code

Enhanced code block with file header and copy button.

```html
<vk-source-code language="javascript" linenumbers>
function hello() {
  console.log("Hello, World!");
}
</vk-source-code>

<vk-source-code language="bash" theme="dark" code="npm run build" linenumbers></vk-source-code>
```

| Attribute | Default | Description |
|---|---|---|
| `language` | — | Language label in header (`lang` still works but is deprecated) |
| `theme` | `light` | `light` or `dark` |
| `code` | — | Inline code (if not using slot) |
| `linenumbers` | — | Show line numbers |

Features: Copy to clipboard, line numbers, dark/light theme.
