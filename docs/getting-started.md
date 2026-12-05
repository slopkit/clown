# Getting Started

## Installation

No package manager required. SlopKit UI ships as raw ES modules.
Choose your import method:

### Self-Hosted

Copy the `packages/components/` directory into your project, then point the importmap to it:

```html
<script type="importmap">
{
  "imports": {
    "@slopkit/": "./path/to/slopkit-ui/packages/components/"
  }
}
</script>
```

### Hosted

Import from the SlopKit UI site at [ui.slopkit.dev](https://ui.slopkit.dev):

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

### Chat components

`@slopkit/chat` ships React components and custom elements (built and served at `/chat/`):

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

See `packages/chat/README.md` for the component API and the `ChatSource` contract.

## Preventing FOUC (recommended)

Because components load as ES modules, the browser paints the page before the
custom elements upgrade. To avoid a flash of unstyled content, link the base
stylesheet **synchronously in `<head>`, before anything else**:

```html
<head>
  <link rel="stylesheet" href="@slopkit/slopkit-ui.css">
  <!-- ...importmap + module imports... -->
</head>
```

A `<link>` is render-blocking, so this guarantees two things on the very first
paint:

1. **Design tokens exist** — correct background, text, border colors and fonts.
2. **Components are tier-cloaked** — content-bearing `vk-*` tags stay readable
   (inherit tokens) while interactive controls and overlays stay hidden until
   their definitions upgrade.

When this stylesheet is present, `vk-theme.js` detects it (via the `--vk-css`
sentinel) and skips its runtime token injection — the stylesheet is the single
source of truth. If you omit the link, the tokens are still injected at runtime
as a zero-config fallback (with a brief FOUC).

> Using the hosted importmap above? Link the matching CSS:
> `https://ui.slopkit.dev/slopkit-ui.css`

## Minimal head setup

Recommended order for any page:

```html
<head>
  <link rel="stylesheet" href="@slopkit/slopkit-ui.css">
  <script src="@slopkit/core/vk-breakpoints-init.js"></script>
  <script src="@slopkit/core/vk-theme-boot.js"></script>
  <script type="importmap">
  { "imports": { "@slopkit/": "./path/to/components/" } }
  </script>
  <!-- Optional: render-block shared site chrome on demo/docs pages -->
  <script type="module" src="@slopkit/core/vk-site-chrome.js" blocking="render"></script>
  <!-- Defer component modules — import only what the page needs -->
  <script type="module">
    import '@slopkit/layout.js';
    import '@slopkit/typography.js';
  </script>
</head>
```

Classic scripts (`vk-breakpoints-init.js`, `vk-theme-boot.js`) replay persisted
theme and breakpoint attrs before first paint. Component modules can load
deferred; content tags remain readable via the tiered cloak.

## Render-blocking policy

| Script | `blocking="render"` | When |
|--------|---------------------|------|
| `slopkit-ui.css` | (link, always blocking) | Every page |
| `vk-breakpoints-init.js` | No | Every page (sync classic) |
| `vk-theme-boot.js` | No | Every page (sync classic) |
| `vk-site-chrome.js` | **Yes** | Demo, docs, theme editor — avoids header FOUC |
| `vk-all.js` | Optional | Full demo gallery only; prefer category imports elsewhere |
| Category / component imports | **No** | Default — faster first paint |

The demo page (`index.html`) render-blocks only `vk-site-chrome.js`; the full
catalog loads at end of body (tier-2 cloak hides interactive tags until then).
Docs load category barrels lazily per route. Pair `blocking="render"` on chrome
with `@view-transition` (in `slopkit-ui.css`) and the shared header’s
`view-transition-name` for stable cross-page navigation in supporting browsers.

## No-JS and progressive enhancement

### Tiered cloak

- **Content tags** (`vk-text`, `vk-heading`, `vk-card`, layout containers, …):
  slotted text stays visible when JS has not run.
- **Interactive tags** (buttons, inputs, tabs, charts, …): hidden until defined.
- **Form controls wrapping a native control** (`<vk-input><input name="email"></vk-input>`,
  same for `vk-textarea`, `vk-select`, `vk-checkbox`, `vk-otp`, and `vk-button`
  around a `<button>` / `<a>`): stay visible with fallback styles, so a
  server-rendered `<form method="post">` works and posts without JS. See
  [Server-rendered forms](components/forms.md#server-rendered-forms-primary-path).
- **Overlays** (modal, drawer, toast, …): `display: none` until defined.

### `html.no-js` and `<noscript>`

Set `class="no-js"` on `<html>` server-side to apply the same content-visible
rules without JavaScript. Remove the class when your boot script runs.

For guaranteed uncloaking without server templates:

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

### CSS static primitives

Use optional `.vk-*` classes from `slopkit-ui.css` for pages that must look
on-brand without custom elements:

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

<!-- Optional: enhance with components when JS loads -->
<script type="module">
  import '@slopkit/data-display/vk-card.js';
  import '@slopkit/forms/vk-button.js';
</script>
```

Available primitives include `.vk-text`, `.vk-heading` (+ `data-level`),
`.vk-btn` (+ `--secondary`, `--ghost`, `--danger`, `--sm`, `--lg`), `.vk-card`,
`.vk-badge`, `.vk-alert`, `.vk-stack`, `.vk-row`, and `.vk-col`.

## Usage

### Import Everything (demo / prototyping)

```html
<!-- Optional render-blocking on full gallery pages only -->
<script type="module" src="@slopkit/vk-all.js" blocking="render"></script>
```

Or deferred (faster first paint; brief upgrade flash on interactive widgets):

```html
<script type="module">
  import '@slopkit/vk-all.js';
</script>
```

### Import a Single Component

```html
<script type="module">
  import '@slopkit/forms/vk-button.js';
  import '@slopkit/layout/vk-container.js';
</script>
```

### Import a Category

```html
<script type="module">
  import '@slopkit/forms.js';
  import '@slopkit/layout.js';
</script>
```

## Theme

The theme system activates automatically on import.
Light or dark mode is detected from `prefers-color-scheme`.

Override the theme:

```html
<script type="module">
  import { setTheme } from '@slopkit/core/vk-theme.js';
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
