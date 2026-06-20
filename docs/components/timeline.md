# Timeline

## vk-timeline

Vertical or horizontal timeline with items and connectors.

```html
<vk-timeline orientation="vertical" variant="filled">
  <div time="2024-01" title="Release v1.0" desc="Initial release"></div>
  <div time="2024-06" title="Release v2.0" desc="Major update"></div>
  <div time="2024-12" title="Release v3.0" desc="Final version"></div>
</vk-timeline>
```

| Attribute | Default | Values |
|---|---|---|
| `orientation` | `vertical` | `vertical`, `horizontal` |
| `variant` | `outline` | `outline`, `filled` |
| `size` | `md` | `sm`, `md` |

Child attributes: `time`, `title`, `desc`
Slot per item: dot content (icon override)
