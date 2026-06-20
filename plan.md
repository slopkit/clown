# Viber Kit — Development Plan

> A toolkit for creating static HTML pages with AI.
> Web components (Custom Elements v1), vanilla CSS/JS, no build step, importmap-based.

---

## Project Structure

```
viber-kit/
├── plan.md                       # This file
├── README.md
│
├── packages/
│   └── components/               # Web component library
│       ├── index.html            # Demo/playground
│       ├── vk-all.js             # Re-exports everything
│       │
│       ├── core/                 # Shared foundation
│       │   ├── vk-theme.js       # Theme system (CSS custom properties)
│       │   ├── vk-base.js        # Base class all components extend
│       │   └── vk-utils.js       # Helpers (event handling, attr reflection, etc.)
│       │
│       ├── layout/
│       │   ├── vk-container.js
│       │   ├── vk-row.js
│       │   ├── vk-col.js
│       │   ├── vk-stack.js
│       │   └── vk-divider.js
│       │
│       ├── typography/
│       │   ├── vk-text.js
│       │   ├── vk-heading.js
│       │   ├── vk-code.js
│       │   ├── vk-blockquote.js
│       │   └── vk-source-code.js
│       │
│       ├── data-display/
│       │   ├── vk-card.js
│       │   ├── vk-table.js
│       │   ├── vk-accordion.js
│       │   ├── vk-collapse.js
│       │   ├── vk-carousel.js
│       │   ├── vk-list.js
│       │   ├── vk-stat.js
│       │   ├── vk-timeline.js
│       │   ├── vk-kanban.js
│       │   └── vk-skeleton.js
│       │
│       ├── feedback/
│       │   ├── vk-alert.js
│       │   ├── vk-badge.js
│       │   ├── vk-progress.js
│       │   ├── vk-spinner.js
│       │   ├── vk-toast.js
│       │   └── vk-tooltip.js
│       │
│       ├── overlay/
│       │   ├── vk-modal.js
│       │   ├── vk-drawer.js
│       │   ├── vk-drawer-sidebar.js
│       │   └── vk-popover.js
│       │
│       ├── navigation/
│       │   ├── vk-tabs.js
│       │   ├── vk-navbar.js
│       │   ├── vk-breadcrumb.js
│       │   ├── vk-pagination.js
│       │   ├── vk-sidebar.js
│       │   ├── vk-steps.js
│       │   └── vk-menu.js
│       │
│       ├── forms/
│       │   ├── vk-button.js
│       │   ├── vk-input.js
│       │   ├── vk-select.js
│       │   ├── vk-checkbox.js
│       │   ├── vk-radio.js
│       │   ├── vk-switch.js
│       │   ├── vk-form.js
│       │   ├── vk-rating.js
│       │   ├── vk-fieldset.js
│       │   └── vk-item-group.js
│       │
│       ├── media/
│       │   ├── vk-icon.js
│       │   ├── vk-image.js
│       │   └── vk-avatar.js
│       │
│       ├── charts/
│       │   └── vk-chart.js
│       │
│       ├── communication/
│       │   ├── vk-chat-bubble.js
│       │   └── vk-chat-history.js
│       │
│       ├── date/
│       │   └── vk-calendar.js
│       │
│       └── editor/
│           └── vk-editable.js
│
├── editor/                       # Agentic page editor (separate package)
│   └── ...                       # Uses components; adds visual canvas, agent panel
│
├── .cursor/skills/viber-kit/     # Skillsets for AI coding agents
│   ├── SKILL.md
│   ├── components/               # Per-category component references
│   └── scripts/                  # sync-categories.mjs
│
├── git-integration/              # GitLab integration
│   └── ...
│
├── cursor-bridge/                # Remote agent session bridge (Cursor)
│   └── ...
│
└── docs/                         # Full documentation
    ├── index.md
    ├── getting-started.md
    ├── themes.md
    ├── components/
    │   ├── overview.md
    │   ├── layout.md
    │   ├── typography.md
    │   ├── data-display.md
    │   ├── feedback.md
    │   ├── overlay.md
    │   ├── navigation.md
    │   ├── forms.md
    │   ├── media.md
    │   └── charts.md
    ├── editor/
    │   └── overview.md
    └── skills/
        └── viber-kit.md
```

---

## Architecture Overview

### Consumption Model (Importmap)

```html
<script type="importmap">
{
  "imports": {
    "@viber-kit/": "https://cdn.example.com/viber-kit/",
    "@viber-kit/": "./packages/components/"
  }
}
</script>
<script type="module">
  import '@viber-kit/layout/vk-container.js';
  import '@viber-kit/forms/vk-button.js';
</script>
```

- **Self-hosted**: Point importmap base to local `./packages/components/`
- **CDN**: Point importmap base to CDN URL
- **Granular**: Import single files — tree-shaking is manual but explicit
- **All-in-one**: `import '@viber-kit/vk-all.js'` registers every component

### Component Architecture

```
VkBase (extends HTMLElement)
├── Static: observedAttributes, define(), tagName
├── Constructor: attachShadow(mode:'open'), this._bound = {}
├── connectedCallback() → mount()
├── disconnectedCallback() → unmount()
├── attributeChangedCallback() → reflect attribute → property
├── Properties with getters/setters reflecting to attributes
└── Shadow DOM with <slot> for content projection
```

- **Shadow DOM**: `open` mode for testability
- **Theming**: CSS custom properties inherited through shadow boundary
- **Stylesheet**: Constructable Stylesheets (`adoptedStyleSheets`) shared where possible
- **Container queries**: Used for responsive layout (layout components)
- **Accessibility**: ARIA attributes, keyboard navigation, focus management
- **Events**: Custom events with `bubbles: true, composed: true` for cross-boundary

### Theme System

```css
:root {
  /* Colors */
  --vk-color-primary: #3b82f6;
  --vk-color-primary-hover: #2563eb;
  --vk-color-surface: #ffffff;
  --vk-color-surface-alt: #f3f4f6;
  --vk-color-text: #111827;
  --vk-color-text-secondary: #6b7280;
  --vk-color-border: #e5e7eb;
  --vk-color-success: #10b981;
  --vk-color-warning: #f59e0b;
  --vk-color-danger: #ef4444;

  /* Typography */
  --vk-font-family: system-ui, sans-serif;
  --vk-font-mono: 'SF Mono', 'Fira Code', monospace;
  --vk-font-size-sm: 0.875rem;
  --vk-font-size-base: 1rem;
  --vk-font-size-lg: 1.125rem;
  --vk-font-size-xl: 1.25rem;
  --vk-font-size-2xl: 1.5rem;

  /* Spacing */
  --vk-spacing-xs: 0.25rem;
  --vk-spacing-sm: 0.5rem;
  --vk-spacing-md: 1rem;
  --vk-spacing-lg: 1.5rem;
  --vk-spacing-xl: 2rem;

  /* Radius */
  --vk-radius-sm: 0.25rem;
  --vk-radius-md: 0.5rem;
  --vk-radius-lg: 0.75rem;
  --vk-radius-full: 9999px;
}

/* Dark mode via attribute or prefers-color-scheme */
[data-vk-theme="dark"],
@media (prefers-color-scheme: dark) {
  :root {
    --vk-color-surface: #1f2937;
    --vk-color-text: #f9fafb;
  }
}
```

Components reference `var(--vk-color-*)` in their shadow styles; the user overrides at `:root`.

---

## Status

> ✅ **Phase 0–3c complete** (~79 web components, interactive docs, theme editor)
>
> **Current focus**: Phase 4 (Agent Skills)
>
> Remaining: Phase 3c backlog, Phase 4 (Agent Skills), Phase 5 (Git Integration), Phase 6 (Cursor Bridge), Phase 7 (Polish)

## Phases & Milestones

### Phase 0 — Project Setup ✅
- [x] Create directory structure
- [x] Write `README.md` with project overview, importmap examples, quick start
- [x] Set up `docs/` skeleton
- [x] Create demo `index.html` for local preview
- [x] Write `core/vk-base.js` — base class component
- [x] Write `core/vk-theme.js` — theme system (injects CSS custom properties)
- [x] Write `core/vk-utils.js` — shared helpers

### Phase 1 — Core Components ✅

Session 1 — Layout + Typography:
- [x] `vk-container.js` — responsive container (max-width breakpoints, container query)
- [x] `vk-row.js` / `vk-col.js` — flex-based grid (col spans, offsets, responsive)
- [x] `vk-stack.js` — flex layout with consistent gap (vertical/horizontal)
- [x] `vk-text.js` — text with size/weight/color/align attributes
- [x] `vk-heading.js` — h1–h6 with level attribute, responsive sizing
- [x] `vk-code.js` — inline and block code with syntax highlight support
- [x] `vk-blockquote.js` — blockquote with attribution slot
- [x] Document layout + typography

Session 2 — Data Display:
- [x] `vk-card.js` — card container (header/body/footer slots, variant)
- [x] `vk-accordion.js` — collapsible sections (multiple/single mode)
- [x] `vk-table.js` — responsive table (sortable columns, striped)
- [x] `vk-list.js` — ordered/unordered/bullet lists with custom markers
- [x] `vk-carousel.js` — slide carousel with navigation
- [x] Document data display components

Session 3 — Feedback + Overlay:
- [x] `vk-alert.js` — alert banner (info/success/warning/danger, dismissible)
- [x] `vk-badge.js` — inline badge/pill (color variants, position)
- [x] `vk-progress.js` — progress bar (determinate/indeterminate, label)
- [x] `vk-spinner.js` — loading spinner (size variants, overlay mode)
- [x] `vk-toast.js` — toast notification (position, auto-dismiss, stack)
- [x] `vk-tooltip.js` — tooltip (position, delay, trigger modes)
- [x] `vk-modal.js` — modal dialog (backdrop, focus trap, ESC close)
- [x] `vk-drawer.js` — side drawer (left/right/overlay, width control)
- [x] `vk-popover.js` — popover (anchor-based, placement)
- [x] Document feedback + overlay

Session 4 — Navigation + Forms:
- [x] `vk-tabs.js` — tab panel (horizontal/vertical, overflow scroll)
- [x] `vk-navbar.js` — top navigation bar (brand, links, responsive hamburger)
- [x] `vk-breadcrumb.js` — breadcrumb trail
- [x] `vk-pagination.js` — page navigation
- [x] `vk-button.js` — button (variant/size/icon/loading states)
- [x] `vk-input.js` — text input (label, validation, icon prefix/suffix)
- [x] `vk-select.js` — select dropdown (searchable, grouped options)
- [x] `vk-checkbox.js` — checkbox (custom styled, indeterminate)
- [x] `vk-radio.js` — radio group
- [x] `vk-switch.js` — toggle switch
- [x] `vk-form.js` — form wrapper (validation summary, submit handling)
- [x] Document navigation + forms

### Phase 2 — Media, Icons & Charts ✅
- [x] `vk-icon.js` — icon component (sprite-based with SVG `<use>`, supports custom SVG via slot for multi-color icons)
- [x] Pre-built icon sprite with 30+ common icons (inlined in `vk-icon.js`)
- [x] `vk-image.js` — responsive image (lazy loading, aspect ratio, placeholder, fallback)
- [x] `vk-chart.js` — ECharts wrapper web component (type, data, options attributes; responsive via ResizeObserver; theme-aware)
- [x] Document media + charts

### Phase 3 — Editor Module ✅
- [x] `vk-editable.js` — inline editing component (click-to-edit, contenteditable, save/cancel controls)
- [ ] Editor canvas — visual page builder with drag-drop, property panel (**pending**)
- [ ] Agent chat panel — embedded chat to issue commands to an agent (**pending**)
- [ ] Component tree viewer — inspect and navigate the page structure (**pending**)
- [ ] Export — save as single HTML file (**pending**)
- [x] Document editor

### Phase 3b — Extended Components ✅
- [x] `vk-avatar.js` — image/initials/fallback avatar with size and badge slots
- [x] `vk-divider.js` — horizontal/vertical divider with optional label
- [x] `vk-collapse.js` — single collapsible panel (simpler than accordion)
- [x] `vk-skeleton.js` — loading placeholders (text, card, avatar, table variants)
- [x] `vk-source-code.js` — code block with file header, line numbers, copy button
- [x] `vk-stat.js` — stats block (title, value, description, icon/avatar)
- [x] `vk-timeline.js` — vertical/horizontal timeline with items and connectors
- [x] `vk-kanban.js` — kanban board with columns and draggable cards
- [x] `vk-sidebar.js` — collapsible sidebar with nested items
- [x] `vk-steps.js` — step/stepper indicator (horizontal/vertical)
- [x] `vk-menu.js` — context/dropdown menu with nested submenus
- [x] `vk-rating.js` — star rating (interactive, half-stars, read-only)
- [x] `vk-fieldset.js` — form field group with legend and description
- [x] `vk-item-group.js` — groups children removing spacing (button groups, input groups)
- [x] `vk-calendar.js` — date picker / calendar widget
- [x] `vk-chat-bubble.js` — chat message bubble (sent/received)
- [x] `vk-chat-history.js` — chat conversation container
- [x] `vk-drawer-sidebar.js` — sidebar variant as responsive drawer
- [x] Interactive docs site (`packages/components/docs/`) with variant galleries
- [x] Theme editor with iframe preview and token export

### Phase 3c — Agent-Oriented Components (backlog)

> Components that make it easy for coding agents to ship **one-shot HTML tools** —
> research dashboards, idea mockups, data explorers, and quick utilities —
> without composing dozens of primitives or writing custom CSS.

#### Tier 1 — Build first (highest agent leverage, clear gaps)

| Component | Tag | Why agents need it |
|---|---|---|
| Textarea | `vk-textarea` | Multi-line input for prompts, JSON paste, notes — **missing today** |
| Empty state | `vk-empty` | "No results / no data yet" placeholder every list/table tool needs |
| Description list | `vk-description-list` | Key–value metadata (API fields, research facts, config) |
| JSON viewer | `vk-json` | Pretty-print & collapse agent output / API responses |
| Callout / note | `vk-callout` | Neutral tip/aside boxes (lighter than `vk-alert`; great for research) |
| Tag / chip | `vk-tag` | Filter pills, labels, removable categories (`vk-badge` is status-only) |
| Page header | `vk-page-header` | Title + subtitle + actions — standard tool page shell in one tag |
| Search input | `vk-search` | Icon + clear button + `vk-change` — ubiquitous in explorers |

- [x] `vk-textarea.js` — label, hint, error, rows, resize, char count (optional)
- [x] `vk-empty.js` — icon slot, title, description, action slot
- [x] `vk-description-list.js` — JSON or slotted `<dt>/<dd>` pairs, horizontal/vertical layout
- [x] `vk-json.js` — `data` attribute (JSON string), collapsible tree, copy button, error state
- [x] `vk-callout.js` — variants: note, tip, important; optional title + icon
- [x] `vk-tag.js` — removable, clickable, color variants; works inside filter bars
- [x] `vk-page-header.js` — title, description, breadcrumb slot, actions slot
- [x] `vk-search.js` — wraps search UX; emits `vk-search` on input debounce

#### Tier 2 — Research & comparison (visualize ideas)

| Component | Tag | Why agents need it |
|---|---|---|
| Markdown / prose | `vk-markdown` | Render agent-written research notes without a build step |
| Split pane | `vk-split` | Side-by-side compare (before/after, A/B, doc + preview) |
| Tree | `vk-tree` | Outlines, file trees, nested research topics |
| Diff viewer | `vk-diff` | Inline or side-by-side text/code comparison |
| Comparison table | `vk-comparison` | Feature matrix with ✓/✗ rows (product research) |
| Citation | `vk-citation` | Source link + title + date block for research pages |

- [x] `vk-markdown.js` — `content` attribute or default slot; lightweight MD subset (headings, lists, links, code)
- [x] `vk-split.js` — horizontal/vertical, min-size, resizable handle
- [x] `vk-tree.js` — JSON nodes or slotted items; expand/collapse; keyboard nav
- [x] `vk-diff.js` — `before` / `after` text props; unified or split view
- [x] `vk-comparison.js` — columns + rows JSON; check/cross/text cells
- [x] `vk-citation.js` — author, title, url, accessed date; compact & block variants

#### Tier 3 — Interactive quick tools (parameterized utilities)

| Component | Tag | Why agents need it |
|---|---|---|
| Slider / range | `vk-slider` | Numeric parameters for calculators and simulators |
| File input | `vk-file-input` | Upload CSV/JSON/image in one-shot tools |
| Date range | `vk-date-range` | Filter dashboards and research timelines |
| Log / console | `vk-log` | Streaming debug output with level colors |
| Copy button | `vk-copy` | Standalone clipboard control (reuse source-code logic) |
| Toolbar | `vk-toolbar` | Sticky top/bottom action bar for mini-apps |
| Filter bar | `vk-filter-bar` | Search + tags + clear-all composition |

- [x] `vk-slider.js` — min/max/step, value label, dual-handle range (optional)
- [x] `vk-file-input.js` — drag-drop zone, accept filter, `vk-change` with FileList
- [x] `vk-date-range.js` — start/end; builds on `vk-calendar`
- [x] `vk-log.js` — `lines` JSON or append API; levels: debug/info/warn/error
- [x] `vk-copy.js` — `text` or `target` selector; toast on success
- [x] `vk-toolbar.js` — sticky, slots: start / center / end
- [x] `vk-filter-bar.js` — opinionated layout: search + tag strip + actions

#### Tier 4 — Nice to have (polish & niche)

| Component | Tag | Why agents need it |
|---|---|---|
| Segmented control | `vk-segmented` | Simpler API than `vk-item-group` + buttons for view switching |
| Meter / gauge | `vk-meter` | Single KPI dial (quota, score, confidence) |
| Link | `vk-link` | Styled external link with icon — consistent research refs |
| Highlight | `vk-highlight` | Mark search terms inside prose/table cells |
| Pin board | `vk-pinboard` | Masonry sticky notes for brainstorming layouts |
| Metric row | `vk-metric-row` | Pre-composed row of `vk-stat` from JSON |

- [x] `vk-segmented.js` — options JSON, value, `vk-change`
- [x] `vk-meter.js` — value/min/max, thresholds, label
- [x] `vk-link.js` — external indicator, variant colors
- [x] `vk-highlight.js` — wrap matches in `<mark>` with token colors
- [x] `vk-pinboard.js` — draggable note cards (optional)
- [x] `vk-metric-row.js` — `stats='[{...}]'` JSON → auto grid of stats

#### Recommended implementation order

1. **Session A (forms gap)** — `vk-textarea`, `vk-search`, `vk-slider`, `vk-file-input`
2. **Session B (data display)** — `vk-empty`, `vk-description-list`, `vk-json`, `vk-tag`
3. **Session C (page shells)** — `vk-page-header`, `vk-callout`, `vk-toolbar`
4. **Session D (research)** — `vk-markdown`, `vk-split`, `vk-tree`, `vk-diff`
5. **Session E (compose & polish)** — `vk-filter-bar`, `vk-log`, `vk-comparison`, remaining Tier 4

**Start with Session B items 1–4** if the goal is *visualizing ideas fast* (agents already have buttons, cards, charts, tables).
**Start with Session A** if the goal is *interactive one-shot tools* (calculators, converters, upload-and-parse).

### Phase 4 — Agent Skills (est. 1 session)
- [ ] Component skill set — instructions for AI agents to generate correct Viber Kit markup
  - Usage patterns, importmap setup, component attributes, slot content
  - Examples for common layouts and compositions
- [ ] Editor skill set — instructions for AI agents to operate the page editor
  - Editor commands, component insertion, property modification, export
- [ ] Document agent skills

### Phase 5 — Git Integration (est. 1 session)
- [ ] GitLab API integration module
  - Authenticate via personal access token
  - Create/update files in repository
  - Create merge requests
  - Trigger pipelines
- [ ] Document git integration

### Phase 6 — Cursor Bridge (est. 1 session)
- [ ] Remote agent session protocol
  - WebSocket-based communication with Cursor IDE
  - Send commands, receive responses
  - Share file system context
- [ ] Document cursor bridge

### Phase 7 — Polish & Docs (est. 1 session)
- [ ] Complete all documentation
- [ ] Create comprehensive demo page
- [ ] Create theme gallery/examples
- [ ] Lighthouse audit for performance

---

## Component Specification Details

### Naming Convention
- Tag names: `vk-*` (e.g., `<vk-button>`, `<vk-card>`)
- File names: `vk-*.js` (kebab-case matching tag)
- Attributes: kebab-case (e.g., `variant="primary"`, `max-width="lg"`)
- Properties: camelCase (e.g., `element.variant = 'primary'`)
- Events: `vk-*` prefix (e.g., `vk-change`, `vk-submit`, `vk-close`)

### Component Template (vk-button.js example)

```js
import { VkBase } from '../core/vk-base.js';

const styles = `
  :host { display: inline-flex; }
  button {
    /* ... styles using var(--vk-*) tokens ... */
  }
`;

export class VkButton extends VkBase {
  static tag = 'vk-button';
  static observedAttributes = ['variant', 'size', 'disabled', 'loading'];

  get variant() { return this.getAttribute('variant') || 'primary'; }
  set variant(v) { this.setAttribute('variant', v); }

  // ... other properties ...

  render() {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <button part="button" ?disabled="${this.disabled}">
        ${this.loading ? '<vk-spinner size="sm"></vk-spinner>' : ''}
        <slot></slot>
      </button>
    `;
  }
}

VkButton.define();
```

### Container Queries Strategy

Used primarily in layout components:

- `vk-container` uses `@container (max-width: ...)` for responsive padding
- `vk-col` uses container query units for intrinsic sizing
- `vk-card` adjusts padding/typography based on container width
- `vk-table` switches to card layout at narrow container widths

### Accessibility Baseline

Every component:
- Has appropriate `role` (or delegates to native elements)
- Sets `aria-label`, `aria-labelledby` where needed
- Supports keyboard navigation (Tab, Enter, Escape, Arrow keys)
- Manages focus (focus trap in modal/drawer)
- Uses `aria-live` for dynamic content (alert, toast)
- Respects `prefers-reduced-motion`

### Chart Component (ECharts Wrapper)

```html
<vk-chart
  type="bar"
  data='{"labels":["Jan","Feb","Mar"],"datasets":[{"label":"Sales","values":[30,45,25]}]}'
  theme="auto"
  height="300"
></vk-chart>
```

- Thin wrapper around Apache ECharts
- `type` attribute maps to chart type (bar, line, pie, scatter, area, etc.)
- `data` attribute accepts JSON string
- Full ECharts options via `options` attribute or JS property
- Auto-resize via `ResizeObserver`
- Theme-aware (light/dark from `--vk-*` tokens)
- Lazy loads ECharts from CDN (or expects it on `window`)

### Icon Component (Hybrid)

Default sprite mode:
```html
<vk-icon name="search" size="24"></vk-icon>
```

Custom SVG via slot (for multi-color / complex icons):
```html
<vk-icon size="32">
  <svg><!-- custom paths --></svg>
</vk-icon>
```

- Ships with a basic icon set (40–60 common UI icons)
- Sprite injected once via `vk-icons-sprite.js`
- `color` attribute applies `currentColor` in sprite mode
- Slot content rendered as-is for full control

---

## Technical Decisions Summary

| Decision | Choice |
|---|---|
| Component standard | Custom Elements v1 (autonomous) |
| Shadow DOM mode | Open |
| Theming | CSS custom properties only |
| Responsive | Container queries + flex grid |
| Build | None (raw ESM files) |
| Loading | Importmap |
| Charts | Apache ECharts wrapper |
| Icons | SVG sprite + slot-based custom SVGs |
| CSS framework | None (shadow DOM encapsulates each component) |
| CDN | Importmap pointing to jsDelivr/unpkg |
| Testing | Manual (HTML demo pages) |
| Accessibility | ARIA, keyboard nav, focus management |
| Browser support | 2 most recent versions of Chrome, Firefox, Safari, Edge |
| License | MIT |

---

## Implementation Status

**Completed**: Phases 0–3 all 32 components implemented, documented, and demo-ready.
**Current focus**: Phase 4 — Agent Skills

### Immediate Next Steps
1. **Agent Skills** — Write markdown skillsets for AI agents to generate correct Viber Kit markup (component usage patterns, importmap setup, slot patterns) and to operate the page editor
2. **GitLab Integration** — Module for GitLab API (auth, CRUD files, MRs) via ESM
3. **Cursor Bridge** — WebSocket protocol for remote agent session communication
4. **Polish** — Remaining editor features (canvas, chat panel, component tree, export)

---

## Questions for Later Implementation

- Should `vk-chart` load ECharts dynamically from CDN, or require it as a separate script tag?
- What icon set to ship (Material, Feather, Heroicons, custom subset)?
- Editor canvas: build on top of the components or use a separate rendering strategy?
