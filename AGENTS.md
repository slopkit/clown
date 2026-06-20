## Learned User Preferences

- Backwards compatibility is not required when redesigning or evolving library APIs, tokens, or component markup
- Split large component work across parallel subagents (per component, roughly five at a time); use multitasking mode when available
- Use cheaper models in subagents for design research and exploratory tasks
- FOUC prevention must be library-level (e.g., `viber-kit.css`), not demo-only fixes in `index.html`
- Charts must use transparent backgrounds and inherit colors from Viber Kit design tokens, not ECharts built-in themes
- Docs pages should show every variant for components with multiple variants (variant demo galleries)
- Docs demos for layout components that affect page chrome (e.g., drawer-sidebar) should run in iframes to avoid overriding the docs UI
- Accessibility styles used inside Shadow DOM (e.g., `.sr-only`) must be defined in each component's shadow styles, not only in global CSS
- High visual polish is expected for component redesigns; research modern design-system patterns when improving aesthetics

## Learned Workspace Facts

- Viber Kit is an AI-first web component library (~52 `vk-*` components) for static HTML pages with no build step
- Stack: Custom Elements v1, open Shadow DOM, CSS custom properties, ES modules via importmap
- Dev server: `node serve.js packages/components` → http://localhost:8080/
- FOUC prevention: link `viber-kit.css` before scripts; `vk-theme.js` skips runtime injection when the CSS sentinel is present
- Interactive docs live at `packages/components/docs/index.html` with hash routing and variant galleries
- `vk-item-group` syncs `data-vk-group-item` / `data-vk-group-dir` on slotted children; grouped styling reaches shadow internals via `vk-group-item-styles.js`
- Motion tokens: use `--vk-duration-*` when adding a custom easing; `--vk-transition-*` already bundles duration and easing
- Current roadmap focus is Phase 3c (agent-oriented components) before Agent Skills (see `plan.md`)
