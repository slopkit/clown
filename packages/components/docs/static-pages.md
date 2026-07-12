# Static per-component doc pages (design note)

## Goal

Generate one HTML file per component so documentation is readable without the
hash SPA — plain links for navigation, pre-rendered examples, and API tables
as semantic HTML.

## Proposed generator (extend `rebuild.js`)

```
rebuild.js
  └─ build-docs-data.mjs     (existing — docs-data.js)
  └─ build-static-docs.mjs   (new — optional step)
       reads docs-data.js + docs-categories.js
       emits docs/pages/{category}/{component}.html
```

Each static page would include:

1. **Minimal head** — `slopkit-ui.css`, breakpoints + theme boot, importmap
2. **Render-blocking** — `vk-site-chrome.js` + `docs-shell.js` only
3. **Route-scoped modules** — category barrel for the page component + demo tags
4. **Pre-rendered body** — breadcrumb, title, demo HTML (from `@vk-component`
   examples), API as `<table>` (not `vk-table`) for no-JS
5. **Sidebar** — plain `<a href>` links mirroring `DOC_CATEGORIES`

## Tradeoffs

| Approach | Pros | Cons |
|----------|------|------|
| Hash SPA (current) | Instant nav, one file | Requires JS for all content |
| Static multi-page | No-JS docs, smaller per-page JS | ~97 HTML files, rebuild sync burden |
| DSD snapshots in examples | First-paint styled components | Shadow templates drift from source |

## Recommended next steps (Phase 3)

1. Add `build-static-docs.mjs` stub invoked from `rebuild.js` behind a flag
   (`node rebuild.js --static-docs`) so default rebuild stays fast.
2. Start with a **pilot set** (layout + typography, ~15 pages) to validate
   head policy and sidebar chrome.
3. For demos, prefer **static HTML + CSS primitives** where possible; reserve
   live component imports for interactive demos only.
4. Add `<link rel="alternate">` or canonical from SPA routes to static pages
   once both coexist.

## Out of scope for initial generator

- Full iframe demo replication (keep iframe demos SPA-only initially)
- Declarative Shadow DOM emission (evaluate after static HTML baseline)
- Search / command palette on static pages (use browser find + index page)
