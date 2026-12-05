# Feedback Components

## vk-alert

Contextual alert banner with dismiss option.

```html
<vk-alert variant="success">Operation completed successfully.</vk-alert>
<vk-alert variant="danger" dismissible>Error occurred. <strong>Try again.</strong></vk-alert>
```

| Attribute | Values | Description |
|---|---|---|
| `variant` | `info`, `success`, `warning`, `danger` | Context color |
| `dismissible` | — | Show close button |

Events: `vk-dismiss`

## vk-badge

Inline label/pill for counts or status.

```html
<vk-badge variant="primary">New</vk-badge>
<vk-badge variant="danger" size="lg">3</vk-badge>
```

Lead the label with an icon for a status. `muted` is quiet and dashed.

```html
<vk-badge variant="neutral" icon="lightbulb">Open</vk-badge>
<vk-badge variant="primary" icon="map">On roadmap</vk-badge>
<vk-badge variant="success" icon="rocket">Shipped</vk-badge>
<vk-badge variant="muted" icon="copy">Duplicate</vk-badge>
<vk-badge variant="danger" icon="ban">Rejected</vk-badge>
```

| Attribute | Values | Description |
|---|---|---|
| `variant` | `primary`, `success`, `warning`, `danger`, `info`, `neutral`, `muted` | Color |
| `size` | `sm`, `md`, `lg` | Size |
| `icon` | icon name | Leading `vk-icon` (or use the `icon` slot) |
| `solid` | boolean | Solid background |
| `dot` | boolean | Leading dot |

## vk-progress

Progress bar with determinate and indeterminate modes.

```html
<vk-progress value="60" label="Uploading"></vk-progress>
<vk-progress indeterminate></vk-progress>
```

| Attribute | Values | Description |
|---|---|---|
| `value` | number | Current value |
| `max` | 100 | Maximum value |
| `variant` | `primary`, `success`, `warning`, `danger` | Color |
| `size` | `sm`, `md`, `lg` | Bar height |
| `indeterminate` | — | Animated (no value) |
| `label` | string | Shows label with percentage |

## vk-spinner

Loading spinner indicator.

```html
<vk-spinner size="lg"></vk-spinner>
<vk-spinner color="success"></vk-spinner>
```

| Attribute | Values | Description |
|---|---|---|
| `size` | `sm`, `md`, `lg`, `xl` | Spinner diameter |
| `color` | `primary`, `success`, `warning`, `danger` | Spinner accent |
| `overlay` | — | Fixed fullscreen overlay |

## vk-toast

Programmatic notification toasts.

```html
<vk-toast id="toast" position="top-right"></vk-toast>
<script>
  document.getElementById('toast').show('File saved!', { duration: 3000 });
  document.getElementById('toast').show('Warning!', { duration: 5000, variant: 'warning' });
</script>
```

| Attribute | Values | Description |
|---|---|---|
| `position` | `top-right`, `top-left`, `bottom-right`, `bottom-left`, `top-center`, `bottom-center` | Placement |

Events: `vk-show` with `{ message }` detail. `vk-dismiss`

## vk-tooltip

Tooltip on hover, wrapping any element.

```html
<vk-tooltip label="Click to save" position="bottom">
  <button>Save</button>
</vk-tooltip>
```

| Attribute | Values | Description |
|---|---|---|
| `label`/`text` | string | Tooltip content |
| `position` | `top`, `bottom`, `left`, `right` | Placement |
| `size` | `sm`, `md`, `lg` | Size |
