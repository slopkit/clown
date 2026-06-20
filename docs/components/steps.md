# Steps

## vk-steps

Step/progress indicator with completed, active, and pending states.

```html
<vk-steps labels="Cart,Shipping,Payment,Confirm" current="1"></vk-steps>
<vk-steps labels="Plan,Build,Launch" orientation="vertical" size="sm"></vk-steps>
```

| Attribute | Default | Description |
|---|---|---|
| `labels` | — | Comma-separated step labels |
| `current` | `0` | Current step index (0-based) |
| `orientation` | `horizontal` | `horizontal`, `vertical` |
| `size` | `md` | `sm`, `md` |
