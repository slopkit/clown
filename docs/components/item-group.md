# Item Group

## vk-item-group

Groups child elements removing spacing between them (button groups, input groups).

```html
<vk-item-group>
  <vk-button variant="secondary">Left</vk-button>
  <vk-button variant="secondary">Center</vk-button>
  <vk-button variant="secondary">Right</vk-button>
</vk-item-group>

<vk-item-group direction="vertical">
  <vk-button variant="secondary">Top</vk-button>
  <vk-button variant="secondary">Middle</vk-button>
  <vk-button variant="secondary">Bottom</vk-button>
</vk-item-group>
```

| Attribute | Default | Description |
|---|---|---|
| `direction` | `horizontal` | `horizontal`, `vertical` |

First child gets rounded left/top corners. Last gets rounded right/bottom corners.
Overlapping borders are merged via negative margins.
Focus-within elevates the focused element.
