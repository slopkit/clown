# Astro component set

## Purpose

Publish the SlopKit UI catalog again as React components that Astro server-renders. Interactive components hydrate on the client. The visual design stays the current one. Custom-element machinery stays in `packages/components`.

## Decisions

- Do the full public catalog in one effort, after a shared CSS layer and one reference component exist.
- Keep component CSS in one source per component, consumed by both the web component and the Astro package.
- Keep the static HTML skeleton in one source per component. A repeated fragment (a row, an item, a panel) gets its own shell file. The loop that creates one fragment per data entry stays in each component.
- Review each component during the port. Improve focus, hit area, spacing, and reduced motion when the current version is weak. Keep the same tokens, variant names, and overall look.
- Charts, maps, and Mermaid stay client islands and still call ECharts, Leaflet, and the diagram renderer. Shared CSS covers the frame around them.

## Package

New package at `packages/astro`, name `@slopkit/astro`.

- Astro plus `@astrojs/react` and React 19.
- A gallery site in that package renders every component.
- Tokens come from the existing `packages/components/slopkit-ui.css`. The Astro package does not copy token values.
- Each React component imports its own light-DOM CSS file. There is no aggregated `components.css`.
- Public exports are React function components, grouped to match `docs-categories.js`.
- No `vk-site-header`, `vk-site-footer`, or theme editor.

Consumers link the token sheet. Component CSS arrives through the component import:

```astro
---
import { Button, Modal } from '@slopkit/astro';
import '@slopkit/ui/slopkit-ui.css';
---
<Button variant="primary">Save</Button>
<Modal client:load title="Edit name" open={false} />
```

A React component with no `client:` directive is server-rendered HTML and ships no JavaScript. A component that uses state, effects, or a browser library is documented with `client:load` or `client:visible`. The library does not wrap components in `.astro` files that force hydration. That would ship script for static pieces such as Button.

## Shared CSS

Today each component keeps its CSS in a JavaScript string and injects it into a shadow root with `<style>`. `slopkit-ui.css` holds tokens only. `vk-table` already has a sidecar, `vk-table.styles.css`, but the build still turns it into a `cssText` string. That string emit goes away.

Source file: `packages/components/{category}/vk-{name}.styles.css`.

The web component imports that file as a CSS module and adopts it on the shadow root. It does not copy the text into a `<style>` tag:

```js
import sheet from './vk-button.styles.css' with { type: 'css' };
this.shadowRoot.adoptedStyleSheets = [sheet];
```

Shadow encapsulation still applies, so a bare `button` rule in that file styles only the button in that shadow root. The dev server must serve the file as `text/css`.

The Astro package cannot import that same file into the document. A bare `button` rule would restyle every button on the page. The sidecar build writes a second file next to the source, `vk-{name}.light.css`, containing only the scoped rules. The React component imports it:

```js
import '@slopkit/ui/forms/vk-button.light.css';
```

Vite pulls that file in with the component. The scoped half uses these selector pairs:

- `:host` pairs with `.vk-button` (the tag name, with the `vk-` prefix, as a class).
- `:host([variant="primary"])` pairs with `.vk-button[variant="primary"]`.
- `:host(:hover)` pairs with `.vk-button:hover`.
- A descendant such as `button` or `.bar` pairs with `.vk-button button` or `.vk-button .bar`.
- `::slotted(a)` pairs with `.vk-button a`.
- `@keyframes` used by a kept rule are copied through. Keyframe names are not rewritten.

Both selector forms live in the `.styles.css` source. The web component imports that file. The React component imports `vk-{name}.light.css`. Editing the sidecar and rerunning the build updates the light file. No component CSS is inlined into JavaScript.

The React root element carries `class="vk-button"` and the same attributes the custom element uses (`variant`, `size`, `open`, `block`). The inner tags come from the shell in the next section. React 19 is required so those attributes reach the DOM and the attribute selectors match. Boolean presence attributes are rendered as empty strings (`block=""`).

`vk-item-group` grouping styles move into the same shared CSS. Interior items lose radius and shadow the way they do now.

## Shared HTML

The skeleton lives in `packages/components/{category}/vk-{name}.shell.html`. It holds tags, classes, and holes. It does not hold the open flag, click handlers, titles, or lists of items.

Two kinds of holes:

- `<slot>` and `<slot name="title">` are filled by the page. In the web component the browser projects light DOM into them. In React the build turns the default slot into `children` and a named slot into a prop.
- `data-vk-bind="panel"` marks an element that receives attributes and events from the component (`hidden`, `onClick`, `aria-expanded`). The shell does not contain those values.

A repeated fragment is a second file, `vk-{name}.{part}.shell.html`. The chrome points at it with `data-vk-repeat="{part}"` on the empty container. The fragment uses `data-vk-field="label"` for text or nodes the loop fills, and `data-vk-bind` for attributes on that row. It does not use `<slot>`. A slot inside a cloned row would project the host's light DOM into every row.

```html
<!-- vk-menu.shell.html -->
<div class="menu" data-vk-bind="menu">
  <div class="list" data-vk-repeat="item"></div>
</div>

<!-- vk-menu.item.shell.html -->
<button class="item" type="button" data-vk-bind="item">
  <span class="icon" data-vk-field="icon"></span>
  <span class="label" data-vk-field="label"></span>
</button>
```

Any repeated structure that has its own tags gets a part shell. A table row, a tab, a menu item, an option, a timeline entry. The existing `vk-table.shell.html` becomes the chrome, and its row moves to `vk-table.row.shell.html`.

When the fragment wraps page content, as a tab panel or an accordion item does, the loop places that content into a `data-vk-field`. The part shell still has no `<slot>`. In the shadow root the loop appends the child node into the field. In React the field prop receives that content.

There is no browser import for HTML the way there is for a CSS module. The sidecar build reads the shell files and emits two artifacts:

- `vk-{name}.shell.js` exports `shellHtml` and a map of part name to HTML string. The web component stamps `shellHtml` into the shadow root once, keeps a `<template>` per part shell, and clones that template inside the loop. Later attribute changes update bound nodes. They do not assign `innerHTML` again.
- A generated React module, `MenuShell` plus `MenuItemShell`, under `packages/astro/src/shells/`. `class` stays a class. `part` is omitted. `<slot>` becomes a prop. `data-vk-bind="panel"` becomes a prop bag `panel` spread onto that element. `data-vk-field="label"` becomes a prop `label` rendered as that element's children. `data-vk-repeat="item"` becomes a prop `item` of type `ReactNode`, rendered inside the container.

The hand-written React file owns behavior and the loop. It renders the generated shell and maps data to the part shell:

```jsx
export function Menu({ items, onSelect, value }) {
  return (
    <div className="vk-menu">
      <MenuShell
        item={items.map((entry) => (
          <MenuItemShell
            key={entry.value}
            item={{
              onClick: () => onSelect(entry),
              'aria-selected': entry.value === value,
            }}
            label={entry.label}
          />
        ))}
      />
    </div>
  );
}
```

The web component's loop does the same work with `cloneNode`, `textContent` on `[data-vk-field]`, and attributes on `[data-vk-bind]`. The loop is not in the HTML file. Generated shell modules are not hand-edited.

## Component contract

File layout mirrors the catalog category, not a one-off folder in the source tree. `vk-diff` and `vk-tree` follow `docs-categories.js`. Components that exist on disk but are missing from that catalog (`vk-metric-stack`, `vk-metric-capacity`) are included under data display.

React name is the tag without `vk-`, in PascalCase: `vk-form-dialog` becomes `FormDialog`. The root element has `class="vk-form-dialog"`.

Props match the current attributes and slots. Slots become `children` or named React nodes (`heading`, `actions`). JSON attributes become typed props. Events become callback props (`onOpenChange`, `onConfirm`).

Server render shows the closed or idle state. Hydration must not change that first paint unless the component is open by default.

Prefer a native control when it already has the behavior. Checkbox, radio, switch, input, textarea, search, and file input are real form controls with no client script. Tabs, menu, modal, drawer, popover, select, combobox, accordion, and the other open/close widgets use React state.

Controlled `open` plus `onOpenChange` is the overlay pattern. There is no imperative toast bus and no command-palette singleton. The page owns the open flag and renders `<Toast>` or `<CommandPalette>`.

Empty and error states say what happened and what to do next, in one sentence. A chart whose library fails to load keeps its frame and shows that sentence. Components do not throw for an empty `children`.

## Engines

These components render a sized frame on the server. The ones that need a browser library mount it in `useEffect` under `client:visible`:

| Component | Library |
| --- | --- |
| `Chart`, `ChartMap` | ECharts, same loader approach as `vk-echarts-loader.js` |
| `Map` | Leaflet |
| `Mermaid` | beautiful-mermaid, lazy-loaded |
| `Sparkline` | `sparkline-engine.js` inside `useEffect`, because it reads computed colors and animates |
| `Gauge` | inline SVG from the `value` prop, server-rendered, no chart library |

Markdown and source highlighting render on the server. Do not ship a client highlighter for a static code block.

## Improvements

Allowed while porting, in the shared CSS or the markup, when the current component is weaker than it should be:

- Visible `:focus-visible` using `--vk-ring`.
- Hit area at least 24px on controls that are smaller today.
- `prefers-reduced-motion` honored for open, close, and indeterminate animation.
- Spacing and type that already have tokens, where a component uses a raw pixel value for no reason.
- Layout that exists only because a custom element cannot see its own container query. Use an inner wrapper with `container-type`, as `vk-row` already does. Table stacking may drop the JS `data-stacked` toggle if an inner wrapper can do the same job.

Not allowed:

- A new palette, typeface, or radius scale.
- Renamed or removed variants.
- A different visual system for the Astro copy.

## Implementation order

1. Extract every inline style string into `vk-*.styles.css` with both selector forms. Switch each web component to a CSS module import adopted on its shadow root. Emit `vk-*.light.css` from that source. Delete `cssText` emits. Confirm the existing demo still paints.
2. Add the shell build. Extract Button's markup into `vk-button.shell.html`, stamp it once in the web component, and emit `ButtonShell`. Scaffold `@slopkit/astro` and port Button on top of that shell: variants, sizes, `block`, `icon`, no extra click logic.
3. Port the remaining categories a few at a time. Each category lands in its own directory, uses the Button contract, and extracts chrome plus part shells for every repeated fragment. Static components stay free of hooks. Interactive ones are marked in the gallery with the `client:` directive they need.
4. Review the gallery against the current docs demos. Put visual fixes in the shared CSS and rebuild.
5. `astro build` succeeds, and the gallery lists every exported component.

## Testing

- Each `vk-*.light.css` has no unscoped element selectors. React components import that file. Web components import `vk-*.styles.css` with `{ type: 'css' }` and do not inject a `<style>` tag.
- Button's shadow tree and `ButtonShell` come from `vk-button.shell.html`. A menu (or table) with two entries renders two clones of its part shell, and the React gallery renders two `MenuItemShell`s from the same file.
- Existing `packages/components` demo still loads Button, Modal, and Table after extraction.
- `astro build` for `packages/astro` succeeds.
- Gallery route renders every export on the server.
- In the browser: Button variants, Modal open and close, Tabs keyboard selection, Select open and choose, one chart frame that mounts.

## Out of scope

- Replacing the custom elements, the docs site, or the theme editor.
- npm publish, CDN hosting, or a new token editor.
- Copying loader and theme-boot scripts into the Astro package.
