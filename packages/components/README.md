# @slopkit/ui

Web components for plain HTML and any framework: more than 120 custom elements with light and dark design tokens, themes, keyboard navigation and ARIA roles. Import one component and you ship that component, not the library.

Every component has a live demo, its attributes, events and slots at [clown.slopkit.dev/docs](https://clown.slopkit.dev/docs/).

## Install

```sh
npm install @slopkit/ui
```

## Use one component

```js
import '@slopkit/ui/tokens.css';               // once: colours, spacing, type, light and dark
import '@slopkit/ui/forms/vk-button.css';      // styles before the element is defined
import '@slopkit/ui/forms/vk-button.js';       // defines <vk-button>
```

```html
<vk-button variant="primary">Save</vk-button>
```

A component imports the elements it renders itself, so nothing else is needed. Import the stylesheet of every tag you write in your own markup: it hides the element until its script runs, or shows readable content in its place, and some components (`vk-table`, `vk-comment`, `vk-board-column`) style your slotted content with it.

There is no `@slopkit/ui` root import. Importing a component registers its element, so a bundler cannot drop unused ones from an index file.

### What it costs

Minified and gzipped, with everything the component imports:

| Import | JavaScript |
|---|---|
| Half of the components | 2 kB or less |
| `forms/vk-button.js` | 3.7 kB |
| `forms/vk-input.js` | 3.8 kB |
| `media/vk-icon.js` | 5.4 kB |
| `typography/vk-link.js` | 12.1 kB, of which DOMPurify is about 9 kB |
| `editor/vk-markdown-editor.js`, the largest | 27.5 kB |
| `vk-all.js`, the whole library | about 178 kB |

`tokens.css` with one component's stylesheet is 2 to 3.5 kB; `slopkit-ui.css`, with the styles for every component, is 15 kB. CI checks a size limit for each component.

## Use more of it

```js
import '@slopkit/ui/slopkit-ui.css';           // tokens, fonts and the styles for every component
import '@slopkit/ui/forms.js';                 // one category
import '@slopkit/ui/vk-all.js';                // everything
```

## Themes and fonts

```js
import '@slopkit/ui/tokens.css';
import '@slopkit/ui/themes/community.css';     // after tokens.css
import '@slopkit/ui/fonts.css';                // the fonts the bundled themes name
```

`fonts.css` is separate because a bundler copies every font file it names. `fonts/schibsted-grotesk.css`, `fonts/jetbrains-mono.css` and `fonts/bricolage-grotesque.css` have one family each, and with your own fonts you need none of them. To set light or dark from script:

```js
import { setTheme } from '@slopkit/ui/core/vk-theme.js';
setTheme('dark'); // 'light', or 'auto' for the system preference
```

[Themes](https://clown.slopkit.dev/docs/themes/) lists the tokens and palettes.

## Without a bundler

The files are plain ES modules with relative imports. Copy the package into your site and map it:

```html
<link rel="stylesheet" href="/vendor/slopkit-ui/slopkit-ui.css">
<script type="importmap">
{ "imports": { "@slopkit/ui/": "/vendor/slopkit-ui/" } }
</script>
<script type="module">
  import '@slopkit/ui/forms/vk-button.js';
</script>
```

## Good to know

- **Browser only.** The modules extend `HTMLElement`, so import them on the client: in `useEffect`, `onMount` or a `<script>`, not in code a server renders.
- **Some components load a library from a CDN when they are used**: charts load ECharts from cdn.jsdelivr.net (`vk-chart-map` also loads its map data from echarts-maps.github.io), `vk-map` loads Leaflet from unpkg.com, and `vk-mermaid` loads its renderer from esm.sh. Set `window.echarts` or `window.L` first to use your own copy of the script; `vk-map` still links Leaflet's stylesheet from unpkg.com.
- **`vk-agent-chat` needs [`@slopkit/chat`](https://www.npmjs.com/package/@slopkit/chat)**, which this package does not contain. Import it to define `<slopkit-chat>`, or set `VkAgentChat.chatElementsUrl` to `https://ui.slopkit.dev/chat/elements.js`.
- **Types are included.** `document.querySelector('vk-button')` is a `VkButton`.

## License

[EUPL-1.2](https://github.com/slopkit/clown/blob/main/LICENSE). The package contains DOMPurify (Apache-2.0 or MPL-2.0) and three font families (SIL OFL 1.1), with their licences next to them.
