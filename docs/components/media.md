# Media Components

## vk-icon

Icon component using SVG sprite (default) or custom SVG via slot.

```html
<!-- Sprite mode (monochrome) -->
<vk-icon name="search" size="24"></vk-icon>
<vk-icon name="moon" size="32" style="color: var(--vk-color-primary)"></vk-icon>

<!-- Custom SVG via slot (multi-color / complex icons) -->
<vk-icon size="48">
  <svg viewBox="0 0 24 24" fill="none">
    <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#3b82f6"/>
    <path d="M2 17l10 5 10-5" stroke="#3b82f6" stroke-width="2"/>
  </svg>
</vk-icon>
```

| Attribute | Default | Description |
|---|---|---|
| `name` | — | Icon name from built-in set |
| `size` | `24` | Icon size in pixels |

Built-in icons: `search`, `menu`, `close`, `arrow_up`, `arrow_down`, `arrow_left`, `arrow_right`, `chevron_up`, `chevron_down`, `chevron_left`, `chevron_right`, `plus`, `minus`, `check`, `edit`, `trash`, `external`, `mail`, `alert_circle`, `info`, `sun`, `moon`, `home`, `user`, `settings`, `download`, `upload`, `more_h`, `more_v`, `spinner`

## vk-image

Responsive image with lazy loading, aspect ratio, and fallback.

```html
<vk-image src="photo.jpg" alt="Description" ratio="16/9" lazy></vk-image>
<vk-image src="banner.png" fit="contain">
  <span slot="placeholder">Custom placeholder</span>
</vk-image>
```

| Attribute | Default | Description |
|---|---|---|
| `src` | — | Image URL |
| `alt` | — | Alt text |
| `ratio` | — | Aspect ratio (e.g., `16/9`, `4/3`, `1`) |
| `fit` | `cover` | Object-fit: `cover`, `contain`, `fill` |
| `lazy` | — | Enables native lazy loading |

Slot: `placeholder` — custom content while image loads
