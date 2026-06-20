# Avatar

## vk-avatar

Image or initials avatar with status badge.

```html
<vk-avatar src="photo.jpg" alt="User name"></vk-avatar>
<vk-avatar initials="JD" size="xl" status="online"></vk-avatar>
<vk-avatar size="lg" square></vk-avatar>
```

| Attribute | Default | Description |
|---|---|---|
| `src` | — | Image URL |
| `alt` | `avatar` | Alt text |
| `initials` | — | Initials fallback (1–2 chars) |
| `size` | `md` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl` |
| `square` | — | Square corners instead of round |
| `status` | — | `online`, `away`, `busy`, `offline` |

Slot: `badge` — custom badge override
