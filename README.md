# SlopKit UI

A toolkit for creating static HTML pages with AI.
Web components (Custom Elements v1), vanilla CSS/JS, no build step.

## Features

- **Web Components** — autonomous custom elements with Shadow DOM encapsulation
- **No Build Step** — raw ES modules loaded via importmap
- **Granular Imports** — import everything or a single component
- **Hosted ESM** — import from [ui.slopkit.dev](https://ui.slopkit.dev) or self-host
- **Theme System** — CSS custom properties, light/dark mode, full customization
- **Container Queries** — responsive by default
- **Accessible** — ARIA, keyboard navigation, focus management
- **Charts** — Apache ECharts wrapper web component
- **Icons** — SVG sprite + custom SVG via slot

## Dev Server

```bash
node serve.js packages/components
# → http://localhost:8080/
```

Zero dependencies — uses only Node built-in `http` + `fs`.
Works on Linux, macOS, and Windows.

## Quick Start

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Link first to prevent FOUC: provides tokens + cloaks components
       until they upgrade. See docs/getting-started.md. -->
  <link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css">

  <script type="importmap">
  {
    "imports": {
      "@slopkit/": "https://ui.slopkit.dev/"
    }
  }
  </script>
</head>
<body>
  <script type="module">
    import '@slopkit/vk-all.js';
  </script>
</body>
</html>
```

Or self-hosted:

```html
<script type="importmap">
{
  "imports": {
    "@slopkit/": "./packages/components/"
  }
}
</script>
```

## Rust (Topcoat)

`packages/topcoat` is the `slopkit-ui` crate for [Topcoat](https://github.com/tokio-rs/topcoat) apps: a
`topcoat ui` registry of typed `#[component]` wrappers for every `vk-*` tag, the palettes as
registry themes, and a `head()` component that serves the library from the app through
Topcoat's asset bundler (no CDN at runtime).

```toml
slopkit-ui = { git = "https://gitlab.techtailors.net/slopkit/ui.git" }
```

```sh
topcoat ui add vk_button vk_input --registry slopkit-ui
```

`node rebuild.js` regenerates the wrappers from the `@vk-component` doc blocks. See
[packages/topcoat/README.md](packages/topcoat/README.md).

## Themes

Every palette in the header picker and the theme editor is a preset in
`THEME_PRESETS` (`packages/components/core/vk-theme-editor.js`). `node rebuild.js`
writes each one as a stylesheet, `packages/components/themes/{id}.css`. To pin a
theme without the picker, link it after the base stylesheet:

```html
<link rel="stylesheet" href="@slopkit/slopkit-ui.css">
<link rel="stylesheet" href="@slopkit/themes/community.css">
```

Color mode follows `prefers-color-scheme` unless `<html data-vk-theme="dark|light">`
is set. **Community** is dark-first, so set `data-vk-theme="dark"` to make dark the default.
Its light mode uses the inverse values, so the mode toggle still works.

### Bundled fonts

`slopkit-ui.css` declares `@font-face` rules for **Schibsted Grotesk** and
**JetBrains Mono**. The fonts are served from `packages/components/fonts/`
(variable woff2, Latin and Latin Extended, roman and italic, SIL OFL 1.1; the
licences are next to the files). The URLs are relative to the stylesheet, so to
bundle the library, copy `slopkit-ui.css`, `fonts/` and `themes/` together with
the same layout. No font CDN is called at runtime. A face downloads only when
the active theme's font stack names it. If you skip the stylesheet and use only
the JS fallback, `core/vk-theme.js` injects the same faces with URLs resolved
from its own module URL.

### Theme-level tokens

- `--vk-font-weight-heading` sets the heading weight (defaults to `--vk-font-weight-bold`)
- `--vk-tracking-tight` sets display tracking
- `--vk-chart-1` … `--vk-chart-6` set chart series colors (they fall back to the brand and status tokens)

## Project Structure

```
slopkit-ui/
├── packages/components/   Web component library
├── packages/topcoat/      slopkit-ui Rust crate (Topcoat registry + head())
├── .cursor/skills/        AI agent skillsets (slopkit-ui)
└── docs/                  Documentation
```

Page editor, GitLab integration, and Cursor bridge → [viber-review](https://gitlab.techtailors.net/dev-agency/viber-review)

## Components

| Category | Components |
|---|---|
| Layout | Container, Row, Col, Stack |
| Typography | Text, Heading, Code, Blockquote |
| Data Display | Card, Table, Accordion, Carousel, List |
| Feedback | Alert, Badge, Progress, Spinner, Toast, Tooltip |
| Overlay | Modal, Drawer, Popover |
| Navigation | Tabs, Navbar, Breadcrumb, Pagination |
| Forms | Button, Input, Select, Checkbox, Radio, Switch, Form |
| Media | Icon, Image |
| Charts | Chart (ECharts) |
| Editor | Editable |

## License

[EUPL-1.2](LICENSE)
