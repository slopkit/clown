# Clown

[![AI:X, written by AI](https://img.shields.io/badge/AI-EXECUTE-grey?style=flat&logoSize=auto&labelColor=13171f)](https://wito.dev/blog/my-ai-philosophy)

Clown (`@slopkit/ui`) is a library of `vk-*` web components for plain HTML pages, with no build step.

[![Clown: web components for static pages](https://clown.slopkit.dev/og-image.png)](https://clown.slopkit.dev/)

The components are Custom Elements with open shadow DOM, loaded as ES modules through an importmap. They come with light and dark design tokens, bundled themes, keyboard navigation and ARIA roles, plus charts (ECharts), diagrams (Mermaid) and maps (Leaflet).

## Use

Link the stylesheet, map `@slopkit/` to the hosted library, and import what the page uses:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css">
  <script type="importmap">
  { "imports": { "@slopkit/": "https://ui.slopkit.dev/" } }
  </script>
  <script type="module">
    import '@slopkit/forms/vk-button.js';
  </script>
</head>
<body>
  <vk-button variant="primary">Save</vk-button>
</body>
</html>
```

`import '@slopkit/vk-all.js'` loads every component, and `@slopkit/<category>.js` loads one category. To self-host, copy `packages/components/` and point the importmap at it.

With a bundler, install it from npm and import one component at a time ([package README](packages/components/README.md)):

```console
$ npm install @slopkit/ui
```

```js
import '@slopkit/ui/tokens.css';
import '@slopkit/ui/forms/vk-button.css';
import '@slopkit/ui/forms/vk-button.js';
```

## Develop

The library has no dependencies. Serve it with Node:

```console
$ node serve.js packages/components
```

The library is then at `http://localhost:8080/`. `node rebuild.js` regenerates everything derived from the `@vk-component` doc blocks: sidecars, themes, the docs catalog, the agent skills and the Topcoat wrappers.

## Documentation

- [Get started](https://clown.slopkit.dev/start/): loading the library, head order and avoiding a flash of unstyled content.
- [Component reference](https://clown.slopkit.dev/docs/): every component with a live demo, attributes, events and slots.
- [Theme editor](https://clown.slopkit.dev/theme-editor/): edit a theme against live components and export it.
- [docs/guide.md](docs/guide.md): repository layout, the docs site, the Topcoat crate, themes, build and deploy.

## Status

Pre-alpha.

## License

[EUPL-1.2](LICENSE)
