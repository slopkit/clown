# Sidebar

## vk-sidebar

Side navigation built from plain links. The current link (`aria-current`) gets an accent rule on its left. Below the `strip` breakpoint the list turns into one horizontal scrolling row, with the current link scrolled into view. Links are real `<a href>`, so the sidebar works without JS.

```html
<vk-sidebar heading="Rooms">
  <a href="?room=community">#community</a>
  <a href="?room=pot" aria-current="page">#pot</a>
  <a href="?room=rig">#rig</a>
</vk-sidebar>
```

| Attribute | Values | Description |
|---|---|---|
| `heading` | text | Small heading above the links; also names the nav. Hidden in the strip |
| `label` | text | Accessible name when there is no heading (default `Sidebar`) |
| `strip` | `sidebar`, `lg`, `md`, `sm`, `xs`, `none` | Below this `--vk-breakpoint-*` the list is a horizontal strip (default `sidebar`) |
| `collapsible` | boolean | Show the collapse button in the header |
| `collapsed` | boolean | Narrow rail (60px) |

Slot: `brand` — logo or title in the header (the header shows with a brand or `collapsible`).
Children: `<a href>` links; `<h3>` and `<hr>` group them (hidden in the strip).
Events: `vk-toggle` with `{ collapsed }` detail.
CSS variable: `--vk-sidebar-width` (default 260px).
