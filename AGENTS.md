## Learned User Preferences

- Backwards compatibility is not required when redesigning or evolving library APIs, tokens, or component markup
- Split large component work across parallel subagents (per component, roughly five at a time); use multitasking mode when available
- FOUC prevention must be library-level (e.g., `slopkit-ui.css`), not demo-only fixes in `index.html`; content-bearing tags should stay readable when undefined or under `html.no-js`, while interactive/overlays stay cloaked until defined; keep `blocking="render"` on site chrome (not the full VK bundle) for header FOUC
- Charts must use transparent backgrounds and inherit colors from SlopKit UI design tokens, not ECharts built-in themes
- Docs: variant demo galleries for multi-variant components; live demo above example (raw `vk-tabs`, three import paths); iframe demos for page-chrome effects (`docs/demos/` uses `../../slopkit-ui.css`, `@slopkit/` → `../../`)
- Accessibility styles used inside Shadow DOM (e.g., `.sr-only`) must be defined in each component's shadow styles, not only in global CSS
- Host SlopKit UI itself from `ui.slopkit.dev` (importmap / CSS); do not use jsDelivr or other third-party CDNs for the library assets
- Keep SlopKit UI agent skills only under `.cursor/skills/slopkit-ui/` with tree `categories/{category}.md` and `categories/{category}/{component}.md`
- Breakpoints must be configurable via CSS variables (`--vk-breakpoint-*`); do not hardcode breakpoint values in components
- Responsive table stacking is a `vk-table` concern (e.g. `stack-sm`), not docs/page-level dual markup or alternate components
- An element cannot respond to its own `@container` query (container queries only style descendants). For self-responsive components, put `container-type` on `:host` but the responsive layout on an inner wrapper element (e.g. `vk-row` flexes an inner `.row`, not `:host`); `vk-table` instead toggles a JS-set `data-stacked` attribute
- Theme editor: the shared header picker controls the global theme everywhere (chrome included, like demo/docs), so the editor chrome respects the global palette + color mode; editing tokens / picking sidebar presets changes only the live preview and the working theme, captured against a clean base (the editor strips the global override before `captureCurrentTheme()` so exports stay complete)

## Learned Workspace Facts

- SlopKit UI is an AI-first web component library (~97 `vk-*` components) for static HTML pages with no build step; published as `@slopkit/ui` and hosted at `ui.slopkit.dev` (also `clown.slopkit.dev`)
- Stack: Custom Elements v1, open Shadow DOM, CSS custom properties, ES modules via importmap (`@slopkit/{category}.js` + individual `@slopkit/{category}/vk-*.js`)
- Dev server: `node serve.js packages/components` → http://localhost:8080/; rebuilds optional component sidecars on demand before serving
- FOUC prevention: link `slopkit-ui.css` before scripts; `vk-theme.js` skips runtime injection when the CSS sentinel is present. The active global theme is painted before first paint by `core/vk-theme-boot.js` — a synchronous classic `<script>` in `<head>` (after breakpoints-init) that reads `vk-color-mode` and a cached override CSS string `vk-global-theme-css` from `localStorage`; the header (`vk-site-chrome.js`) and `applyGlobalTheme()` keep that cache fresh via `themeOverrideCss()`. The boot script skips when `?theme-preview` is in the URL (editor drives that iframe via postMessage)
- Breakpoints: `--vk-breakpoint-*` tokens; `core/vk-breakpoints-init.js` syncs `html[data-vk-bp-*]` because CSS variables are unreliable in `@media`/`@container`
- Demo (`index.html`), docs, and theme editor share `vk-site-header` via `core/vk-site-chrome.js` (nav: About / Docs / Theme Editor; global palette picker + color-mode toggle); `vk-site-footer` is demo-only. Global theme persists in `localStorage` (`vk-color-mode`, `vk-global-palette`) and re-applies on load via `applyGlobalTheme()`. Docs (`packages/components/docs/index.html`) use hash routing (`docs-demos.js` variants, `docs-app.js` mount/init); API tables use `vk-table stack-sm`; mobile nav is off-canvas below the sidebar breakpoint; `vk-tabs` uses `vk-scroll-strip` (`gutter="reserve|active|none"`, per-side fade/bg tokens)
- `vk-item-group` syncs `data-vk-group-item` / `data-vk-group-dir` on slotted children; grouped styling via `vk-group-item-styles.js` with interior edges losing radius/shadow so the group reads as one unit
- Motion: `--vk-duration-*` / `--vk-transition-*` tokens; overlay exit animations via `core/vk-overlay-motion.js` (`data-closing`, `prefers-reduced-motion`)
- `node rebuild.js` regenerates docs-data, agent skills, and optional component sidecars (`.shell.html` / `.styles.css` → `.shell.js` / `.styles.js`) from `@vk-component` doc blocks / sidecar sources; internal chrome components (`vk-site-*`) are excluded from the generated catalog/docs/skills by omitting them from `docs-categories.js` (use plain comments, not `@vk-component`)
- `vk-col` uses ratio-based `ratio` attribute (not fixed span) for proportional column widths inside `vk-row`
- Categories: `vk-gauge` and `vk-mermaid` live under charts; `vk-dashboard` / `vk-dashboard-tile` under dashboards; maps are split as `vk-chart-map` (ECharts, charts) and `vk-map` (Leaflet, media); `vk-mermaid` uses Craft's [beautiful-mermaid](https://agents.craft.do/mermaid) (lazy-loaded)
- Deploy via SlopKit Push (GitLab catalog component `slopkit/push/deploy` + `deploy.nix`), not GitLab Pages
