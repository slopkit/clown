---
title: Get started
description: Load Clown from ui.slopkit.dev, from npm or from your own copy, link the stylesheet so nothing flashes unstyled, and import only the components a page uses.
path: /start/
order: 1
toc:
  - label: Set up
    items: [load-the-library, link-the-stylesheet-first, head-order, import-components]
  - label: Reference
    items: [render-blocking, without-javascript, theme, chat-components, browser-support]
---

Clown ships as plain ES modules and one stylesheet. There is no build step: a page links the CSS, maps `@slopkit/` to where the library lives, and imports the components it uses.

## Load the library

### From ui.slopkit.dev

```html
<link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css">
<script type="importmap">
{
  "imports": {
    "@slopkit/": "https://ui.slopkit.dev/"
  }
}
</script>
```

### From npm

For a project with a bundler. The paths are the ones on ui.slopkit.dev, under `@slopkit/ui/`:

```sh
npm install @slopkit/ui
```

```js
import '@slopkit/ui/tokens.css';
import '@slopkit/ui/forms/vk-button.css';
import '@slopkit/ui/forms/vk-button.js';
```

`tokens.css` and one stylesheet per component replace `slopkit-ui.css`, which has the styles for all of them. A component brings the elements it renders itself, so one import is enough and adds only that component to the bundle: 2 kB gzipped or less for half of them, 3.7 kB for `vk-button`. Import the stylesheet of every tag you write in your markup. The [package README](https://www.npmjs.com/package/@slopkit/ui) covers themes, fonts and types.

### From your own copy

Copy `packages/components/` from the [repository](https://github.com/slopkit/clown), or the npm package, into your project and point the importmap at it:

```html
<script type="importmap">
{
  "imports": {
    "@slopkit/": "./path/to/slopkit-ui/packages/components/"
  }
}
</script>
```

Keep `slopkit-ui.css`, `fonts/` and `themes/` together with the same layout: the stylesheet finds the fonts by relative URL.

## Link the stylesheet first

Components load as ES modules, so the browser paints the page before the custom elements upgrade. Link the base stylesheet synchronously in `<head>`, before anything else:

```html
<head>
  <link rel="stylesheet" href="@slopkit/slopkit-ui.css">
  <!-- importmap and module imports after it -->
</head>
```

A `<link>` blocks rendering, so on the first paint:

1. The design tokens exist: background, text and border colours and fonts are right.
2. Components are cloaked by tier: content tags such as `vk-text` stay readable, while interactive controls and overlays stay hidden until their definitions load.

When the stylesheet is present, `vk-theme.js` sees it (through the `--vk-css` sentinel) and does not inject tokens at runtime. Without the link, the tokens are still injected at runtime, after a brief flash of unstyled content.

With the hosted importmap, link the hosted stylesheet: `https://ui.slopkit.dev/slopkit-ui.css`.

## Head order

The recommended order for any page:

```html
<head>
  <link rel="stylesheet" href="@slopkit/slopkit-ui.css">
  <script src="@slopkit/core/vk-breakpoints-init.js"></script>
  <script src="@slopkit/core/vk-theme-boot.js"></script>
  <script type="importmap">
  { "imports": { "@slopkit/": "./path/to/components/" } }
  </script>
  <!-- Import only what the page needs; these can load deferred -->
  <script type="module">
    import '@slopkit/layout.js';
    import '@slopkit/typography.js';
  </script>
</head>
```

The two classic scripts restore the saved theme and the breakpoint attributes before the first paint. Component modules can load deferred, because content tags stay readable under the tiered cloak.

## Import components

Everything, for prototypes:

```html
<script type="module">
  import '@slopkit/vk-all.js';
</script>
```

One category:

```html
<script type="module">
  import '@slopkit/forms.js';
  import '@slopkit/layout.js';
</script>
```

One component:

```html
<script type="module">
  import '@slopkit/forms/vk-button.js';
  import '@slopkit/layout/vk-container.js';
</script>
```

Each component page in the [docs](/docs/) shows all three lines for that component.

## Render-blocking

| Resource | `blocking="render"` | When |
|---|---|---|
| `slopkit-ui.css` | Always blocks (a stylesheet link) | Every page |
| `vk-breakpoints-init.js` | No | Every page, as a synchronous classic script |
| `vk-theme-boot.js` | No | Every page, as a synchronous classic script |
| `vk-all.js` | Optional | Full component galleries only; prefer category imports elsewhere |
| Category or component imports | No | The default, for a faster first paint |

## Without JavaScript

### Tiered cloak

- Content tags (`vk-text`, `vk-heading`, `vk-card`, layout containers and similar): slotted text stays visible before JavaScript runs.
- Interactive tags (buttons, inputs, tabs, charts and similar): hidden until defined.
- Form controls that wrap a native control (`<vk-input><input name="email"></vk-input>`, and the same for `vk-textarea`, `vk-select`, `vk-checkbox`, `vk-otp`, and `vk-button` around a `<button>` or `<a>`): stay visible with fallback styles, so a server-rendered `<form method="post">` posts without JavaScript. See [server-rendered forms](https://github.com/slopkit/clown/blob/main/docs/components/forms.md#server-rendered-forms-primary-path).
- Overlays (modal, drawer, toast and similar): `display: none` until defined.

### `html.no-js` and `<noscript>`

Set `class="no-js"` on `<html>` on the server to apply the same content-visible rules without JavaScript, and remove the class when your boot script runs.

To uncloak content without a server template:

```html
<noscript>
  <style>
    vk-text:not(:defined), vk-heading:not(:defined), vk-card:not(:defined),
    vk-alert:not(:defined), vk-link:not(:defined) {
      visibility: visible !important;
      display: block;
      color: var(--vk-color-text);
      font-family: var(--vk-font-family);
    }
  </style>
</noscript>
```

### CSS classes

`slopkit-ui.css` also has plain `.vk-*` classes, for pages that must look right without custom elements:

```html
<link rel="stylesheet" href="@slopkit/slopkit-ui.css">

<article class="vk-card">
  <header class="vk-card__header">
    <h2 class="vk-heading" data-level="2">Release notes</h2>
  </header>
  <div class="vk-card__body">
    <p class="vk-text">Body copy readable without JS.</p>
    <a class="vk-btn vk-btn--secondary" href="/docs/">Read docs</a>
  </div>
</article>

<!-- Optional: upgrade to components when JS loads -->
<script type="module">
  import '@slopkit/data-display/vk-card.js';
  import '@slopkit/forms/vk-button.js';
</script>
```

The classes are `.vk-text`, `.vk-heading` (with `data-level`), `.vk-btn` (with `--secondary`, `--ghost`, `--danger`, `--sm`, `--lg`), `.vk-card`, `.vk-badge`, `.vk-alert`, `.vk-stack`, `.vk-row` and `.vk-col`.

## Theme

The theme applies as soon as a component is imported. Light or dark follows `prefers-color-scheme`. To set it from script:

```html
<script type="module">
  import { setTheme } from '@slopkit/core/vk-theme.js';
  setTheme('dark');
  setTheme('light');
  setTheme('auto'); // back to the system preference
</script>
```

To change the look, override the CSS custom properties:

```css
:root {
  --vk-color-primary: #8b5cf6;
  --vk-font-family: 'Inter', system-ui, sans-serif;
  --vk-radius-md: 0.375rem;
}
```

[Themes](/docs/themes/) lists the tokens and the bundled palettes.

## Chat components

`@slopkit/chat` ships React components and custom elements, built and served at `/chat/`:

```html
<link rel="stylesheet" href="https://ui.slopkit.dev/chat/chat.css" />
<script type="importmap">
{
  "imports": {
    "@slopkit/chat": "https://ui.slopkit.dev/chat/elements.js",
    "@slopkit/chat/": "https://ui.slopkit.dev/chat/"
  }
}
</script>
<script type="module">
  import "@slopkit/chat"; // registers slopkit-chat-* elements
</script>
```

The [chat package README](https://github.com/slopkit/clown/blob/main/packages/chat/README.md) has the component API and the `ChatSource` contract.

## Browser support

- Chrome 80+
- Firefox 79+
- Safari 14.1+
- Edge 80+
