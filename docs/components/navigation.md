# Navigation Components

## vk-tabs

Tab panel with underline or pill style.

```html
<vk-tabs labels="Tab A,Tab B,Tab C" variant="pills">
  <div>Content A</div>
  <div>Content B</div>
  <div>Content C</div>
</vk-tabs>
```

| Attribute | Values | Description |
|---|---|---|
| `labels` | comma-separated | Tab labels |
| `variant` | `underline`, `pills` | Tab style |
| `active` | number | Active tab index (0-based) |

Events: `vk-change` with `{ index }` detail.

## vk-navbar

Top navigation bar with responsive hamburger menu.

```html
<vk-navbar brand-href="/">
  <span slot="brand">My App</span>
  <a href="/">Home</a>
  <a href="/about">About</a>
</vk-navbar>
```

| Attribute | Description |
|---|---|
| `brand-href` | Link for brand element |
| `mobile-open` | Toggle mobile menu |

## vk-breadcrumb

Breadcrumb trail with separator.

```html
<vk-breadcrumb items="Home|/, Products|/products, Current Item"></vk-breadcrumb>
```

| Attribute | Description |
|---|---|
| `items` | Comma-separated. Each: `Label\|/path` or `Label` for current. |

## vk-pagination

Page navigation with ellipsis.

```html
<vk-pagination total="20" current="1" siblings="2"></vk-pagination>
```

| Attribute | Default | Description |
|---|---|---|
| `total` | 1 | Total pages |
| `current` | 1 | Current page |
| `siblings` | 1 | Page numbers around current |

Events: `vk-change` with `{ page }` detail.
