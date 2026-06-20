# Getting Started

## Installation

No package manager required. Viber Kit ships as raw ES modules.
Choose your import method:

### Self-Hosted

Copy the `packages/components/` directory into your project, then point the importmap to it:

```html
<script type="importmap">
{
  "imports": {
    "@viber-kit/": "./path/to/viber-kit/packages/components/"
  }
}
</script>
```

### CDN

Point to any CDN. Example with jsDelivr:

```html
<script type="importmap">
{
  "imports": {
    "@viber-kit/": "https://cdn.jsdelivr.net/npm/@viber-kit/components/"
  }
}
</script>
```

## Preventing FOUC (recommended)

Because components load as ES modules, the browser paints the page before the
custom elements upgrade. To avoid a flash of unstyled content, link the base
stylesheet **synchronously in `<head>`, before anything else**:

```html
<head>
  <link rel="stylesheet" href="@viber-kit/viber-kit.css">
  <!-- ...importmap + module imports... -->
</head>
```

A `<link>` is render-blocking, so this guarantees two things on the very first
paint:

1. **Design tokens exist** — correct background, text, border colors and fonts.
2. **Components are cloaked** — a `:not(:defined)` rule hides each `vk-*`
   element until its definition upgrades, so raw unstyled markup never flashes.

When this stylesheet is present, `vk-theme.js` detects it (via the `--vk-css`
sentinel) and skips its runtime token injection — the stylesheet is the single
source of truth. If you omit the link, the tokens are still injected at runtime
as a zero-config fallback (with a brief FOUC).

> Using the CDN importmap above? Link the matching CSS:
> `https://cdn.jsdelivr.net/npm/@viber-kit/components/viber-kit.css`

## Usage

### Import Everything

```html
<script type="module">
  import '@viber-kit/vk-all.js';
</script>
```

### Import a Single Component

```html
<script type="module">
  import '@viber-kit/forms/vk-button.js';
  import '@viber-kit/layout/vk-container.js';
</script>
```

### Import a Category

```html
<script type="module">
  import '@viber-kit/forms/vk-all.js';
  import '@viber-kit/layout/vk-all.js';
</script>
```

## Theme

The theme system activates automatically on import.
Light or dark mode is detected from `prefers-color-scheme`.

Override the theme:

```html
<script type="module">
  import { setTheme } from '@viber-kit/core/vk-theme.js';
  setTheme('dark');
  setTheme('light');
  setTheme('auto'); // back to system preference
</script>
```

Customize tokens by overriding CSS custom properties:

```css
:root {
  --vk-color-primary: #8b5cf6;
  --vk-font-family: 'Inter', system-ui, sans-serif;
  --vk-radius-md: 0.375rem;
}
```

## Browser Support

- Chrome 80+
- Firefox 79+
- Safari 14.1+
- Edge 80+
