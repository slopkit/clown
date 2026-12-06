---
name: slopkit-ui
description: >-
  Generate static HTML with SlopKit UI web components (vk-*). Use when building
  pages, UI markup, importmap setup, or choosing components. Read per-component
  skill files on demand — do not load all component docs upfront.
---

# SlopKit UI

No-build Custom Elements v1 library. Stack: open Shadow DOM, CSS vars, ESM importmap.

## Workflow (token-efficient)

1. Pick categories from the **index** below → open `categories/{id}/{id}.md` for component filenames.
2. Read **only** `categories/{id}/{tag}.md` for components you need (tag matches source filename, e.g. `vk-row.js` → `categories/layout/vk-row.md`).
3. Full API lives in `@vk-component` doc blocks in source; docs and skills are generated from those.
4. For interactive demos and variant galleries, use `https://clown.slopkit.dev/docs/{category}/{id}/` (built from `apps/docs`).

Regenerate everything: `node rebuild.js`

## Where components are mentioned

| Place | Path |
|---|---|
| **src** | `packages/components/{category}/vk-*.js` — `@vk-component` doc block + implementation |
| **bundle** | `{category}/vk-all.js` → `vk-all.js` |
| **demo** | `apps/docs/src/components/PreviewCard.astro`, `Showcase.astro` (home page, theme editor preview) |
| **docs** | `docs-data.js` (generated) → `apps/docs` page `/docs/{category}/{id}/` |
| **docs-md** | `docs/components/*.md` (partial) |
| **skill** | `.cursor/skills/slopkit-ui/categories/{category}/{tag}.md` |

Each component skill file ends with a **mentions** line (same codes as before).

## Page bootstrap

```html
<link rel="stylesheet" href="packages/components/slopkit-ui.css">
<script type="importmap">{ "imports": { "@slopkit/": "./packages/components/" } }</script>
<script type="module">import '@slopkit/vk-all.js';</script>
```

Self-hosted paths above; hosted: point `@slopkit/` at `https://ui.slopkit.dev/`. Link CSS **before** scripts (FOUC cloak).

**Rust / Topcoat apps**: use the `slopkit-ui` crate (`packages/topcoat`, README there) instead of the snippet above. `slopkit_ui::head(theme: Theme::Community)` in `<head>` serves the CSS, palette, fonts, import map and modules from the crate; `topcoat ui add vk_button --registry slopkit-ui` installs a typed wrapper per tag (`vk-chip-select` → `vk_chip_select`; enum attrs → `VkButtonVariant::…`, booleans → `bool`, everything else via `attrs: attributes! { … }`, content and `slot="…"` elements as children). Dark mode: `<html data-vk-theme=(ColorMode::Dark.as_str())>`.

## Markup rules

- Tags: `vk-*` kebab-case. Attrs: kebab-case. Events: `vk-*`, bubble + composed.
- JSON attrs: single-quoted HTML — `options='[{"label":"A","value":"a"}]'`
- Slots: default slot or named (`slot="header"`, `slot="actions"`, …). See component skill file.
- Theme: optional `data-vk-theme="dark"` on `<html>`; tokens in `packages/components/slopkit-ui.css`.
- Layout: `vk-row` + `vk-col` — proportional **`ratio`** (e.g. `ratio="99"` + `ratio="34"` → 99:34). Default `ratio="1"`.
- Charts: load ECharts before `vk-chart` if not bundled. Icons: `<vk-icon name="search">`.

## Category index (83 components)

Category lists: `categories/{id}/{id}.md` · Component API: `categories/{id}/vk-{name}.md`

- **layout** (9): `categories/layout/`
- **typography** (10): `categories/typography/`
- **forms** (16): `categories/forms/`
- **data-display** (17): `categories/data-display/`
- **feedback** (10): `categories/feedback/`
- **overlay** (4): `categories/overlay/`
- **navigation** (7): `categories/navigation/`
- **media** (6): `categories/media/`
- **charts** (3): `categories/charts/`
- **communication** (2): `categories/communication/`
- **date** (2): `categories/date/`
- **editor** (1): `categories/editor/`

## Common compositions

- **Tool page**: `vk-page-header` → `vk-filter-bar` or `vk-toolbar` → `vk-card` / `vk-table` / `vk-json`
- **Form**: `vk-form` → `vk-fieldset` → `vk-input` / `vk-select` / `vk-textarea`; actions in `vk-button type="submit"`
- **Server-rendered form** (posts without JS, autofill works — prefer this for real `<form method="post">`): slot the native control in light DOM — `<vk-input label="Email"><input name="email" type="email" autocomplete="email" required></vk-input>`, likewise `<vk-textarea><textarea name>`, `<vk-select><select name>`, `<vk-checkbox><input type="checkbox" name> Label</vk-checkbox>`, `<vk-otp><input name="code" autocomplete="one-time-code" inputmode="numeric"></vk-otp>`, `<vk-button variant="primary"><button type="submit" name value>…</button></vk-button>`. Without a slotted control the `vk-*` element is form-associated via its own `name`. `vk-button href` = link styled as a button.
- **Dashboard**: `vk-row` + `vk-col` → `vk-metric-row` or `vk-stat`; `vk-chart` below
- **Research note**: `vk-markdown` or `vk-callout` + `vk-citation` + `vk-json` for raw data
