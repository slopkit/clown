# Charts

## vk-chart

Apache ECharts wrapper web component.

ECharts is loaded from CDN automatically on first use.

```html
<vk-chart
  type="bar"
  height="300"
  data='{"labels":["Jan","Feb","Mar","Apr"],"datasets":[{"label":"Sales","values":[30,45,25,60]}]}'
></vk-chart>
```

### Chart Types

| type | Description |
|---|---|
| `bar` | Vertical bar chart |
| `line` | Line chart |
| `area` | Area chart (filled) |
| `pie` | Donut pie chart |
| `scatter` | Scatter plot |

### Attributes

| Attribute | Default | Description |
|---|---|---|
| `type` | `bar` | Chart type |
| `data` | `{}` | JSON data object with `labels` and `datasets` |
| `options` | — | Additional ECharts option overrides (JSON) |
| `theme` | `auto` | `light`, `dark`, or `auto` (follows system) |
| `height` | `300` | Chart height in pixels |

### Data Format

```json
{
  "labels": ["Q1", "Q2", "Q3", "Q4"],
  "datasets": [
    {
      "label": "Revenue",
      "values": [100, 200, 150, 300],
      "color": "#3b82f6",
      "smooth": true
    },
    {
      "label": "Costs",
      "values": [80, 120, 100, 180]
    }
  ]
}
```

### Custom Options

```html
<vk-chart type="line" height="400"
  data='{"labels":["Mon","Tue","Wed"],"datasets":[{"label":"Visitors","values":[1200,900,1500]}]}'
  options='{"yAxis":{"type":"value","name":"Users"},"grid":{"left":"10%"}}'>
</vk-chart>
```

## vk-radar

Radar chart for comparing one or more series across shared axes. ECharts is
loaded from CDN automatically on first use.

```html
<vk-radar
  height="320"
  data='{
    "axes": ["Safety", "Coverage", "Formatting"],
    "series": [
      { "label": "protector", "values": [90, 72, 98] },
      { "label": "deno", "values": [64, 81, 88] }
    ]
  }'
></vk-radar>
```

### Attributes

| Attribute | Default | Description |
|---|---|---|
| `data` | `{}` | JSON data object with `axes` and `series` |
| `options` | — | Additional ECharts option overrides (JSON) |
| `theme` | `auto` | `light`, `dark`, or `auto` (follows system) |
| `height` | `320` | Chart height in pixels |

### Data Format

An axis is a string, or `{ "name", "max" }`. When `max` is omitted the chart
scales that axis to the largest value across the series (minimum `1`).

```json
{
  "axes": ["Safety", { "name": "Coverage", "max": 100 }],
  "series": [
    { "label": "protector", "values": [90, 72] },
    { "label": "deno", "values": [64, 81] }
  ]
}
```
