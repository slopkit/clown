# Calendar

## vk-calendar

Date picker / calendar widget with single date and range selection.

```html
<vk-calendar></vk-calendar>
<vk-calendar value="2025-06-15"></vk-calendar>
<vk-calendar range value="2025-06-01,2025-06-15" min="2025-01-01" max="2025-12-31"></vk-calendar>
```

| Attribute | Description |
|---|---|
| `value` | Date string `YYYY-MM-DD` or range `YYYY-MM-DD,YYYY-MM-DD` |
| `range` | Enable date range selection |
| `min` | Minimum selectable date |
| `max` | Maximum selectable date |

Events: `vk-change` with `{ value }` detail

Click once for single date. For range: click start, then click end.
Navigates months via prev/next buttons.
