# Dashboards

Dashboard layouts built from a CSS grid container and tiles that span grid columns.

## vk-dashboard

CSS grid container for dashboard layouts. Tiles are slotted directly into it.

```html
<vk-dashboard columns="12" gap="sm">
  <vk-dashboard-tile span="4"><vk-card>Requests</vk-card></vk-dashboard-tile>
  <vk-dashboard-tile span="4"><vk-card>Latency</vk-card></vk-dashboard-tile>
  <vk-dashboard-tile span="4"><vk-card>Errors</vk-card></vk-dashboard-tile>
</vk-dashboard>
```

| Attribute | Default | Description |
|---|---|---|
| `columns` | `12` | Grid column count |
| `gap` | — | `none`, `xs`, `sm`, `md`, `lg` |

Slot: default — dashboard tiles.

## vk-dashboard-tile

Grid tile for `vk-dashboard`. Controls how many columns the tile spans.

```html
<vk-dashboard-tile span="4"><vk-card>...</vk-card></vk-dashboard-tile>
```

| Attribute | Default | Description |
|---|---|---|
| `span` | `1` | Columns to span |

Slot: default — tile content, typically a `vk-card`.

## Combining with metrics

A tile holds any content. `vk-metric-row` builds a row of KPI stats from a JSON
`stats` attribute; pass `columns` to fix the number of columns.

```html
<vk-dashboard columns="12" gap="md">
  <vk-dashboard-tile span="6">
    <vk-metric-row
      columns="2"
      stats='[{"title":"Uptime","value":"99.98%"},{"title":"p95","value":"240 ms"}]'
    ></vk-metric-row>
  </vk-dashboard-tile>
</vk-dashboard>
```
