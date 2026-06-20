# Rating

## vk-rating

Interactive star rating with half-star support.

```html
<vk-rating value="3.5" max="5"></vk-rating>
<vk-rating value="4" readonly show-value></vk-rating>
<vk-rating size="lg"></vk-rating>
```

| Attribute | Default | Description |
|---|---|---|
| `value` | `0` | Current rating |
| `max` | `5` | Maximum stars |
| `size` | `md` | `sm`, `md`, `lg`, `xl` |
| `readonly` | — | Disable interaction |
| `show-value` | — | Display numeric value |

Events: `vk-change` with `{ value }` detail

Click left half for half-star, right half for full star.
