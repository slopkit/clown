# Date Components

## vk-calendar

Single date picker with keyboard navigation. See [calendar.md](calendar.md) for the full attribute list.

## vk-date-range

Range picker built on `vk-calendar`: click a start date, then an end date.

```html
<vk-date-range label="Period" start="2026-01-01" end="2026-06-30"></vk-date-range>
```

| Attribute | Description |
|---|---|
| `start` | ISO start date (`YYYY-MM-DD`) |
| `end` | ISO end date (`YYYY-MM-DD`) |
| `label` | Visible label |
| `min` | Earliest selectable date |
| `max` | Latest selectable date |

Event: `vk-change` with `{ start, end }` detail. Listener:

```html
<script>
  document.querySelector('vk-date-range')
    .addEventListener('vk-change', (e) => console.log(e.detail.start, e.detail.end));
</script>
```

## vk-heatmap

GitHub-style yearly activity heatmap with selectable days and months.

```html
<vk-heatmap
  year="2026"
  selected-month="6"
  data='[{"month":6,"day":20,"count":12},{"month":6,"day":21,"count":4}]'
></vk-heatmap>
```

| Attribute | Default | Description |
|---|---|---|
| `year` | current | Year to render |
| `data` | — | JSON array of `{ month: 1-12, day: 1-31, count }` |
| `selected-month` | — | Highlighted month (1-12) |
| `selected-day` | — | Highlighted day (1-31) |

Events:

| Event | Detail |
|---|---|
| `vk-select` | `{ year, month, day?, count? }` — a day or month was selected |
| `vk-year-change` | `{ year }` — the user moved to another year |
