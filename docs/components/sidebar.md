# Sidebar

## vk-sidebar

Collapsible sidebar navigation.

```html
<vk-sidebar id="sidebar">
  <span slot="brand">My App</span>
  <a class="item active" href="#">
    <vk-icon name="home" size="18" class="icon"></vk-icon>
    <span class="label">Home</span>
  </a>
  <a class="item" href="#">
    <vk-icon name="settings" size="18" class="icon"></vk-icon>
    <span class="label">Settings</span>
  </a>
</vk-sidebar>
```

| Attribute | Description |
|---|---|
| `collapsed` | Collapse to icon-only (60px) |

Slot: `brand` — brand/logo area at top
Items: Use `.item` class for styled nav items, `.active` for current
Events: `vk-toggle` with `{ collapsed }` detail
