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

With only `<a href>` children and no `labels`, it is link navigation: a `<nav>` without panels, each tab a page, the current one marked with `aria-current="page"`. `data-count` shows a count after the label. It works without JS.

```html
<vk-tabs label="My suggestions">
  <a href="?tab=written" data-count="2">Written</a>
  <a href="?tab=voted" aria-current="page" data-count="7">Voted</a>
</vk-tabs>
```

| Attribute | Values | Description |
|---|---|---|
| `labels` | comma-separated | Tab labels (panel mode) |
| `variant` | `underline`, `pills` | Tab style |
| `active` | number | Active tab index, 0-based (panel mode) |
| `label` | text | Accessible name of the nav or tablist |

Events: `vk-change` with `{ index }` detail (panel mode).

## vk-navbar

Top bar with a brand, page links, an actions area and a menu button on narrow widths. The link with `aria-current="page"` is underlined. Without JS the links wrap under the brand.

```html
<vk-navbar sticky>
  <a slot="brand" href="/">My App</a>
  <a href="/" aria-current="page">Home</a>
  <a href="/about">About</a>
  <vk-button slot="actions" size="sm" variant="secondary"><a href="/sign-in">Sign in</a></vk-button>
</vk-navbar>
```

| Attribute | Description |
|---|---|
| `brand-href` | Link around the brand slot (skipped when the brand is itself an `<a>`) |
| `sticky` | Stick to the top while scrolling |
| `label` | Accessible name of the link list (default `Main`) |
| `mobile-open` | Narrow widths: show the links as a panel under the bar |

Slots: `brand`, default (links), `actions` (always visible at the end).
Events: `vk-toggle` with `{ open }` detail when the menu button opens or closes the panel.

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
