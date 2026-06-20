# Menu

## vk-menu

Dropdown/context menu with items and nested submenus.

```html
<vk-menu placement="bottom-start">
  <vk-button slot="trigger">Open Menu</vk-button>
  <div slot="items">
    <div class="item">
      <vk-icon name="edit" size="16" class="icon"></vk-icon>
      Edit
      <span class="shortcut">Ctrl+E</span>
    </div>
    <div class="item">
      <vk-icon name="copy" size="16" class="icon"></vk-icon>
      Duplicate
    </div>
    <div class="divider"></div>
    <div class="item danger">
      <vk-icon name="trash" size="16" class="icon"></vk-icon>
      Delete
    </div>
  </div>
</vk-menu>
```

| Attribute | Default | Description |
|---|---|---|
| `open` | — | Show/hide menu |
| `placement` | `bottom-start` | `bottom-start`, `bottom`, `bottom-end` |

Items: Use `.item` class for menu items, `.divider` for separators, `.danger` for destructive items.
Events: `vk-select` with `{ text }` detail
