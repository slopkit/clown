# Stat

## vk-stat

Display numerical data with title, value, description, and trend indicator.

```html
<vk-stat title="Total Revenue" value="$45,200" description="+12.5% from last month" trend="+12.5%" variant="elevated">
  <vk-icon name="dollar" size="20" slot="icon"></vk-icon>
</vk-stat>
```

| Attribute | Description |
|---|---|
| `title` | Stat label |
| `value` | Primary value display |
| `description` | Secondary text |
| `trend` | Trend with up/down arrow (prefix +/↑ or ↓ for direction) |
| `variant` | `outlined` or `elevated` |

Slot: `icon` — custom icon/avatar in the top-right corner
