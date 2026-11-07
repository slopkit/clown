# Overlay Components

## vk-modal

Modal dialog with backdrop, focus trap, and ESC close.

```html
<vk-modal id="myModal">
  <span slot="title">Confirm</span>
  <p>Are you sure?</p>
  <span slot="footer">
    <button onclick="document.getElementById('myModal').close()">Cancel</button>
    <button onclick="document.getElementById('myModal').close()">OK</button>
  </span>
</vk-modal>
<button onclick="document.getElementById('myModal').show()">Open Modal</button>
```

| Attribute | Values | Description |
|---|---|---|
| `open` | — | Shows the modal |
| `max-width` | CSS value | Panel max width (default: 560px) |

Events: `vk-open`, `vk-close`
Methods: `.show()`, `.close()`

## vk-drawer

Side drawer panel from left or right.

```html
<vk-drawer id="drawer" side="left">
  <span slot="title">Menu</span>
  <nav><a href="#">Home</a><a href="#">About</a></nav>
</vk-drawer>
```

| Attribute | Values | Description |
|---|---|---|
| `open` | — | Shows the drawer |
| `side` | `left`, `right` | Which side it slides from |
| `width` | CSS value | Panel width (default: 400px) |

Events: `vk-open`, `vk-close`
Methods: `.show()`, `.close()`

## vk-popover

Anchor-based popover with click or hover trigger.

```html
<vk-popover placement="bottom" trigger="click" arrow>
  <button slot="trigger">Open</button>
  <div slot="content">Popover content here</div>
</vk-popover>
```

| Attribute | Values | Description |
|---|---|---|
| `open` | — | Shows the popover |
| `placement` | `bottom-start`, `bottom`, `bottom-end`, `top-start`, `top`, `top-end`, `left`, `right` | Position relative to trigger |
| `trigger` | `click`, `hover` | How the popover opens |
| `dismissible` | `true` (default), `false` | Close on outside click |
| `arrow` | — | Draw a wedge from the panel edge toward its anchor |
| `anchor-x`, `anchor-y` | number (px) | Viewport coordinates to anchor to; overrides trigger positioning |
| `anchor-offset-x`, `anchor-offset-y` | number (px) | Offset inside `anchorElement` |
| `anchor-rect` | JSON string | `{ top, left, width, height }` in viewport px |

| Member | Kind | Description |
|---|---|---|
| `dismissible` | property | Boolean setter, so `popover.dismissible = false` takes effect without touching the attribute |
| `anchorElement` | property | Element to anchor to when you place the popover from JS |
| `reposition()` | method | Run placement again after the anchor moves, for example after a layout switch |

`arrow` centers the wedge on the panel edge by default. Set
`--vk-popover-arrow-x` (top and bottom placements) or
`--vk-popover-arrow-y` (left and right placements) to slide it along that
edge.

Anchored popovers (`anchorElement`, `anchor-rect`, or `anchor-x`/`anchor-y`)
call `showPopover()` on the host while open, so a transformed ancestor cannot
shift the panel. On close the host calls `hidePopover()` and drops the `popover`
attribute.
