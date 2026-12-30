# Clown guide

Web components for static pages. Clown (`@slopkit/ui`) is a library of
`vk-*` custom elements for plain HTML: link one stylesheet, map one import,
and write tags. Pre-alpha.

- Docs and component reference: https://clown.slopkit.dev
- Hosted library: https://ui.slopkit.dev (the same deployment)

## What it is

- Custom Elements v1 with open shadow DOM, vanilla CSS and JS, no build step
- ES modules loaded through an importmap: everything, one category, or one component
- Design tokens as CSS custom properties, light and dark, with bundled themes
- Container queries for responsive layout
- ARIA roles, keyboard navigation and focus management in the components
- Charts through Apache ECharts, diagrams through Mermaid, maps through Leaflet

## Repository

| Path | What |
|---|---|
| `packages/components/` | The library. Served from the site root: `/slopkit-ui.css`, `/themes/<name>.css`, `/fonts/*`, `/core/*.js`, `/vendor/*`, `/<category>.js`, `/<category>/vk-*.js` |
| `packages/chat/` | `@slopkit/chat`, built to `/chat/` |
| `packages/topcoat/` | The `slopkit-ui` Rust crate for Topcoat apps |
| `apps/docs/` | The docs site (Astro, `@slopkit/brand`): every HTML page on clown.slopkit.dev |
| `.agents/skills/slopkit-ui/` | Agent skills, one file per category and component |
| `docs/components/` | Longer notes on some components |

`node rebuild.js` regenerates everything derived from the `@vk-component`
doc blocks in source: component sidecars, theme stylesheets, the docs catalog
(`packages/components/docs/docs-data.js`), the agent skills and the Topcoat
wrappers.

## Develop

The library has no dependencies. Serve it:

```bash
node serve.js packages/components
# → http://localhost:8080/
```

The docs site reads the catalog from `packages/components/docs/` at build
time and loads the components from the library origin. Point it at the dev
server:

```bash
cd apps/docs
bun install
PUBLIC_SLOPKIT_UI_ORIGIN=http://localhost:8080 bun run dev
```

In the `landing-pages` pot stack, `@slopkit/brand` is linked from the
thread's `site` checkout instead of the package registry.

After a change to the share card or favicon, rebuild the committed images in
`apps/docs/public/`:

```bash
cd apps/docs && bun run build && nix shell nixpkgs#chromium -c bun run og
```

## Build and deploy

`Dockerfile` builds the library, the chat package and the docs site, then
`ci/build-site.mjs` merges them into one nginx root: library files keep their
paths, and the build fails if a docs file would replace one. The published
`/vk-all.js` is a bundle of the component files that imports `/core/*` from its
usual address, so a page may load single files next to it. SlopKit Push
deploys it (`deploy.nix`) to ui.slopkit.dev and clown.slopkit.dev.

To assemble the same `public/` without Docker:

```bash
node rebuild.js
(cd packages/chat && npm ci && npm run build)
(cd apps/docs && bun install && bun run build)
node ci/build-site.mjs && node ci/verify-chat-site.mjs && node ci/verify-site.mjs && node ci/verify-vk-all.mjs
```

## npm package

`ci/build-npm.mjs` assembles `@slopkit/ui` in `npm/`: the library files at the
paths they have on ui.slopkit.dev, `tokens.css`, `fonts.css` and one stylesheet
per component cut from `slopkit-ui.css`, and types from the JSDoc in source.
`ci/verify-npm.mjs` then bundles each component on its own. It fails when one
renders a `vk-*` tag it does not import, pulls in a whole category or the theme
editor, or grows past its size limit; raise a limit there only on purpose.

```bash
(cd packages/chat && npm ci)
node ci/build-npm.mjs && node ci/verify-npm.mjs
```

To release, raise `version` in `packages/components/package.json`, name the
version in `CHANGELOG.md`, merge, and start the manual `publish:npm` job on that
`main` pipeline. It skips a version npmjs.org already has. Every merge to `main`
also publishes a `-dev` build to the GitLab registry.

`ci/build-npm-chat.mjs` does the same for `@slopkit/chat` in `npm-chat/`, and
checks it. It is another build than the one on ui.slopkit.dev: React, Shiki and
Pierre's packages stay imports instead of being bundled. Its version is in
`packages/chat/package.json`, and its release job is `publish:npm-chat`.

## Quick start

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Link first to prevent FOUC: provides tokens + cloaks components
       until they upgrade. See https://clown.slopkit.dev/start/ -->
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
[packages/topcoat/README.md](../packages/topcoat/README.md).

## Themes

Every palette in the theme editor is a preset in `THEME_PRESETS`
(`packages/components/core/vk-theme-presets.js`), and `node rebuild.js` writes
each one to `packages/components/themes/<id>.css`. Link one after the base
stylesheet:

```html
<link rel="stylesheet" href="https://ui.slopkit.dev/slopkit-ui.css">
<link rel="stylesheet" href="https://ui.slopkit.dev/themes/community.css">
```

[Themes](https://clown.slopkit.dev/docs/themes/) covers the tokens, dark mode
and the bundled fonts. The [theme editor](https://clown.slopkit.dev/theme-editor/)
edits a theme against live components and exports it.

## Components

The [component reference](https://clown.slopkit.dev/docs/) lists every
component by category, with a live demo, example markup, the import line and
its attributes, events and slots. It is generated from the `@vk-component` doc
blocks in source and the demos in `packages/components/docs/docs-demos.js`.

## License

[EUPL-1.2](../LICENSE)
