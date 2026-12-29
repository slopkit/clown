---
title: Themes
description: Every Clown component reads its colours, type, spacing and corners from CSS custom properties. Override them at :root, or link one of the bundled themes.
path: /docs/themes/
order: 2
---

## Tokens

Components read `var(--vk-*)` tokens. `slopkit-ui.css` defines all of them, for light and dark. The ones you change most often:

```css
:root {
  /* Colour */
  --vk-color-primary: …;
  --vk-color-primary-hover: …;
  --vk-color-surface: …;
  --vk-color-surface-alt: …;
  --vk-color-surface-sunken: …;
  --vk-color-text: …;
  --vk-color-text-secondary: …;
  --vk-color-text-muted: …;
  --vk-color-border: …;
  --vk-color-border-strong: …;
  --vk-color-success: …;
  --vk-color-warning: …;
  --vk-color-danger: …;
  --vk-color-info: …;
  --vk-color-overlay: …;

  /* Type */
  --vk-font-family: …;
  --vk-font-display: …;
  --vk-font-mono: …;

  /* Spacing, xs to 2xl */
  --vk-spacing-md: …;

  /* Corners */
  --vk-radius-sm: …;
  --vk-radius-md: …;
  --vk-radius-lg: …;
  --vk-radius-full: …;
}
```

Theme-level tokens:

- `--vk-font-weight-heading` sets the heading weight (defaults to `--vk-font-weight-bold`).
- `--vk-color-primary-text` is the primary colour as text or a thin line. Set it when the primary only reads as a fill; unset, components mix the primary with the text colour.
- `--vk-state-active`, `--vk-state-waiting` and `--vk-state-queued` colour what works, what waits for a person and what waits in a queue, in `vk-time-bar`, `vk-flow` and `vk-question`. Text on the first two is `--vk-state-active-text` and `--vk-state-waiting-text`; the queue is hatched with `--vk-state-queued-soft`. Unset, they are the secondary text colour, the primary and the warning colour.
- `--vk-tracking-tight` sets display tracking.
- `--vk-chart-1` to `--vk-chart-6` set chart series colours. They fall back to the brand and status tokens.
- `--vk-breakpoint-*` set the breakpoints that components and `vk-breakpoints-init.js` use.

## Override tokens

Override any token at `:root`, after `slopkit-ui.css`:

```css
:root {
  --vk-color-primary: #8b5cf6;
  --vk-color-primary-hover: #7c3aed;
  --vk-font-family: 'Inter', system-ui, sans-serif;
  --vk-radius-md: 0.375rem;
}
```

The [theme editor](/theme-editor/) edits these tokens against a live page of components and exports the result as CSS or JSON.

## Bundled themes

Every palette in the theme editor is also a stylesheet at `themes/<name>.css`. To pin one, link it after the base stylesheet:

```html
<link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css">
<link rel="stylesheet" href="https://ui.slopkit.dev/themes/community.css">
```

The themes are `agency`, `amber`, `analytics`, `community`, `cram`, `decoy`, `forest`, `hunt`, `indigo`, `jetlag`, `ocean`, `pillow`, `pot`, `rig`, `rose`, `slate`, `slopkit`, `stalker` and `white`. The presets live in `THEME_PRESETS` in `core/vk-theme-presets.js`, and `node rebuild.js` writes the stylesheets from them.

Community is dark-first: set `data-vk-theme="dark"` on `<html>` to make dark the default. Its light mode uses the inverse values, so a mode toggle still works.

## Dark mode

Dark mode follows `prefers-color-scheme`. To set it from script:

```js
import { setTheme, getTheme } from '@slopkit/core/vk-theme.js';

setTheme('dark');   // force dark
setTheme('light');  // force light
setTheme('auto');   // follow the system preference
```

Or with an attribute:

```html
<html data-vk-theme="dark">
```

## Fonts

`slopkit-ui.css` declares `@font-face` rules for Schibsted Grotesk and JetBrains Mono. The files are served from `fonts/` next to the stylesheet: variable woff2, Latin and Latin Extended, roman and italic, under the SIL Open Font License 1.1 (the licences are next to the files). A face downloads only when the active theme's font stack names it, and no font CDN is called.

The URLs are relative to the stylesheet, so to self-host, copy `slopkit-ui.css`, `fonts/` and `themes/` together with the same layout. Without the stylesheet, `core/vk-theme.js` injects the same faces with URLs resolved from its own module URL.
