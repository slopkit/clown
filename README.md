# Viber Kit

A toolkit for creating static HTML pages with AI.
Web components (Custom Elements v1), vanilla CSS/JS, no build step.

## Features

- **Web Components** — autonomous custom elements with Shadow DOM encapsulation
- **No Build Step** — raw ES modules loaded via importmap
- **Granular Imports** — import everything or a single component
- **Granular CDN** — works from any CDN (jsDelivr, unpkg) or self-hosted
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
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@viber-kit/components/viber-kit.css">

  <script type="importmap">
  {
    "imports": {
      "@viber-kit/": "https://cdn.jsdelivr.net/npm/@viber-kit/components/"
    }
  }
  </script>
</head>
<body>
  <script type="module">
    import '@viber-kit/vk-all.js';
  </script>
</body>
</html>
```

Or self-hosted:

```html
<script type="importmap">
{
  "imports": {
    "@viber-kit/": "./packages/components/"
  }
}
</script>
```

## Project Structure

```
viber-kit/
├── packages/components/   Web component library
├── editor/                Agentic page editor
├── .cursor/skills/        AI agent skillsets (viber-kit)
├── git-integration/       GitLab integration
├── cursor-bridge/         Remote agent session bridge
└── docs/                  Documentation
```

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

MIT
