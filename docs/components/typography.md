# Typography Components

## vk-text

Inline or block text with size, weight, and color variants.

```html
<vk-text size="lg" weight="bold">Important text</vk-text>
<vk-text color="secondary" size="sm">Caption text</vk-text>
<vk-text align="center" truncate>Truncated text...</vk-text>
```

| Attribute | Values | Description |
|---|---|---|
| `as` | `p`, `span`, `div`, `label` | HTML element behavior |
| `size` | `xs`, `sm`, `base`, `lg`, `xl` | Font size |
| `weight` | `normal`, `medium`, `semibold`, `bold` | Font weight |
| `color` | `primary`, `secondary`, `muted`, `success`, `warning`, `danger` | Text color |
| `align` | `left`, `center`, `right` | Text alignment |
| `truncate` | — | Single-line truncation with ellipsis |

## vk-heading

Headings h1 through h6 with responsive sizing.

```html
<vk-heading level="1">Page Title</vk-heading>
<vk-heading level="2" color="secondary">Section Title</vk-heading>
```

| Attribute | Values | Description |
|---|---|---|
| `level` | `1`–`6` | Heading level |
| `align` | `left`, `center`, `right` | Text alignment |
| `color` | `primary`, `secondary`, `muted` | Text color |

## vk-code

Inline or block code with monospace font.

```html
<vk-code>npm install</vk-code>
<vk-code block>function hello() { return "world"; }</vk-code>
<vk-code block theme="dark">const x = 42;</vk-code>
```

| Attribute | Values | Description |
|---|---|---|
| `block` | — | Renders as block-level pre element |
| `theme` | `dark` | Optional dark background variant |

## vk-blockquote

Blockquote with optional citation slot.

```html
<vk-blockquote>
  The best way to predict the future is to invent it.
  <span slot="cite">Alan Kay</span>
</vk-blockquote>
```

| Slot | Description |
|---|---|
| default | Quoted text |
| `cite` | Attribution (prefixed with em-dash) |
