## Learned User Preferences

- Backwards compatibility is not required when redesigning or evolving library APIs, tokens, or component markup
- Split large component work across parallel subagents (per component, roughly five at a time); use multitasking mode when available
- FOUC prevention must be library-level (e.g., `viber-kit.css`), not demo-only fixes in `index.html`
- Charts must use transparent backgrounds and inherit colors from Viber Kit design tokens, not ECharts built-in themes
- Docs pages should show every variant for components with multiple variants (variant demo galleries)
- Docs demos that affect page chrome or full-page layout (drawer-sidebar, dock push, overlay) run in iframes; HTML under `docs/demos/` must use `../../viber-kit.css` and `@viber-kit/` → `../../` in the importmap
- Accessibility styles used inside Shadow DOM (e.g., `.sr-only`) must be defined in each component's shadow styles, not only in global CSS
- High visual polish is expected for component redesigns; research modern design-system patterns when improving aesthetics
- Keep Viber Kit agent skills only under `.cursor/skills/viber-kit/` with tree `categories/{category}.md` and `categories/{category}/{component}.md`
- Docs: live demo above example; example uses raw `vk-tabs` (HTML + import) synced to the active variant and showing all three import paths (`vk-all.js`, `{category}.js`, individual file)
- Grouped items in `vk-item-group` should lose border radius and shadow on interior edges so the group reads as one unit
- Keep `.gitignore` minimal; do not ignore `.idea` (JetBrains project settings manage their own ignore)

## Learned Workspace Facts

- Viber Kit is an AI-first web component library (~95 `vk-*` components) for static HTML pages with no build step
- Stack: Custom Elements v1, open Shadow DOM, CSS custom properties, ES modules via importmap
- Dev server: `node serve.js packages/components` → http://localhost:8080/
- FOUC prevention: link `viber-kit.css` before scripts; `vk-theme.js` skips runtime injection when the CSS sentinel is present
- Interactive docs live at `packages/components/docs/index.html` with hash routing; demo markup/variants in `docs/docs-demos.js`, mount/init in `docs/docs-app.js`
- `vk-item-group` syncs `data-vk-group-item` / `data-vk-group-dir` on slotted children; grouped styling reaches shadow internals via `vk-group-item-styles.js`
- Motion: `--vk-duration-*` / `--vk-transition-*` tokens; overlay exit animations via `core/vk-overlay-motion.js` (`data-closing`, `prefers-reduced-motion`)
- Phase 3c agent-oriented components precede Agent Skills work (see `plan.md`); `node rebuild.js` regenerates `docs-data.js` and agent skills from `@vk-component` doc blocks
- Category ES module bundles: `@viber-kit/{category}.js` plus individual `@viber-kit/{category}/vk-*.js` imports
- `vk-col` uses ratio-based `ratio` attribute (not fixed span) for proportional column widths inside `vk-row`
- Maps are split: `vk-chart-map` (ECharts, charts category) and `vk-map` (Leaflet, media category)
- Variant demo galleries use `vk-panel` + `vk-tabs`; overlays/toggles must not full `render()` on `open`/`pressed` changes (use `resolveOpenAttributeChange` / targeted DOM updates)
- Agent UI additions: `vk-dock` (push/overlay, pin, resize), `vk-toggle-button`, `vk-resize-handle`; `vk-popover` supports programmatic anchoring; dock push applies `.vk-dock-push` to one target (prefer `body`)
