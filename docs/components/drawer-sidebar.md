# Drawer Sidebar

## vk-drawer-sidebar

Responsive sidebar that works as push sidebar on desktop and overlay drawer on mobile.

```html
<vk-drawer-sidebar mode="push" side="left" width="280px">
  <span slot="title">Navigation</span>
  <nav>
    <a href="#" style="display:block;padding:8px">Home</a>
    <a href="#" style="display:block;padding:8px">Settings</a>
  </nav>
  <div slot="content">
    <button onclick="document.querySelector('vk-drawer-sidebar').toggle()">Toggle Sidebar</button>
    <p>Main content area pushed by the sidebar.</p>
  </div>
</vk-drawer-sidebar>
```

| Attribute | Default | Description |
|---|---|---|
| `open` | — | Visible state |
| `mode` | `push` | `push` (content shifts) or `overlay` (content behind) |
| `side` | `left` | `left`, `right` |
| `width` | `280px` | Sidebar width |

Slots:
- default: sidebar navigation/content
- `title`: header title
- `content`: main page content (only in push mode, content sits next to sidebar)

On narrow screens (container query < 768px), `push` mode automatically behaves like `overlay` with a backdrop.

Events: `vk-open`, `vk-close`
Methods: `.show()`, `.close()`, `.toggle()`
