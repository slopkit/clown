# Layout Components

## vk-container

Responsive content container with max-width breakpoints.

```html
<vk-container size="lg">
  <p>Content here</p>
</vk-container>
```

| Attribute | Default | Description |
|---|---|---|
| `size` | `lg` | Max-width: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px) |
| `fluid` | — | Removes max-width, stretches to 100% |

## vk-row

Flex row for horizontal layouts. Works with `vk-col`.

```html
<vk-row gap="md">
  <vk-col ratio="1">Left</vk-col>
  <vk-col ratio="1">Right</vk-col>
</vk-row>
```

| Attribute | Values | Description |
|---|---|---|
| `align` | `start`, `center`, `end`, `stretch` | Cross-axis alignment |
| `justify` | `start`, `center`, `end`, `between`, `around` | Main-axis distribution |
| `gap` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `none` | Gap between columns |
| `wrap` | — | Allow columns to wrap |

## vk-col

Proportional column inside `vk-row`. Sibling `ratio` values define the split — e.g. `ratio="99"` and `ratio="34"` share space as 99:34.

```html
<vk-row gap="md">
  <vk-col ratio="2" ratio-sm="1">Wide on desktop</vk-col>
  <vk-col ratio="1" ratio-sm="1">Sidebar</vk-col>
</vk-row>
```

| Attribute | Description |
|---|---|
| `ratio` | Proportional weight (default `1`; any positive number) |
| `ratio-sm` | Ratio override below 640px row width (container query) |

## vk-stack

Flex layout with consistent gap.

```html
<vk-stack gap="lg" align="center">
  <div>Item 1</div>
  <div>Item 2</div>
</vk-stack>
```

| Attribute | Values | Description |
|---|---|---|
| `direction` | `column`, `row`, `row-reverse`, `column-reverse` | Flex direction |
| `align` | `start`, `center`, `end`, `stretch` | Cross-axis alignment |
| `justify` | `start`, `center`, `end`, `between`, `around` | Main-axis distribution |
| `gap` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `none` | Gap between items |
| `wrap` | — | Enables flex-wrap |
