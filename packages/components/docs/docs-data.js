/**
 * AUTO-GENERATED — do not edit. API from @vk-component doc blocks in source.
 * Regenerate: node rebuild.js
 *
 * Demos/variants: docs-demos.js · Category order: docs-categories.js
 */

/** @typedef {{ name: string, type?: string, default?: string, description?: string, values?: string[] }} DocAttr */
/** @typedef {{ name: string, detail?: string }} DocEvent */
/** @typedef {{ name: string, description?: string }} DocSlot */
/** @typedef {{ id: string, tag: string, title: string, description: string, modulePath?: string, moduleDir?: string, attributes?: DocAttr[], events?: DocEvent[], slots?: DocSlot[], example: string, demo?: string, init?: string, iframeDemo?: string, links?: { label: string, href: string }[], variantDemos?: { label: string, html?: string, iframe?: string }[] }} DocComponent */
/** @typedef {{ id: string, label: string, description: string, components: DocComponent[] }} DocCategory */

/** @type {DocCategory[]} */
export const DOC_CATEGORIES = [
  {
    "id": "layout",
    "label": "Layout",
    "description": "Grid, stacks, and page containers.",
    "components": [
      {
        "id": "container",
        "tag": "vk-container",
        "title": "Container",
        "description": "Centers content with a max-width and responsive padding.",
        "attributes": [
          {
            "name": "size",
            "type": "string",
            "default": "lg",
            "values": [
              "sm",
              "md",
              "lg",
              "xl"
            ]
          },
          {
            "name": "fluid",
            "type": "boolean",
            "description": "Remove max-width constraint"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Page content"
          }
        ],
        "example": "<vk-container size=\"lg\"> <p>Centered content</p> </vk-container>",
        "modulePath": "layout/vk-container.js",
        "moduleDir": "layout"
      },
      {
        "id": "scroll-strip",
        "tag": "vk-scroll-strip",
        "title": "Scroll Strip",
        "description": "Horizontal scroll region with edge fades, arrow controls, and optional fixed side content.",
        "attributes": [
          {
            "name": "gutter",
            "type": "string",
            "default": "reserve",
            "values": [
              "reserve",
              "active",
              "none"
            ],
            "description": "Viewport inset for scroll controls: reserve keeps both gutters while overflow exists; active insets only where an arrow is shown; none overlays content (use for tabs)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Scrollable row content"
          },
          {
            "name": "start",
            "description": "Fixed content on the left, outside the scroll area"
          },
          {
            "name": "end",
            "description": "Fixed content on the right, outside the scroll area"
          },
          {
            "name": "scroll-start",
            "description": "Custom left scroll control (defaults to chevron button)"
          },
          {
            "name": "scroll-end",
            "description": "Custom right scroll control (defaults to chevron button)"
          }
        ],
        "example": "<vk-scroll-strip style=\"--vk-scroll-fade-start: var(--vk-color-surface-alt); --vk-scroll-fade-end: var(--vk-color-surface-alt)\"><vk-stack direction=\"row\" gap=\"xs\" nowrap>...</vk-stack></vk-scroll-strip>",
        "modulePath": "layout/vk-scroll-strip.js",
        "moduleDir": "layout",
        "demo": "<vk-scroll-strip style=\"max-width:280px;--vk-scroll-fade:var(--vk-color-surface)\"><vk-stack direction=\"row\" gap=\"xs\" nowrap><vk-button size=\"sm\">Overview</vk-button><vk-button size=\"sm\" variant=\"secondary\">Analytics</vk-button><vk-button size=\"sm\" variant=\"secondary\">Reports</vk-button><vk-button size=\"sm\" variant=\"secondary\">Settings</vk-button><vk-button size=\"sm\" variant=\"secondary\">Integrations</vk-button><vk-button size=\"sm\" variant=\"secondary\">Billing</vk-button><vk-button size=\"sm\" variant=\"secondary\">Team</vk-button></vk-stack></vk-scroll-strip>",
        "variantDemos": [
          {
            "label": "chip row",
            "html": "<vk-scroll-strip style=\"max-width:240px;--vk-scroll-fade:var(--vk-color-surface-alt)\"><vk-stack direction=\"row\" gap=\"xs\" nowrap><vk-tag>Design</vk-tag><vk-tag>Engineering</vk-tag><vk-tag>Product</vk-tag><vk-tag>Marketing</vk-tag><vk-tag>Sales</vk-tag><vk-tag>Support</vk-tag><vk-tag>Legal</vk-tag></vk-stack></vk-scroll-strip>"
          },
          {
            "label": "side content",
            "html": "<vk-scroll-strip style=\"max-width:360px;--vk-scroll-fade-start:var(--vk-color-surface-sunken);--vk-scroll-fade-end:var(--vk-color-surface-sunken);--vk-scroll-control-bg-start:var(--vk-color-surface-sunken);--vk-scroll-control-bg-end:var(--vk-color-surface-sunken)\"><vk-text slot=\"start\" size=\"sm\" weight=\"medium\">Tags</vk-text><vk-stack direction=\"row\" gap=\"xs\" nowrap><vk-tag>Design</vk-tag><vk-tag>Engineering</vk-tag><vk-tag>Product</vk-tag><vk-tag>Marketing</vk-tag><vk-tag>Sales</vk-tag><vk-tag>Support</vk-tag><vk-tag>Legal</vk-tag><vk-tag>Ops</vk-tag></vk-stack><vk-button slot=\"end\" size=\"sm\" variant=\"ghost\">Clear</vk-button></vk-scroll-strip>"
          },
          {
            "label": "custom controls",
            "html": "<vk-scroll-strip style=\"max-width:300px;--vk-scroll-fade-start:var(--vk-color-primary-subtle);--vk-scroll-fade-end:var(--vk-color-primary-subtle);--vk-scroll-control-size-start:2rem;--vk-scroll-control-size-end:2rem;--vk-scroll-control-bg-start:var(--vk-color-primary-subtle);--vk-scroll-control-bg-end:var(--vk-color-primary-subtle);--vk-scroll-control-bg-hover-start:color-mix(in srgb,var(--vk-color-primary) 16%,transparent);--vk-scroll-control-bg-hover-end:color-mix(in srgb,var(--vk-color-primary) 16%,transparent);--vk-scroll-control-color-start:var(--vk-color-primary);--vk-scroll-control-color-end:var(--vk-color-primary)\"><vk-button slot=\"scroll-start\" size=\"sm\" variant=\"ghost\" aria-label=\"Scroll backward\">←</vk-button><vk-stack direction=\"row\" gap=\"xs\" nowrap><vk-button size=\"sm\">Jan</vk-button><vk-button size=\"sm\" variant=\"secondary\">Feb</vk-button><vk-button size=\"sm\" variant=\"secondary\">Mar</vk-button><vk-button size=\"sm\" variant=\"secondary\">Apr</vk-button><vk-button size=\"sm\" variant=\"secondary\">May</vk-button><vk-button size=\"sm\" variant=\"secondary\">Jun</vk-button></vk-stack><vk-button slot=\"scroll-end\" size=\"sm\" variant=\"ghost\" aria-label=\"Scroll forward\">→</vk-button></vk-scroll-strip>"
          },
          {
            "label": "gutter none",
            "html": "<vk-scroll-strip gutter=\"none\" style=\"max-width:240px;--vk-scroll-fade:var(--vk-color-surface-alt)\"><vk-stack direction=\"row\" gap=\"xs\" nowrap><vk-tag>Design</vk-tag><vk-tag>Engineering</vk-tag><vk-tag>Product</vk-tag><vk-tag>Marketing</vk-tag><vk-tag>Sales</vk-tag><vk-tag>Support</vk-tag><vk-tag>Legal</vk-tag></vk-stack></vk-scroll-strip>"
          }
        ]
      },
      {
        "id": "row",
        "tag": "vk-row",
        "title": "Row",
        "description": "Flex row with configurable gap and alignment.",
        "attributes": [
          {
            "name": "gap",
            "type": "string",
            "default": "md",
            "values": [
              "xs",
              "sm",
              "md",
              "lg",
              "xl",
              "2xl"
            ]
          },
          {
            "name": "align",
            "type": "string",
            "values": [
              "start",
              "center",
              "end",
              "stretch"
            ]
          },
          {
            "name": "justify",
            "type": "string",
            "values": [
              "start",
              "center",
              "end",
              "between",
              "around"
            ]
          },
          {
            "name": "wrap",
            "type": "boolean",
            "description": "Allow columns to wrap to the next line"
          },
          {
            "name": "stack-sm",
            "type": "boolean",
            "description": "Stack columns vertically when row is narrower than --vk-breakpoint-sm"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-row gap=\"md\"> <vk-col ratio=\"1\">Half</vk-col> <vk-col ratio=\"1\">Half</vk-col> </vk-row> <vk-row gap=\"md\"> <vk-col ratio=\"1\">One third</vk-col> <vk-col ratio=\"1\">One third</vk-col> <vk-col ratio=\"1\">One third</vk-col> </vk-row> <vk-row gap=\"md\"> <vk-col ratio=\"1\">Full width</vk-col> </vk-row>",
        "modulePath": "layout/vk-row.js",
        "moduleDir": "layout",
        "demo": "<vk-stack gap=\"md\"><vk-row gap=\"md\"><vk-col ratio=\"1\"><vk-card padding=\"sm\">Half</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">Half</vk-card></vk-col></vk-row><vk-row gap=\"md\"><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col></vk-row><vk-row gap=\"md\"><vk-col ratio=\"99\"><vk-card padding=\"sm\">Wide (99)</vk-card></vk-col><vk-col ratio=\"34\"><vk-card padding=\"sm\">Narrow (34)</vk-card></vk-col></vk-row></vk-stack>"
      },
      {
        "id": "col",
        "tag": "vk-col",
        "title": "Col",
        "description": "Proportional column for use inside vk-row. Width is relative to sibling ratios (e.g. ratio=\"99\" and ratio=\"34\" → 99:34 split).",
        "attributes": [
          {
            "name": "ratio",
            "type": "number",
            "default": "1",
            "description": "Proportional weight (any positive number)"
          },
          {
            "name": "ratio-sm",
            "type": "number",
            "description": "Ratio override below --vk-breakpoint-sm row width (container query)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-row gap=\"md\"> <vk-col ratio=\"99\">Main</vk-col> <vk-col ratio=\"34\">Sidebar</vk-col> </vk-row>",
        "modulePath": "layout/vk-col.js",
        "moduleDir": "layout",
        "demo": "<vk-row gap=\"md\"><vk-col ratio=\"99\"><vk-card padding=\"sm\">Main (99)</vk-card></vk-col><vk-col ratio=\"34\"><vk-card padding=\"sm\">Sidebar (34)</vk-card></vk-col></vk-row>"
      },
      {
        "id": "stack",
        "tag": "vk-stack",
        "title": "Stack",
        "description": "Flex stack for vertical or horizontal layouts.",
        "attributes": [
          {
            "name": "direction",
            "type": "string",
            "default": "column",
            "values": [
              "column",
              "row",
              "column-reverse",
              "row-reverse"
            ]
          },
          {
            "name": "gap",
            "type": "string",
            "default": "md",
            "values": [
              "xs",
              "sm",
              "md",
              "lg",
              "xl",
              "2xl",
              "none"
            ]
          },
          {
            "name": "align",
            "type": "string",
            "values": [
              "start",
              "center",
              "end",
              "stretch"
            ]
          },
          {
            "name": "justify",
            "type": "string",
            "values": [
              "start",
              "center",
              "end",
              "between",
              "around"
            ]
          },
          {
            "name": "wrap",
            "type": "boolean",
            "description": "Allow wrapping"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-stack gap=\"sm\"> <vk-button>First</vk-button> <vk-button variant=\"secondary\">Second</vk-button> </vk-stack> <vk-stack direction=\"row\" gap=\"sm\" align=\"center\"> <vk-button size=\"sm\">Copy</vk-button> <vk-button size=\"sm\" variant=\"secondary\">Paste</vk-button> </vk-stack>",
        "modulePath": "layout/vk-stack.js",
        "moduleDir": "layout",
        "demo": "<vk-stack direction=\"row\" gap=\"sm\" align=\"center\" wrap><vk-button size=\"sm\">Save</vk-button><vk-button size=\"sm\" variant=\"secondary\">Cancel</vk-button><vk-button size=\"sm\" variant=\"ghost\">Reset</vk-button></vk-stack>",
        "variantDemos": [
          {
            "label": "vertical",
            "html": "<vk-stack gap=\"sm\" align=\"start\"><vk-button size=\"sm\">First</vk-button><vk-button size=\"sm\" variant=\"secondary\">Second</vk-button><vk-button size=\"sm\" variant=\"ghost\">Third</vk-button></vk-stack>"
          },
          {
            "label": "horizontal",
            "html": "<vk-stack direction=\"row\" gap=\"sm\" align=\"center\" wrap><vk-button size=\"sm\">Save</vk-button><vk-button size=\"sm\" variant=\"secondary\">Cancel</vk-button><vk-button size=\"sm\" variant=\"ghost\">Reset</vk-button></vk-stack>"
          },
          {
            "label": "horizontal · spaced",
            "html": "<vk-stack direction=\"row\" gap=\"md\" justify=\"between\" align=\"center\" style=\"max-width:360px\"><vk-text size=\"sm\" weight=\"medium\">Draft saved</vk-text><vk-stack direction=\"row\" gap=\"xs\"><vk-button size=\"sm\" variant=\"ghost\">Discard</vk-button><vk-button size=\"sm\">Publish</vk-button></vk-stack></vk-stack>"
          }
        ]
      },
      {
        "id": "divider",
        "tag": "vk-divider",
        "title": "Divider",
        "description": "Visual separator with optional label.",
        "attributes": [
          {
            "name": "orientation",
            "type": "string",
            "default": "horizontal",
            "values": [
              "horizontal",
              "vertical"
            ]
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "solid",
              "dashed"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional center label"
          }
        ],
        "example": "<vk-divider>Section</vk-divider>",
        "modulePath": "layout/vk-divider.js",
        "moduleDir": "layout",
        "variantDemos": [
          {
            "label": "solid",
            "html": "<vk-divider variant=\"solid\">Solid</vk-divider>"
          },
          {
            "label": "dashed",
            "html": "<vk-divider variant=\"dashed\">Dashed</vk-divider>"
          },
          {
            "label": "vertical",
            "html": "<div style=\"display:flex;align-items:stretch;height:3rem;gap:1rem\"><span>Left</span><vk-divider orientation=\"vertical\"></vk-divider><span>Right</span></div>"
          }
        ]
      },
      {
        "id": "split",
        "tag": "vk-split",
        "title": "Split",
        "description": "Resizable two-pane layout for compare views.",
        "attributes": [
          {
            "name": "direction",
            "type": "string",
            "values": [
              "horizontal",
              "vertical"
            ]
          },
          {
            "name": "resizable",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "start"
          },
          {
            "name": "end"
          }
        ],
        "example": "<vk-split resizable><div slot=\"start\">Before</div><div slot=\"end\">After</div></vk-split>",
        "modulePath": "layout/vk-split.js",
        "moduleDir": "layout",
        "demo": "<vk-split resizable style=\"--vk-split-height:12rem;max-width:480px\"><vk-card slot=\"start\" padding=\"sm\">Panel A</vk-card><vk-card slot=\"end\" padding=\"sm\">Panel B</vk-card></vk-split>",
        "variantDemos": [
          {
            "label": "horizontal",
            "html": "<vk-split resizable style=\"--vk-split-height:10rem;max-width:480px\"><div slot=\"start\">Left</div><div slot=\"end\">Right</div></vk-split>"
          },
          {
            "label": "vertical",
            "html": "<vk-split direction=\"vertical\" resizable style=\"--vk-split-height:14rem;max-width:320px\"><div slot=\"start\">Top</div><div slot=\"end\">Bottom</div></vk-split>"
          }
        ]
      },
      {
        "id": "resize-handle",
        "tag": "vk-resize-handle",
        "title": "Resize Handle",
        "description": "Drag handle for resizing panels (used by vk-dock, vk-split, custom layouts).",
        "attributes": [
          {
            "name": "direction",
            "type": "string",
            "default": "horizontal",
            "values": [
              "horizontal",
              "vertical"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-resize",
            "detail": "{ delta: number } during drag"
          },
          {
            "name": "vk-resize-end",
            "detail": "{ delta: number } when drag ends"
          }
        ],
        "slots": [],
        "example": "<vk-resize-handle direction=\"horizontal\" aria-label=\"Resize\"></vk-resize-handle>",
        "modulePath": "layout/vk-resize-handle.js",
        "moduleDir": "layout",
        "demo": "<div id=\"docsResizeDemo\" style=\"display:flex;height:10rem;max-width:480px;border:1px solid var(--vk-color-border);border-radius:var(--vk-radius-md);overflow:hidden\"><div id=\"docsResizeLeft\" style=\"width:160px;min-width:5rem;max-width:75%;padding:var(--vk-spacing-md);overflow:auto;background:var(--vk-color-surface-sunken)\"><strong>Panel A</strong><p style=\"margin:0.35rem 0 0;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\">Drag the handle or use arrow keys when focused.</p></div><vk-resize-handle id=\"docsResizeHandle\" direction=\"horizontal\" aria-label=\"Resize panels\"></vk-resize-handle><div style=\"flex:1;padding:var(--vk-spacing-md);min-width:0\"><strong>Panel B</strong></div></div>",
        "init": "resizeHandle",
        "variantDemos": [
          {
            "label": "horizontal",
            "html": "<div id=\"docsResizeDemo\" style=\"display:flex;height:10rem;max-width:480px;border:1px solid var(--vk-color-border);border-radius:var(--vk-radius-md);overflow:hidden\"><div id=\"docsResizeLeft\" style=\"width:160px;min-width:5rem;max-width:75%;padding:var(--vk-spacing-md);overflow:auto;background:var(--vk-color-surface-sunken)\"><strong>Panel A</strong><p style=\"margin:0.35rem 0 0;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\">Drag the handle or use arrow keys when focused.</p></div><vk-resize-handle id=\"docsResizeHandle\" direction=\"horizontal\" aria-label=\"Resize panels\"></vk-resize-handle><div style=\"flex:1;padding:var(--vk-spacing-md);min-width:0\"><strong>Panel B</strong></div></div>"
          },
          {
            "label": "vertical",
            "html": "<div id=\"docsResizeVertDemo\" style=\"display:flex;flex-direction:column;height:14rem;max-width:320px;border:1px solid var(--vk-color-border);border-radius:var(--vk-radius-md);overflow:hidden\"><div id=\"docsResizeTop\" style=\"height:96px;min-height:3rem;max-height:75%;padding:var(--vk-spacing-md);overflow:auto;background:var(--vk-color-surface-sunken)\">Top panel</div><vk-resize-handle id=\"docsResizeVertHandle\" direction=\"vertical\" aria-label=\"Resize panels\"></vk-resize-handle><div style=\"flex:1;padding:var(--vk-spacing-md);min-height:0\">Bottom panel</div></div>"
          }
        ]
      },
      {
        "id": "page-header",
        "tag": "vk-page-header",
        "title": "Page Header",
        "description": "Tool page shell with title, description, breadcrumb, and actions.",
        "attributes": [
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "breadcrumb"
          },
          {
            "name": "actions"
          }
        ],
        "example": "<vk-page-header title=\"Research Dashboard\" description=\"Compare findings.\"><vk-button slot=\"actions\" size=\"sm\">Export</vk-button></vk-page-header>",
        "modulePath": "layout/vk-page-header.js",
        "moduleDir": "layout",
        "demo": "<vk-page-header title=\"Idea Explorer\" description=\"Quick prototype for visualizing concepts.\"><vk-button slot=\"actions\" size=\"sm\" variant=\"secondary\">Share</vk-button><vk-button slot=\"actions\" size=\"sm\">Save</vk-button></vk-page-header>"
      },
      {
        "id": "toolbar",
        "tag": "vk-toolbar",
        "title": "Toolbar",
        "description": "Sticky action bar with start/center/end slots.",
        "attributes": [
          {
            "name": "sticky",
            "type": "boolean"
          },
          {
            "name": "position",
            "type": "string",
            "values": [
              "top",
              "bottom"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "start"
          },
          {
            "name": "center"
          },
          {
            "name": "end"
          }
        ],
        "example": "<vk-toolbar sticky><vk-button slot=\"start\" size=\"sm\">Back</vk-button><vk-button slot=\"end\" size=\"sm\">Save</vk-button></vk-toolbar>",
        "modulePath": "layout/vk-toolbar.js",
        "moduleDir": "layout",
        "demo": "<vk-toolbar><span slot=\"start\" style=\"font-weight:600\">Tool</span><vk-button slot=\"end\" size=\"sm\" variant=\"secondary\">Reset</vk-button><vk-button slot=\"end\" size=\"sm\">Run</vk-button></vk-toolbar>"
      },
      {
        "id": "filter-bar",
        "tag": "vk-filter-bar",
        "title": "Filter Bar",
        "description": "Search + tags + actions layout for explorers.",
        "attributes": [],
        "events": [],
        "slots": [
          {
            "name": "search"
          },
          {
            "name": "tags"
          },
          {
            "name": "actions"
          }
        ],
        "example": "<vk-filter-bar><vk-search slot=\"search\"></vk-search><vk-tag slot=\"tags\" removable>Active</vk-tag></vk-filter-bar>",
        "modulePath": "layout/vk-filter-bar.js",
        "moduleDir": "layout",
        "demo": "<vk-filter-bar style=\"max-width:520px\"><vk-search slot=\"search\" placeholder=\"Filter…\"></vk-search><vk-tag slot=\"tags\" removable>2026</vk-tag><vk-button slot=\"actions\" size=\"sm\" variant=\"ghost\">Clear</vk-button></vk-filter-bar>"
      },
      {
        "id": "divider-grid",
        "tag": "vk-divider-grid",
        "title": "Divider Grid",
        "description": "CSS grid with 1px gap dividers and optional outer frame.",
        "attributes": [
          {
            "name": "columns",
            "type": "number",
            "description": "Column count (default 1)"
          },
          {
            "name": "rows",
            "type": "number",
            "description": "Row count (optional; auto when omitted)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Inset cell children"
          }
        ],
        "example": "<vk-divider-grid columns=\"2\" rows=\"2\"><vk-inset-cell>Used 8 GiB</vk-inset-cell></vk-divider-grid>",
        "modulePath": "layout/vk-divider-grid.js",
        "moduleDir": "layout"
      },
      {
        "id": "divider-stack",
        "tag": "vk-divider-stack",
        "title": "Divider Stack",
        "description": "Vertical stack with 1px gap dividers and optional outer frame.",
        "attributes": [],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Divider grids, inset cells, or other framed blocks"
          }
        ],
        "example": "<vk-divider-stack><vk-divider-grid columns=\"3\">...</vk-divider-grid><vk-inset-cell>...</vk-inset-cell></vk-divider-stack>",
        "modulePath": "layout/vk-divider-stack.js",
        "moduleDir": "layout"
      },
      {
        "id": "inset-cell",
        "tag": "vk-inset-cell",
        "title": "Inset Cell",
        "description": "Padded inset surface for divider grid/stack children.",
        "attributes": [],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Cell content"
          }
        ],
        "example": "<vk-inset-cell><vk-text>Download 42 Mb/s</vk-text></vk-inset-cell>",
        "modulePath": "layout/vk-inset-cell.js",
        "moduleDir": "layout"
      }
    ]
  },
  {
    "id": "typography",
    "label": "Typography",
    "description": "Headings, text, and code display.",
    "components": [
      {
        "id": "heading",
        "tag": "vk-heading",
        "title": "Heading",
        "description": "Semantic heading with display typography.",
        "attributes": [
          {
            "name": "level",
            "type": "number",
            "default": "2",
            "description": "Heading level 1–6"
          },
          {
            "name": "align",
            "type": "string",
            "values": [
              "left",
              "center",
              "right"
            ]
          },
          {
            "name": "color",
            "type": "string",
            "values": [
              "default",
              "secondary",
              "muted",
              "primary"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-heading level=\"1\">Page title</vk-heading>",
        "modulePath": "typography/vk-heading.js",
        "moduleDir": "typography"
      },
      {
        "id": "text",
        "tag": "vk-text",
        "title": "Text",
        "description": "Styled inline or block text.",
        "attributes": [
          {
            "name": "size",
            "type": "string",
            "values": [
              "xs",
              "sm",
              "base",
              "lg",
              "xl"
            ]
          },
          {
            "name": "weight",
            "type": "string",
            "values": [
              "normal",
              "medium",
              "semibold",
              "bold"
            ]
          },
          {
            "name": "color",
            "type": "string",
            "values": [
              "default",
              "secondary",
              "muted",
              "primary",
              "danger",
              "success"
            ]
          },
          {
            "name": "truncate",
            "type": "boolean",
            "description": "Single-line ellipsis"
          },
          {
            "name": "as",
            "type": "string"
          },
          {
            "name": "align",
            "type": "string",
            "values": [
              "left",
              "center",
              "right"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-text size=\"lg\" weight=\"medium\">Lead paragraph</vk-text>",
        "modulePath": "typography/vk-text.js",
        "moduleDir": "typography"
      },
      {
        "id": "code",
        "tag": "vk-code",
        "title": "Code",
        "description": "Inline or block code snippet.",
        "attributes": [
          {
            "name": "block",
            "type": "boolean",
            "description": "Block display with padding"
          },
          {
            "name": "theme",
            "type": "string",
            "values": [
              "light",
              "dark"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-code>npm install</vk-code> <vk-code block theme=\"dark\">const x = 1;</vk-code>",
        "modulePath": "typography/vk-code.js",
        "moduleDir": "typography",
        "demo": "<vk-code>npm run dev</vk-code><vk-code block theme=\"dark\" style=\"margin-top:0.5rem;display:block\">const app = \"slopkit-ui\";</vk-code>",
        "variantDemos": [
          {
            "label": "inline",
            "html": "<vk-code>npm run dev</vk-code>"
          },
          {
            "label": "block · light",
            "html": "<vk-code block>const x = 1;</vk-code>"
          },
          {
            "label": "block · dark",
            "html": "<vk-code block theme=\"dark\">const x = 1;</vk-code>"
          }
        ]
      },
      {
        "id": "blockquote",
        "tag": "vk-blockquote",
        "title": "Blockquote",
        "description": "Quoted text with optional citation.",
        "attributes": [],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Quote body"
          },
          {
            "name": "cite",
            "description": "Attribution"
          }
        ],
        "example": "<vk-blockquote> Design is how it works. <span slot=\"cite\">Steve Jobs</span> </vk-blockquote>",
        "modulePath": "typography/vk-blockquote.js",
        "moduleDir": "typography"
      },
      {
        "id": "source-code",
        "tag": "vk-source-code",
        "title": "Source Code",
        "description": "Syntax-highlighted code block with vk-copy button.",
        "attributes": [
          {
            "name": "code",
            "type": "string",
            "description": "Source text (or use slot)"
          },
          {
            "name": "language",
            "type": "string",
            "default": "text",
            "description": "Language: html, js, json"
          },
          {
            "name": "lang",
            "type": "string",
            "description": "Deprecated alias of `language`. `lang` is the global attribute for the human language of the content, so a value like `html` fails accessibility checks."
          },
          {
            "name": "linenumbers",
            "type": "boolean",
            "description": "Show line numbers"
          },
          {
            "name": "wrap",
            "type": "boolean",
            "description": "Soft-wrap long lines instead of horizontal scroll"
          },
          {
            "name": "theme",
            "type": "string",
            "values": [
              "light",
              "dark"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Code content"
          }
        ],
        "example": "<vk-source-code language=\"html\" linenumbers>&lt;vk-button variant=\"primary\"&gt;Save&lt;/vk-button&gt;</vk-source-code>",
        "modulePath": "typography/vk-source-code.js",
        "moduleDir": "typography",
        "demo": "<vk-source-code language=\"html\" linenumbers code=\"<vk-card padding='md'>\n  <span slot='header'>Title</span>\n  Card body\n</vk-card>\"></vk-source-code>",
        "variantDemos": [
          {
            "label": "html · line numbers",
            "html": "<vk-source-code language=\"html\" linenumbers code=\"<vk-button variant='primary'>Save</vk-button>\n<vk-input label='Email' type='email'></vk-input>\"></vk-source-code>"
          },
          {
            "label": "javascript",
            "html": "<vk-source-code language=\"js\" linenumbers>import \"@slopkit/vk-all.js\";\n\nconst btn = document.querySelector(\"vk-button\");\nbtn.addEventListener(\"click\", () => console.log(\"clicked\"));</vk-source-code>"
          },
          {
            "label": "json",
            "html": "<vk-source-code language=\"json\" linenumbers>{ \"name\": \"Ada\", \"roles\": [\"eng\", \"lead\"], \"active\": true }</vk-source-code>"
          },
          {
            "label": "dark",
            "html": "<vk-source-code theme=\"dark\" language=\"js\" linenumbers code=\"const theme = getTheme();\\nsetTheme(theme === 'dark' ? 'light' : 'dark');\"></vk-source-code>"
          }
        ]
      },
      {
        "id": "markdown",
        "tag": "vk-markdown",
        "title": "Markdown",
        "description": "Lightweight markdown renderer for research notes. Supports headings, lists, quotes, fenced code, links and images (`![alt](url)`); output is sanitized. Set the `source` property for raw markdown taken as-is (wins over `content` and slotted text).",
        "attributes": [
          {
            "name": "content",
            "type": "string"
          },
          {
            "name": "prose",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-markdown content=\"# Title\\n\\nParagraph with **bold** and `code`.\"></vk-markdown>",
        "modulePath": "typography/vk-markdown.js",
        "moduleDir": "typography",
        "demo": "<vk-markdown prose content=\"# Research Summary\\n\\n- Finding one\\n- Finding two\\n\\n> Key takeaway\"></vk-markdown>"
      },
      {
        "id": "link",
        "tag": "vk-link",
        "title": "Link",
        "description": "Styled link with optional external indicator.",
        "attributes": [
          {
            "name": "href",
            "type": "string"
          },
          {
            "name": "external",
            "type": "boolean"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "default",
              "muted"
            ]
          },
          {
            "name": "target",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-link href=\"https://example.com\" external>Documentation</vk-link>",
        "modulePath": "typography/vk-link.js",
        "moduleDir": "typography",
        "demo": "<vk-link href=\"https://example.com\" external>Read the source</vk-link>"
      },
      {
        "id": "highlight",
        "tag": "vk-highlight",
        "title": "Highlight",
        "description": "Highlight search terms inside text.",
        "attributes": [
          {
            "name": "text",
            "type": "string"
          },
          {
            "name": "query",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-highlight text=\"Hello world\" query=\"world\"></vk-highlight>",
        "modulePath": "typography/vk-highlight.js",
        "moduleDir": "typography",
        "demo": "<vk-highlight query=\"keyword\">Filter results by keyword in this sentence.</vk-highlight>"
      },
      {
        "id": "citation",
        "tag": "vk-citation",
        "title": "Citation",
        "description": "Research source block with author, title, and URL.",
        "attributes": [
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "author",
            "type": "string"
          },
          {
            "name": "url",
            "type": "string"
          },
          {
            "name": "date",
            "type": "string"
          },
          {
            "name": "compact",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-citation title=\"Paper Title\" author=\"Ada Lovelace\" url=\"https://example.com\" date=\"2026\"></vk-citation>",
        "modulePath": "typography/vk-citation.js",
        "moduleDir": "typography",
        "demo": "<vk-citation title=\"Design Systems Handbook\" author=\"Team\" url=\"https://example.com\" date=\"2026-01-15\"></vk-citation>"
      },
      {
        "id": "diff",
        "tag": "vk-diff",
        "title": "Diff",
        "description": "Unified or split text/code diff viewer.",
        "attributes": [
          {
            "name": "before",
            "type": "string"
          },
          {
            "name": "after",
            "type": "string"
          },
          {
            "name": "mode",
            "type": "string",
            "values": [
              "unified",
              "split"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-diff before=\"line one\" after=\"line two\"></vk-diff>",
        "modulePath": "data-display/vk-diff.js",
        "moduleDir": "data-display",
        "demo": "<vk-diff before=\"const x = 1;\nconst y = 2;\" after=\"const x = 1;\nconst y = 3;\" style=\"max-width:480px\"></vk-diff>",
        "variantDemos": [
          {
            "label": "unified",
            "html": "<vk-diff before=\"alpha\nbeta\" after=\"alpha\ngamma\" style=\"max-width:400px\"></vk-diff>"
          },
          {
            "label": "split",
            "html": "<vk-diff mode=\"split\" before=\"Before text\" after=\"After text\" style=\"max-width:480px\"></vk-diff>"
          }
        ]
      }
    ]
  },
  {
    "id": "forms",
    "label": "Forms",
    "description": "Inputs, buttons, and form controls.",
    "components": [
      {
        "id": "button",
        "tag": "vk-button",
        "title": "Button",
        "description": "Primary action button with variants and sizes. `href` renders a link; `type=\"submit\"` submits the enclosing form with `name`/`value` as the submitter. Server-rendered forms that must work without JS: slot a native `<button>` or `<a>`.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "primary",
            "values": [
              "primary",
              "secondary",
              "subtle",
              "ghost",
              "danger"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "type",
            "type": "string",
            "default": "button",
            "values": [
              "button",
              "submit",
              "reset"
            ]
          },
          {
            "name": "href",
            "type": "string",
            "description": "Render as a link with button styling"
          },
          {
            "name": "target",
            "type": "string",
            "description": "Link target (with href)"
          },
          {
            "name": "rel",
            "type": "string",
            "description": "Link rel (with href)"
          },
          {
            "name": "download",
            "type": "string",
            "description": "Link download (with href)"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Submitter name sent with the form (type=submit)"
          },
          {
            "name": "value",
            "type": "string",
            "description": "Submitter value sent with the form (type=submit)"
          },
          {
            "name": "form",
            "type": "string",
            "description": "Id of the form to submit when not nested in it"
          },
          {
            "name": "formaction",
            "type": "string"
          },
          {
            "name": "formmethod",
            "type": "string"
          },
          {
            "name": "formnovalidate",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "loading",
            "type": "boolean",
            "description": "Shows spinner and disables"
          },
          {
            "name": "block",
            "type": "boolean",
            "description": "Full width"
          },
          {
            "name": "icon",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Label content, or a native `<button>` / `<a>` (no-JS path)"
          }
        ],
        "example": "<vk-button variant=\"primary\">Save</vk-button> <vk-button href=\"/docs\" variant=\"secondary\">Docs</vk-button> <form method=\"post\"><vk-button type=\"submit\" name=\"intent\" value=\"publish\">Publish</vk-button></form> <vk-button variant=\"primary\"><button type=\"submit\" name=\"intent\" value=\"draft\">Save draft</button></vk-button>",
        "modulePath": "forms/vk-button.js",
        "moduleDir": "forms",
        "demo": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-button>Primary</vk-button><vk-button variant=\"secondary\">Secondary</vk-button><vk-button variant=\"subtle\">Subtle</vk-button><vk-button loading>Loading</vk-button></div>",
        "variantDemos": [
          {
            "label": "link (href)",
            "html": "<vk-button href=\"#/forms/button\" variant=\"secondary\">Read the docs</vk-button>"
          },
          {
            "label": "submit with name/value",
            "html": "<form method=\"post\" onsubmit=\"event.preventDefault()\" style=\"display:flex;gap:0.5rem\"><vk-button type=\"submit\" name=\"intent\" value=\"publish\" variant=\"primary\">Publish</vk-button><vk-button type=\"submit\" name=\"intent\" value=\"draft\" variant=\"secondary\">Save draft</vk-button></form>"
          },
          {
            "label": "slotted native button",
            "html": "<vk-button variant=\"primary\"><button type=\"button\">Works without JS</button></vk-button>"
          },
          {
            "label": "primary",
            "html": "<vk-button variant=\"primary\">Primary</vk-button>"
          },
          {
            "label": "secondary",
            "html": "<vk-button variant=\"secondary\">Secondary</vk-button>"
          },
          {
            "label": "subtle",
            "html": "<vk-button variant=\"subtle\">Subtle</vk-button>"
          },
          {
            "label": "ghost",
            "html": "<vk-button variant=\"ghost\">Ghost</vk-button>"
          },
          {
            "label": "danger",
            "html": "<vk-button variant=\"danger\">Danger</vk-button>"
          },
          {
            "label": "Sizes",
            "html": "<div style=\"display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap\"><vk-button size=\"sm\">Small</vk-button><vk-button size=\"md\">Medium</vk-button><vk-button size=\"lg\">Large</vk-button><vk-button loading>Loading</vk-button></div>"
          }
        ]
      },
      {
        "id": "toggle-button",
        "tag": "vk-toggle-button",
        "title": "Toggle Button",
        "description": "Toggle button with on/off pressed state.",
        "attributes": [
          {
            "name": "pressed",
            "type": "boolean"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "ghost",
            "values": [
              "ghost",
              "secondary",
              "subtle"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "icon",
            "type": "boolean",
            "description": "Square icon-only padding"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "label-on",
            "type": "string",
            "description": "Accessible label when pressed (icon-only)"
          },
          {
            "name": "label-off",
            "type": "string",
            "description": "Accessible label when not pressed (icon-only)"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ pressed: boolean }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Label or icon content"
          }
        ],
        "example": "<vk-toggle-button pressed label-off=\"Pin\" label-on=\"Unpin\"><vk-icon name=\"pin\" size=\"18\"></vk-icon></vk-toggle-button>",
        "modulePath": "forms/vk-toggle-button.js",
        "moduleDir": "forms",
        "demo": "<vk-toggle-button label-off=\"Pin\" label-on=\"Unpin\"><vk-icon name=\"pin\" size=\"18\"></vk-icon></vk-toggle-button>",
        "variantDemos": [
          {
            "label": "icon",
            "html": "<vk-toggle-button icon variant=\"ghost\" label-off=\"Pin panel\" label-on=\"Unpin panel\"><vk-icon name=\"pin\" size=\"18\"></vk-icon></vk-toggle-button>"
          },
          {
            "label": "text",
            "html": "<vk-toggle-button variant=\"secondary\">Bold</vk-toggle-button>"
          },
          {
            "label": "pressed",
            "html": "<vk-toggle-button pressed variant=\"subtle\" label-off=\"Pin\" label-on=\"Unpin\"><vk-icon name=\"pin\" size=\"18\"></vk-icon> Pinned</vk-toggle-button>"
          }
        ]
      },
      {
        "id": "input",
        "tag": "vk-input",
        "title": "Input",
        "description": "Text input with label, hint, and validation. Server-rendered forms: slot a native `<input>` (posts without JS, autofill works); without one the element is form-associated.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "type",
            "type": "string",
            "default": "text"
          },
          {
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (form-associated mode)"
          },
          {
            "name": "autocomplete",
            "type": "string",
            "description": "Forwarded to the inner input (form-associated mode)"
          },
          {
            "name": "minlength",
            "type": "number"
          },
          {
            "name": "maxlength",
            "type": "number"
          },
          {
            "name": "pattern",
            "type": "string"
          },
          {
            "name": "inputmode",
            "type": "string"
          },
          {
            "name": "autofocus",
            "type": "boolean"
          },
          {
            "name": "hint",
            "type": "string",
            "description": "Helper text below input"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "required",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "outlined",
            "values": [
              "outlined",
              "filled"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-input",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional native `<input>` (primary path for server-rendered forms)"
          },
          {
            "name": "label",
            "description": "Optional `<label>` (otherwise generated from `label`)"
          },
          {
            "name": "prefix",
            "description": "Content before the input"
          },
          {
            "name": "suffix",
            "description": "Content after the input"
          }
        ],
        "example": "<form method=\"post\"> <vk-input label=\"Email\" hint=\"We never share your email\"><input name=\"email\" type=\"email\" autocomplete=\"email\" required></vk-input> </form> <vk-input label=\"Search\" name=\"q\" placeholder=\"Search…\"></vk-input>",
        "modulePath": "forms/vk-input.js",
        "moduleDir": "forms",
        "demo": "<vk-input label=\"Name\" placeholder=\"Enter your name\" style=\"max-width:320px\"></vk-input>",
        "variantDemos": [
          {
            "label": "slotted native input",
            "html": "<form method=\"post\" style=\"max-width:320px\"><vk-input label=\"Email\" hint=\"Server-rendered: posts without JS, autofill sees it\"><input name=\"email\" type=\"email\" autocomplete=\"email\" placeholder=\"you@example.com\"></vk-input></form>"
          },
          {
            "label": "form-associated",
            "html": "<vk-input label=\"Name\" name=\"name\" autocomplete=\"name\" placeholder=\"Enter your name\" style=\"max-width:320px\"></vk-input>"
          },
          {
            "label": "error",
            "html": "<vk-input label=\"Password\" error=\"At least 8 characters\" style=\"max-width:320px\"><input name=\"password\" type=\"password\" autocomplete=\"new-password\"></vk-input>"
          },
          {
            "label": "prefix",
            "html": "<vk-input label=\"Website\" style=\"max-width:320px\"><span slot=\"prefix\">https://</span><input name=\"site\" autocomplete=\"url\"></vk-input>"
          }
        ]
      },
      {
        "id": "select",
        "tag": "vk-select",
        "title": "Select",
        "description": "Dropdown select with JSON or CSV options. Server-rendered forms: slot a native `<select>` with `<option>`s; without one the element is form-associated.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (form-associated mode)"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON array or comma-separated labels"
          },
          {
            "name": "autocomplete",
            "type": "string"
          },
          {
            "name": "hint",
            "type": "string"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "required",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional native `<select>` (primary path for server-rendered forms)"
          },
          {
            "name": "label",
            "description": "Optional `<label>` (otherwise generated from `label`)"
          }
        ],
        "example": "<vk-select label=\"Country\"><select name=\"country\" autocomplete=\"country\"><option value=\"pl\">Poland</option><option value=\"de\">Germany</option></select></vk-select> <vk-select label=\"Role\" name=\"role\" options='[{\"label\":\"Engineer\",\"value\":\"eng\"},{\"label\":\"Designer\",\"value\":\"des\"}]'></vk-select>",
        "modulePath": "forms/vk-select.js",
        "moduleDir": "forms",
        "demo": "<vk-select label=\"Role\" options=\"Engineer,Designer,PM\" style=\"max-width:280px\"></vk-select>",
        "variantDemos": [
          {
            "label": "slotted native select",
            "html": "<vk-select label=\"Country\" style=\"max-width:280px\"><select name=\"country\" autocomplete=\"country\"><option value=\"pl\">Poland</option><option value=\"de\">Germany</option><option value=\"fr\">France</option></select></vk-select>"
          },
          {
            "label": "options attribute",
            "html": "<vk-select label=\"Role\" name=\"role\" options=\"Engineer,Designer,PM\" style=\"max-width:280px\"></vk-select>"
          }
        ]
      },
      {
        "id": "checkbox",
        "tag": "vk-checkbox",
        "title": "Checkbox",
        "description": "Toggle checkbox with optional indeterminate state. Server-rendered forms: slot a native `<input type=\"checkbox\">` plus its label text; without one the element is form-associated.",
        "attributes": [
          {
            "name": "checked",
            "type": "boolean"
          },
          {
            "name": "indeterminate",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "required",
            "type": "boolean"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (form-associated mode)"
          },
          {
            "name": "value",
            "type": "string",
            "default": "on",
            "description": "Submitted value when checked (form-associated mode)"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ checked: boolean }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Label text, and optionally a native `<input type=\"checkbox\">` (primary path for server-rendered forms)"
          }
        ],
        "example": "<vk-checkbox><input type=\"checkbox\" name=\"newsletter\" value=\"yes\"> Subscribe to newsletter</vk-checkbox> <vk-checkbox name=\"terms\" required>I accept the terms</vk-checkbox>",
        "modulePath": "forms/vk-checkbox.js",
        "moduleDir": "forms",
        "variantDemos": [
          {
            "label": "slotted native checkbox",
            "html": "<vk-checkbox><input type=\"checkbox\" name=\"newsletter\" value=\"yes\" checked> Subscribe to the newsletter</vk-checkbox>"
          },
          {
            "label": "vertical",
            "html": "<vk-stack gap=\"sm\" align=\"start\"><vk-checkbox checked>Email notifications</vk-checkbox><vk-checkbox>Push notifications</vk-checkbox><vk-checkbox>SMS alerts</vk-checkbox></vk-stack>"
          },
          {
            "label": "horizontal",
            "html": "<vk-stack direction=\"row\" gap=\"md\" align=\"center\" wrap><vk-checkbox checked>Email</vk-checkbox><vk-checkbox>Push</vk-checkbox><vk-checkbox>SMS</vk-checkbox></vk-stack>"
          },
          {
            "label": "indeterminate",
            "html": "<vk-checkbox indeterminate>Select all</vk-checkbox>"
          }
        ]
      },
      {
        "id": "radio",
        "tag": "vk-radio",
        "title": "Radio",
        "description": "Radio button for grouped selection.",
        "attributes": [
          {
            "name": "name",
            "type": "string",
            "description": "Group name"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "checked",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Label text"
          }
        ],
        "example": "<vk-radio name=\"plan\" value=\"monthly\" checked>Monthly</vk-radio> <vk-radio name=\"plan\" value=\"yearly\">Yearly</vk-radio>",
        "modulePath": "forms/vk-radio.js",
        "moduleDir": "forms",
        "variantDemos": [
          {
            "label": "vertical",
            "html": "<vk-stack gap=\"sm\" align=\"start\"><vk-radio name=\"docs-plan-v\" value=\"monthly\" checked>Monthly</vk-radio><vk-radio name=\"docs-plan-v\" value=\"yearly\">Yearly</vk-radio><vk-radio name=\"docs-plan-v\" value=\"lifetime\">Lifetime</vk-radio></vk-stack>"
          },
          {
            "label": "horizontal",
            "html": "<vk-stack direction=\"row\" gap=\"md\" align=\"center\" wrap><vk-radio name=\"docs-plan-h\" value=\"monthly\" checked>Monthly</vk-radio><vk-radio name=\"docs-plan-h\" value=\"yearly\">Yearly</vk-radio><vk-radio name=\"docs-plan-h\" value=\"lifetime\">Lifetime</vk-radio></vk-stack>"
          }
        ]
      },
      {
        "id": "switch",
        "tag": "vk-switch",
        "title": "Switch",
        "description": "On/off toggle switch.",
        "attributes": [
          {
            "name": "checked",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "size",
            "type": "string",
            "values": [
              "sm",
              "md"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ checked: boolean }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Label text"
          }
        ],
        "example": "<vk-switch checked>Notifications</vk-switch>",
        "modulePath": "forms/vk-switch.js",
        "moduleDir": "forms"
      },
      {
        "id": "form",
        "tag": "vk-form",
        "title": "Form",
        "description": "Form wrapper with validation and submit handling.",
        "attributes": [],
        "events": [
          {
            "name": "vk-submit",
            "detail": "{ data: Record<string, string> }"
          },
          {
            "name": "vk-error",
            "detail": "{ errors: Array }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Form fields"
          }
        ],
        "example": "<vk-form id=\"myForm\"> <vk-input label=\"Name\" name=\"name\" required></vk-input> <vk-button type=\"submit\">Submit</vk-button> </vk-form>",
        "modulePath": "forms/vk-form.js",
        "moduleDir": "forms",
        "demo": "<vk-form id=\"docsForm\" style=\"max-width:320px\"><vk-input label=\"Email\" name=\"email\" type=\"email\" required></vk-input><vk-button type=\"submit\" style=\"margin-top:0.5rem\">Submit</vk-button></vk-form><vk-toast id=\"docsFormToast\" position=\"bottom-right\"></vk-toast>",
        "init": "form"
      },
      {
        "id": "rating",
        "tag": "vk-rating",
        "title": "Rating",
        "description": "Star rating control with keyboard support.",
        "attributes": [
          {
            "name": "value",
            "type": "number",
            "default": "0"
          },
          {
            "name": "max",
            "type": "number",
            "default": "5"
          },
          {
            "name": "readonly",
            "type": "boolean"
          },
          {
            "name": "show-value",
            "type": "boolean"
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg",
              "xl"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: number }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-rating value=\"3.5\" show-value></vk-rating>",
        "modulePath": "forms/vk-rating.js",
        "moduleDir": "forms"
      },
      {
        "id": "fieldset",
        "tag": "vk-fieldset",
        "title": "Fieldset",
        "description": "Grouped form fields with legend and error.",
        "attributes": [
          {
            "name": "label",
            "type": "string",
            "description": "Legend text"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "error",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-fieldset label=\"Shipping address\" description=\"Where should we send your order?\"> <vk-input label=\"Street\" name=\"street\"></vk-input> <vk-select label=\"Country\" name=\"country\" options=\"US,CA,UK\"></vk-select> </vk-fieldset> <vk-fieldset label=\"Notifications\"> <vk-switch checked>Email updates</vk-switch> <vk-checkbox>SMS alerts</vk-checkbox> </vk-fieldset>",
        "modulePath": "forms/vk-fieldset.js",
        "moduleDir": "forms",
        "demo": "<vk-stack gap=\"lg\" style=\"max-width:440px\"><vk-fieldset label=\"Shipping address\" description=\"Where should we send your order?\"><vk-input label=\"Street\" name=\"street\" placeholder=\"123 Main St\"></vk-input><vk-row gap=\"sm\"><vk-col ratio=\"1\"><vk-input label=\"City\" name=\"city\"></vk-input></vk-col><vk-col ratio=\"1\"><vk-input label=\"Postal code\" name=\"zip\"></vk-input></vk-col></vk-row><vk-select label=\"Country\" options=\"United States,Canada,United Kingdom\"></vk-select><vk-textarea label=\"Delivery notes\" rows=\"2\" placeholder=\"Gate code, buzzer, etc.\"></vk-textarea></vk-fieldset><vk-fieldset label=\"Delivery options\" description=\"Choose how you'd like to receive updates.\"><vk-switch checked>Send tracking updates</vk-switch><vk-checkbox checked>SMS notifications</vk-checkbox><vk-checkbox>Leave package at door</vk-checkbox></vk-fieldset></vk-stack>",
        "variantDemos": [
          {
            "label": "shipping address",
            "html": "<vk-fieldset label=\"Shipping address\" description=\"Where should we send your order?\" style=\"max-width:440px\"><vk-input label=\"Street\" name=\"street\" placeholder=\"123 Main St\"></vk-input><vk-row gap=\"sm\"><vk-col ratio=\"1\"><vk-input label=\"City\" name=\"city\"></vk-input></vk-col><vk-col ratio=\"1\"><vk-input label=\"Postal code\" name=\"zip\"></vk-input></vk-col></vk-row><vk-select label=\"Country\" options=\"United States,Canada,United Kingdom\"></vk-select><vk-textarea label=\"Delivery notes\" rows=\"2\" placeholder=\"Gate code, buzzer, etc.\"></vk-textarea></vk-fieldset>"
          },
          {
            "label": "delivery options",
            "html": "<vk-fieldset label=\"Delivery options\" description=\"Choose how you'd like to receive updates.\" style=\"max-width:440px\"><vk-switch checked>Send tracking updates</vk-switch><vk-checkbox checked>SMS notifications</vk-checkbox><vk-checkbox>Leave package at door</vk-checkbox><vk-checkbox>Require signature</vk-checkbox></vk-fieldset>"
          },
          {
            "label": "with error",
            "html": "<vk-fieldset label=\"Payment\" description=\"Card details for checkout.\" error=\"Card number is invalid.\" style=\"max-width:440px\"><vk-input label=\"Name on card\" name=\"card-name\"></vk-input><vk-input label=\"Card number\" name=\"card-number\" error=\"Enter a valid 16-digit number\"></vk-input><vk-row gap=\"sm\"><vk-col ratio=\"1\"><vk-input label=\"Expiry\" name=\"expiry\" placeholder=\"MM/YY\"></vk-input></vk-col><vk-col ratio=\"1\"><vk-input label=\"CVC\" name=\"cvc\"></vk-input></vk-col></vk-row></vk-fieldset>"
          }
        ]
      },
      {
        "id": "item-group",
        "tag": "vk-item-group",
        "title": "Item Group",
        "description": "Joins controls into a single segmented surface — adjacent borders, shared corners, no double shadows.",
        "attributes": [
          {
            "name": "direction",
            "type": "string",
            "default": "horizontal",
            "values": [
              "horizontal",
              "vertical"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Buttons, inputs, selects, badges, or other controls"
          }
        ],
        "example": "<vk-item-group direction=\"horizontal\"> <vk-button size=\"sm\" variant=\"secondary\">Left</vk-button> <vk-button size=\"sm\" variant=\"secondary\">Right</vk-button> </vk-item-group>",
        "modulePath": "forms/vk-item-group.js",
        "moduleDir": "forms",
        "variantDemos": [
          {
            "label": "horizontal · buttons",
            "html": "<vk-item-group direction=\"horizontal\"><vk-button size=\"sm\" variant=\"secondary\">Copy</vk-button><vk-button size=\"sm\" variant=\"secondary\">Cut</vk-button><vk-button size=\"sm\" variant=\"secondary\">Paste</vk-button></vk-item-group>"
          },
          {
            "label": "segmented control",
            "html": "<vk-item-group direction=\"horizontal\"><vk-button size=\"sm\" variant=\"secondary\">Day</vk-button><vk-button size=\"sm\" variant=\"primary\">Week</vk-button><vk-button size=\"sm\" variant=\"secondary\">Month</vk-button></vk-item-group>"
          },
          {
            "label": "vertical · buttons",
            "html": "<vk-item-group direction=\"vertical\"><vk-button size=\"sm\" variant=\"secondary\">Top</vk-button><vk-button size=\"sm\" variant=\"secondary\">Middle</vk-button><vk-button size=\"sm\" variant=\"secondary\">Bottom</vk-button></vk-item-group>"
          },
          {
            "label": "search field",
            "html": "<vk-item-group direction=\"horizontal\"><vk-input placeholder=\"Search…\" style=\"flex:1;min-width:12rem\"></vk-input><vk-button size=\"sm\" variant=\"secondary\" icon aria-label=\"Search\"><vk-icon name=\"search\"></vk-icon></vk-button></vk-item-group>"
          },
          {
            "label": "select + input",
            "html": "<vk-item-group direction=\"horizontal\"><vk-select options=\"USD,EUR,GBP\" style=\"min-width:5.5rem\"></vk-select><vk-input placeholder=\"Amount\" style=\"flex:1;min-width:8rem\"></vk-input></vk-item-group>"
          },
          {
            "label": "badges",
            "html": "<vk-item-group direction=\"horizontal\"><vk-badge variant=\"neutral\">Draft</vk-badge><vk-badge variant=\"neutral\">Review</vk-badge><vk-badge variant=\"primary\">Published</vk-badge></vk-item-group>"
          }
        ]
      },
      {
        "id": "textarea",
        "tag": "vk-textarea",
        "title": "Textarea",
        "description": "Multi-line text input for prompts, notes, and JSON paste. Server-rendered forms: slot a native `<textarea>`; without one the element is form-associated.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (form-associated mode)"
          },
          {
            "name": "rows",
            "type": "number",
            "default": "4"
          },
          {
            "name": "minlength",
            "type": "number"
          },
          {
            "name": "maxlength",
            "type": "number",
            "description": "Also shows a character counter"
          },
          {
            "name": "autocomplete",
            "type": "string"
          },
          {
            "name": "autofocus",
            "type": "boolean"
          },
          {
            "name": "resize",
            "type": "string",
            "values": [
              "none",
              "vertical",
              "both"
            ]
          },
          {
            "name": "hint",
            "type": "string"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "required",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-input",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional native `<textarea>` (primary path for server-rendered forms)"
          },
          {
            "name": "label",
            "description": "Optional `<label>` (otherwise generated from `label`)"
          }
        ],
        "example": "<vk-textarea label=\"Notes\" hint=\"Markdown is fine\"><textarea name=\"notes\" rows=\"5\" maxlength=\"500\"></textarea></vk-textarea> <vk-textarea label=\"Prompt\" name=\"prompt\" rows=\"3\" placeholder=\"Describe the change…\"></vk-textarea>",
        "modulePath": "forms/vk-textarea.js",
        "moduleDir": "forms",
        "demo": "<vk-textarea label=\"Prompt\" rows=\"4\" placeholder=\"Describe your idea…\" style=\"max-width:420px\"></vk-textarea>",
        "variantDemos": [
          {
            "label": "slotted native textarea",
            "html": "<vk-textarea label=\"About you\" hint=\"Shown on your profile\" style=\"max-width:420px\"><textarea name=\"bio\" rows=\"3\" maxlength=\"280\"></textarea></vk-textarea>"
          },
          {
            "label": "form-associated",
            "html": "<vk-textarea label=\"Prompt\" name=\"prompt\" rows=\"3\" maxlength=\"200\" placeholder=\"Describe your idea…\" style=\"max-width:420px\"></vk-textarea>"
          }
        ]
      },
      {
        "id": "otp",
        "tag": "vk-otp",
        "title": "Otp",
        "description": "One-time code entry (e.g. a 6-digit email verification code) drawn as cells over a single real input, so autofill (`autocomplete=\"one-time-code\"`) and pasting the whole code work. Server-rendered forms: slot a native `<input>`; without one the element is form-associated.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "length",
            "type": "number",
            "default": "6",
            "description": "Number of characters"
          },
          {
            "name": "mode",
            "type": "string",
            "default": "numeric",
            "values": [
              "numeric",
              "alphanumeric"
            ],
            "description": "Characters kept on input/paste"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (form-associated mode)"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "hint",
            "type": "string"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "required",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "autofocus",
            "type": "boolean"
          },
          {
            "name": "auto-submit",
            "type": "boolean",
            "description": "Submit the enclosing form once the code is complete"
          }
        ],
        "events": [
          {
            "name": "vk-input",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-complete",
            "detail": "{ value: string } — all cells filled"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional native `<input autocomplete=\"one-time-code\" inputmode=\"numeric\">` (primary path for server-rendered forms)"
          },
          {
            "name": "label",
            "description": "Optional `<label>` (otherwise generated from `label`)"
          }
        ],
        "example": "<vk-otp label=\"Verification code\" hint=\"We sent a 6-digit code to your email\"><input name=\"code\" autocomplete=\"one-time-code\" inputmode=\"numeric\" pattern=\"[0-9]{6}\" maxlength=\"6\" required></vk-otp>",
        "modulePath": "forms/vk-otp.js",
        "moduleDir": "forms",
        "demo": "<vk-otp label=\"Verification code\" hint=\"We emailed you a 6-digit code\"><input name=\"code\" autocomplete=\"one-time-code\" inputmode=\"numeric\" pattern=\"[0-9]{6}\" maxlength=\"6\"></vk-otp>",
        "variantDemos": [
          {
            "label": "slotted native input",
            "html": "<vk-otp label=\"Verification code\" hint=\"Paste the whole code\"><input name=\"code\" autocomplete=\"one-time-code\" inputmode=\"numeric\" maxlength=\"6\"></vk-otp>"
          },
          {
            "label": "form-associated",
            "html": "<vk-otp label=\"Code\" name=\"code\" length=\"4\"></vk-otp>"
          },
          {
            "label": "error",
            "html": "<vk-otp label=\"Verification code\" error=\"That code has expired\" value=\"123456\"></vk-otp>"
          },
          {
            "label": "alphanumeric",
            "html": "<vk-otp label=\"Backup code\" mode=\"alphanumeric\" length=\"8\"></vk-otp>"
          }
        ]
      },
      {
        "id": "vote",
        "tag": "vk-vote",
        "title": "Vote",
        "description": "Upvote for a suggestion: an arrow stacked over the vote count. Four states: not voted, voted (filled, `aria-pressed=\"true\"`), closed (dashed, lock, not pressable) and guest (a link, e.g. to Sign in). Server-rendered first: slot a native `<button name=\"vote\" value=\"up\">` inside your `<form method=\"post\">` (or an `<a href>` for guests) and it posts or navigates with JS off. With JS, clicking fires a cancellable `vk-vote` before the form submits; call `preventDefault()` to stop the post, and the element toggles optimistically (pressed + count) so you can `fetch()` instead. Set `voted` / `count` back if the request fails. The button's accessible name is `label` plus the count (\"Vote for X, 37 votes\").",
        "attributes": [
          {
            "name": "count",
            "type": "number",
            "default": "0",
            "description": "Vote count (falls back to the slotted control's text)"
          },
          {
            "name": "voted",
            "type": "boolean",
            "description": "The viewer has voted (filled, aria-pressed=true)"
          },
          {
            "name": "closed",
            "type": "boolean",
            "description": "Voting closed: dashed, lock icon, not pressable, count still shown"
          },
          {
            "name": "href",
            "type": "string",
            "description": "Guest mode without a slotted control: render a link (e.g. to Sign in) instead of a button"
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "md",
              "lg"
            ],
            "description": "lg for the Suggestion page; lays out as a row on a phone"
          },
          {
            "name": "label",
            "type": "string",
            "default": "Vote",
            "description": "Accessible name before the count, e.g. \"Vote for Dark theme\""
          }
        ],
        "events": [
          {
            "name": "vk-vote",
            "detail": "{ voted: boolean, count: number } — cancellable, fired before the form submits; preventDefault() keeps the page and toggles optimistically"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Native `<button name=\"vote\" value=\"up\">` (inside a form) or `<a href>` for guests; its text is the no-JS count"
          }
        ],
        "example": "<form method=\"post\" action=\"/suggestions/12/vote\"><vk-vote count=\"37\" label=\"Vote for Dark theme\"><button name=\"vote\" value=\"up\" aria-pressed=\"false\">37</button></vk-vote></form>",
        "modulePath": "forms/vk-vote.js",
        "moduleDir": "forms",
        "demo": "<vk-stack direction=\"row\" gap=\"md\"><vk-vote count=\"26\" label=\"Vote for Dark theme\"><button name=\"vote\" value=\"up\" aria-pressed=\"false\">26</button></vk-vote><vk-vote count=\"27\" voted label=\"Vote for Dark theme\"><button name=\"vote\" value=\"remove\" aria-pressed=\"true\">27</button></vk-vote><vk-vote count=\"33\" closed label=\"Vote for Pull origins\"><button name=\"vote\" value=\"up\" disabled>33</button></vk-vote><vk-vote count=\"26\" label=\"Sign in to vote for Dark theme\"><a href=\"#/forms/vote\">26</a></vk-vote></vk-stack>",
        "variantDemos": [
          {
            "label": "not voted",
            "html": "<vk-vote count=\"26\" label=\"Vote for Record a provider’s responses\"><button name=\"vote\" value=\"up\" aria-pressed=\"false\">26</button></vk-vote>"
          },
          {
            "label": "voted",
            "html": "<vk-vote count=\"27\" voted label=\"Vote for Record a provider’s responses\"><button name=\"vote\" value=\"remove\" aria-pressed=\"true\">27</button></vk-vote>"
          },
          {
            "label": "closed",
            "html": "<vk-vote count=\"33\" closed label=\"Vote for Pull origins\"><button name=\"vote\" value=\"up\" disabled>33</button></vk-vote>"
          },
          {
            "label": "guest (link to Sign in)",
            "html": "<vk-vote count=\"26\" label=\"Sign in to vote for Record a provider’s responses\"><a href=\"#/forms/vote\">26</a></vk-vote>"
          },
          {
            "label": "size lg (row on a phone)",
            "html": "<vk-vote size=\"lg\" count=\"37\" voted label=\"Vote for Pin a Roast comment\"><button name=\"vote\" value=\"remove\" aria-pressed=\"true\">37</button></vk-vote>"
          },
          {
            "label": "JS only (no slotted control)",
            "html": "<vk-vote count=\"5\" label=\"Vote for Export a Hunt map\"></vk-vote>"
          }
        ]
      },
      {
        "id": "score",
        "tag": "vk-score",
        "title": "Score",
        "description": "Up/down score for a comment: up button, score, down button. At most one is pressed; pressing the pressed one revokes it; the down state uses the danger colour. Server-rendered first: put two native `<button name=\"score\">` in light DOM with `slot=\"up\"` / `slot=\"down\"` inside your `<form method=\"post\">`, so it posts with JS off. Recommended values: render the pressed button with the revoke value (`value=\"none\"`) and the other with its direction (`up` / `down`), and `aria-pressed` on each. With JS, a click fires a cancellable `vk-score` first; `preventDefault()` stops the post and updates the score optimistically so you can `fetch()` instead.",
        "attributes": [
          {
            "name": "score",
            "type": "number",
            "default": "0",
            "description": "Current score (can be negative)"
          },
          {
            "name": "value",
            "type": "string",
            "values": [
              "up",
              "down"
            ],
            "description": "The viewer's vote; absent when none (read from the buttons' aria-pressed if not set)"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible name of the group, default \"Comment score\" (the score is appended)"
          },
          {
            "name": "label-up",
            "type": "string",
            "description": "Accessible name of the up button (else its aria-label or text, else \"Vote up\")"
          },
          {
            "name": "label-down",
            "type": "string",
            "description": "Accessible name of the down button (else its aria-label or text, else \"Vote down\")"
          },
          {
            "name": "disabled",
            "type": "boolean",
            "description": "Not pressable (e.g. your own comment)"
          }
        ],
        "events": [
          {
            "name": "vk-score",
            "detail": "{ value: \"up\"|\"down\"|null, score: number } — cancellable, fired before the form submits; preventDefault() keeps the page and updates optimistically"
          }
        ],
        "slots": [
          {
            "name": "up",
            "description": "Native `<button name=\"score\" value=\"up|none\" aria-pressed>`"
          },
          {
            "name": "down",
            "description": "Native `<button name=\"score\" value=\"down|none\" aria-pressed>`"
          }
        ],
        "example": "<form method=\"post\" action=\"/comments/5/score\"><vk-score score=\"14\" value=\"up\"><button slot=\"up\" name=\"score\" value=\"none\" aria-pressed=\"true\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score></form>",
        "modulePath": "forms/vk-score.js",
        "moduleDir": "forms",
        "demo": "<vk-score score=\"14\" value=\"up\"><button slot=\"up\" name=\"score\" value=\"none\" aria-pressed=\"true\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score>",
        "variantDemos": [
          {
            "label": "no vote",
            "html": "<vk-score score=\"9\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score>"
          },
          {
            "label": "voted up",
            "html": "<vk-score score=\"14\" value=\"up\"><button slot=\"up\" name=\"score\" value=\"none\" aria-pressed=\"true\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score>"
          },
          {
            "label": "voted down",
            "html": "<vk-score score=\"-2\" value=\"down\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"none\" aria-pressed=\"true\">Vote down</button></vk-score>"
          },
          {
            "label": "disabled",
            "html": "<vk-score score=\"5\" disabled></vk-score>"
          }
        ]
      },
      {
        "id": "search",
        "tag": "vk-search",
        "title": "Search",
        "description": "Search input with icon, clear button, and debounced vk-search event.",
        "attributes": [
          {
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "debounce",
            "type": "number",
            "default": "200"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "disabled",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-search",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-search placeholder=\"Filter results…\"></vk-search>",
        "modulePath": "forms/vk-search.js",
        "moduleDir": "forms",
        "demo": "<vk-search placeholder=\"Search components…\" style=\"max-width:320px\"></vk-search>"
      },
      {
        "id": "combobox",
        "tag": "vk-combobox",
        "title": "Combobox",
        "description": "Searchable combobox with local or remote filtering and keyboard navigation (arrow keys, Enter, Escape; `aria-activedescendant` on a listbox). `inline` keeps the list always shown under the search field instead of a popup. Options may be two-part: a short mono `meta` key (e.g. `#4`) before the title. Form-associated: set `name` and the chosen value posts with the form. Server-rendered forms: slot a native `<select>` or radio `<label>`s as the no-JS fallback; once defined they become the options and are disabled so only the combobox posts.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Form field name (defaults to the slotted fallback's name)"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON [{ value, label, meta?, hint?, initials? }]; when absent, read from a slotted `<select>` or radio labels"
          },
          {
            "name": "inline",
            "type": "boolean",
            "description": "Always open: the option list is rendered under the search field, not in a popup"
          },
          {
            "name": "required",
            "type": "boolean"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "loading",
            "type": "boolean"
          },
          {
            "name": "clearable",
            "type": "boolean",
            "default": "true"
          },
          {
            "name": "filter",
            "type": "string",
            "default": "local",
            "values": [
              "local",
              "remote"
            ],
            "description": "`remote`: no local filtering; listen to `vk-search` and set `options`"
          },
          {
            "name": "debounce",
            "type": "number",
            "default": "200",
            "description": "Milliseconds before `vk-search` fires"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string, option?: object }"
          },
          {
            "name": "vk-search",
            "detail": "{ value: string } — the query changed (debounced); fetch and set `options` in remote mode"
          },
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "No-JS fallback: a native `<select name>` (`<option data-meta=\"#4\">`) or `<label><input type=\"radio\" name value data-meta=\"#4\"> Title</label>` per option"
          }
        ],
        "example": "<vk-combobox label=\"Assignee\" options='[{\"value\":\"a\",\"label\":\"Alex\",\"initials\":\"AL\"}]'></vk-combobox> <vk-combobox inline filter=\"remote\" name=\"duplicate_of\" label=\"Original suggestion\" options='[{\"value\":\"4\",\"meta\":\"#4\",\"label\":\"Attach a Roast review to a line\"}]'></vk-combobox>",
        "modulePath": "forms/vk-combobox.js",
        "moduleDir": "forms",
        "demo": "<vk-combobox label=\"Assignee\" placeholder=\"Search people…\" clearable style=\"max-width:340px\" options='[{\"value\":\"alex\",\"label\":\"Alex Morgan\",\"hint\":\"Engineering\",\"initials\":\"AM\"},{\"value\":\"jordan\",\"label\":\"Jordan Lee\",\"hint\":\"Design\",\"initials\":\"JL\"},{\"value\":\"sam\",\"label\":\"Sam Rivera\",\"hint\":\"Product\",\"initials\":\"SR\"},{\"value\":\"taylor\",\"label\":\"Taylor Kim\",\"hint\":\"Marketing\",\"initials\":\"TK\"}]'></vk-combobox>",
        "init": "combobox",
        "variantDemos": [
          {
            "label": "preselected",
            "html": "<vk-combobox label=\"Owner\" value=\"ada\" clearable style=\"max-width:340px\" options='[{\"value\":\"ada\",\"label\":\"Ada Lovelace\",\"hint\":\"Engineering\",\"initials\":\"AL\"},{\"value\":\"grace\",\"label\":\"Grace Hopper\",\"hint\":\"Research\",\"initials\":\"GH\"},{\"value\":\"linus\",\"label\":\"Linus Torvalds\",\"hint\":\"Kernel\",\"initials\":\"LT\"}]'></vk-combobox>"
          },
          {
            "label": "plain options",
            "html": "<vk-combobox label=\"Language\" placeholder=\"Pick a language…\" style=\"max-width:340px\" options='[{\"value\":\"en\",\"label\":\"English\"},{\"value\":\"es\",\"label\":\"Spanish\"},{\"value\":\"fr\",\"label\":\"French\"},{\"value\":\"de\",\"label\":\"German\"},{\"value\":\"ja\",\"label\":\"Japanese\"}]'></vk-combobox>"
          },
          {
            "label": "clearable off",
            "html": "<vk-combobox label=\"Plan\" value=\"pro\" clearable=\"false\" style=\"max-width:340px\" options='[{\"value\":\"free\",\"label\":\"Free\"},{\"value\":\"pro\",\"label\":\"Pro\"},{\"value\":\"team\",\"label\":\"Team\"},{\"value\":\"enterprise\",\"label\":\"Enterprise\"}]'></vk-combobox>"
          },
          {
            "label": "disabled",
            "html": "<vk-combobox label=\"Assignee\" value=\"alex\" disabled style=\"max-width:340px\" options='[{\"value\":\"alex\",\"label\":\"Alex Morgan\",\"hint\":\"Engineering\",\"initials\":\"AM\"},{\"value\":\"jordan\",\"label\":\"Jordan Lee\",\"hint\":\"Design\",\"initials\":\"JL\"}]'></vk-combobox>"
          },
          {
            "label": "loading",
            "html": "<vk-combobox label=\"Repository\" placeholder=\"Loading repos…\" loading style=\"max-width:340px\" options='[]'></vk-combobox>"
          },
          {
            "label": "remote filter",
            "html": "<vk-combobox id=\"docsComboboxRemote\" filter=\"remote\" label=\"Search users\" placeholder=\"Type to search…\" style=\"max-width:340px\" options='[]'></vk-combobox><p id=\"docsComboboxRemoteStatus\" style=\"margin-top:0.75rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\">Type at least 2 characters to search remotely.</p>"
          },
          {
            "label": "inline, two-part options",
            "html": "<vk-combobox inline label=\"Original suggestion\" placeholder=\"Search suggestions…\" style=\"max-width:340px\"><label><input type=\"radio\" name=\"duplicate_of\" value=\"4\" checked> <span data-meta>#4</span> Attach a Roast review to a line in the merge request</label><label><input type=\"radio\" name=\"duplicate_of\" value=\"16\"> <span data-meta>#16</span> Show Roast review comments in the GitLab sidebar</label><label><input type=\"radio\" name=\"duplicate_of\" value=\"20\"> <span data-meta>#20</span> Resolve a Roast pin from the review page</label></vk-combobox>"
          },
          {
            "label": "inline, remote search",
            "html": "<vk-combobox id=\"docsComboboxInlineRemote\" inline filter=\"remote\" name=\"duplicate_of\" label=\"Original suggestion\" placeholder=\"Search suggestions…\" style=\"max-width:340px\" options='[{\"value\": \"4\", \"meta\": \"#4\", \"label\": \"Attach a Roast review to a line in the merge request\"}, {\"value\": \"16\", \"meta\": \"#16\", \"label\": \"Show Roast review comments in the GitLab sidebar\"}, {\"value\": \"20\", \"meta\": \"#20\", \"label\": \"Resolve a Roast pin from the review page\"}]'></vk-combobox>"
          },
          {
            "label": "select fallback",
            "html": "<vk-combobox label=\"Issue\" style=\"max-width:340px\"><select name=\"issue\"><option value=\"\">Pick one</option><option value=\"7\" data-meta=\"#7\">Login fails on Safari</option><option value=\"9\" data-meta=\"#9\" selected>Slow table render</option></select></vk-combobox>"
          },
          {
            "label": "in item group",
            "html": "<vk-item-group direction=\"horizontal\" style=\"max-width:420px\"><vk-combobox label=\"Assignee\" placeholder=\"Anyone…\" style=\"flex:1;min-width:12rem\" options='[{\"value\":\"alex\",\"label\":\"Alex Morgan\",\"initials\":\"AM\"},{\"value\":\"jordan\",\"label\":\"Jordan Lee\",\"initials\":\"JL\"},{\"value\":\"sam\",\"label\":\"Sam Rivera\",\"initials\":\"SR\"}]'></vk-combobox><vk-button size=\"sm\" variant=\"secondary\">Invite</vk-button></vk-item-group>"
          }
        ]
      },
      {
        "id": "chip-select",
        "tag": "vk-chip-select",
        "title": "Chip Select",
        "description": "Multi-select drawn as toggle chips. Each chip is a native checkbox inside a `<label>` in light DOM, so a server-rendered `<form>` posts every chosen value under the same name (`project=pot&project=rig`) with JS on or off, and keyboard focus and Space toggling stay native. `slopkit-ui.css` styles the chips before the element is defined. Without slotted labels, `name` + `options` generate them.",
        "attributes": [
          {
            "name": "label",
            "type": "string",
            "description": "Group label"
          },
          {
            "name": "hint",
            "type": "string",
            "description": "Help text under the chips"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "max",
            "type": "number",
            "description": "Most chips that can be on at once (others are blocked and announced)"
          },
          {
            "name": "required",
            "type": "boolean",
            "description": "At least one chip must be on (validated on the first checkbox)"
          },
          {
            "name": "disabled",
            "type": "boolean",
            "description": "Disables every checkbox"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Field name for generated chips (options mode)"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON [{ value, label?, checked? }] — generates the chips when no `<label>` is slotted"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ values: string[], value: string, checked: boolean } — a chip was toggled"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "`<label><input type=\"checkbox\" name=\"…\" value=\"…\"> Text</label>` per chip (primary path for server-rendered forms)"
          }
        ],
        "example": "<vk-chip-select label=\"Projects\" hint=\"Pick every Project it changes.\" max=\"3\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\" checked> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\"> Rig</label></vk-chip-select>",
        "modulePath": "forms/vk-chip-select.js",
        "moduleDir": "forms",
        "demo": "<vk-chip-select label=\"Projects\" hint=\"Pick every Project it changes. Other is for anything outside them.\" style=\"max-width:560px\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"roast\"> Roast</label><label><input type=\"checkbox\" name=\"project\" value=\"hurl\"> Hurl</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\"> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"agency\"> Agency</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\"> Rig</label><label><input type=\"checkbox\" name=\"project\" value=\"analytics\" checked> Analytics</label><label><input type=\"checkbox\" name=\"project\" value=\"stalker\" checked> Stalker</label><label><input type=\"checkbox\" name=\"project\" value=\"other\"> Other</label></vk-chip-select>",
        "variantDemos": [
          {
            "label": "slotted checkboxes",
            "html": "<vk-chip-select label=\"Projects\" style=\"max-width:560px\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"roast\"> Roast</label><label><input type=\"checkbox\" name=\"project\" value=\"hurl\"> Hurl</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\" checked> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"agency\"> Agency</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\"> Rig</label><label><input type=\"checkbox\" name=\"project\" value=\"analytics\"> Analytics</label><label><input type=\"checkbox\" name=\"project\" value=\"stalker\"> Stalker</label><label><input type=\"checkbox\" name=\"project\" value=\"other\"> Other</label></vk-chip-select>"
          },
          {
            "label": "max",
            "html": "<vk-chip-select label=\"Projects\" hint=\"Up to 2\" max=\"2\" style=\"max-width:560px\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"roast\"> Roast</label><label><input type=\"checkbox\" name=\"project\" value=\"hurl\"> Hurl</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\" checked> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"agency\"> Agency</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\" checked> Rig</label><label><input type=\"checkbox\" name=\"project\" value=\"analytics\"> Analytics</label><label><input type=\"checkbox\" name=\"project\" value=\"stalker\"> Stalker</label><label><input type=\"checkbox\" name=\"project\" value=\"other\"> Other</label></vk-chip-select>"
          },
          {
            "label": "options mode",
            "html": "<vk-chip-select label=\"Tags\" name=\"tag\" options='[{\"value\":\"bug\",\"label\":\"Bug\"},{\"value\":\"idea\",\"label\":\"Idea\",\"checked\":true},{\"value\":\"docs\",\"label\":\"Docs\"}]'></vk-chip-select>"
          },
          {
            "label": "required + error",
            "html": "<vk-chip-select label=\"Projects\" required error=\"Pick at least one Project\" style=\"max-width:560px\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"roast\"> Roast</label><label><input type=\"checkbox\" name=\"project\" value=\"hurl\"> Hurl</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\"> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"agency\"> Agency</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\"> Rig</label><label><input type=\"checkbox\" name=\"project\" value=\"analytics\"> Analytics</label><label><input type=\"checkbox\" name=\"project\" value=\"stalker\"> Stalker</label><label><input type=\"checkbox\" name=\"project\" value=\"other\"> Other</label></vk-chip-select>"
          },
          {
            "label": "disabled",
            "html": "<vk-chip-select label=\"Projects\" disabled style=\"max-width:560px\"><label><input type=\"checkbox\" name=\"project\" value=\"clown\"> Clown</label><label><input type=\"checkbox\" name=\"project\" value=\"roast\"> Roast</label><label><input type=\"checkbox\" name=\"project\" value=\"hurl\" checked> Hurl</label><label><input type=\"checkbox\" name=\"project\" value=\"pot\"> Pot</label><label><input type=\"checkbox\" name=\"project\" value=\"agency\"> Agency</label><label><input type=\"checkbox\" name=\"project\" value=\"rig\"> Rig</label><label><input type=\"checkbox\" name=\"project\" value=\"analytics\"> Analytics</label><label><input type=\"checkbox\" name=\"project\" value=\"stalker\"> Stalker</label><label><input type=\"checkbox\" name=\"project\" value=\"other\"> Other</label></vk-chip-select>"
          }
        ]
      },
      {
        "id": "slider",
        "tag": "vk-slider",
        "title": "Slider",
        "description": "Numeric range input for tool parameters.",
        "attributes": [
          {
            "name": "min",
            "type": "number"
          },
          {
            "name": "max",
            "type": "number"
          },
          {
            "name": "step",
            "type": "number"
          },
          {
            "name": "value",
            "type": "number"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "disabled",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: number }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-slider label=\"Opacity\" min=\"0\" max=\"100\" value=\"75\"></vk-slider>",
        "modulePath": "forms/vk-slider.js",
        "moduleDir": "forms",
        "demo": "<vk-slider label=\"Sample size\" min=\"10\" max=\"500\" step=\"10\" value=\"100\" style=\"max-width:320px\"></vk-slider>"
      },
      {
        "id": "file-input",
        "tag": "vk-file-input",
        "title": "File Input",
        "description": "File picker over a real `<input type=\"file\">`: a drag-and-drop zone, or a one-line `inline` strip. Selected files are listed as rows (name, size, progress, done or error, remove). Server-rendered forms: slot a native `<input type=\"file\" name>` and it posts without JS. With `upload-url` it uploads each file itself (XHR, per-file progress; fires cancelable `vk-upload` first, see vk-markdown-editor). Otherwise drive the rows from JS: `addFile(file, {state, progress})` returns an id; `setProgress(id, percent)`, `setFileState(id, state, message)`, `removeFile(id)`, `clear()`, `browse()`; `files` and `entries` read the list. Cancel `vk-change` to take over listing yourself.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "zone",
            "values": [
              "zone",
              "inline"
            ],
            "description": "`inline`: a one-line strip with the rows beside it"
          },
          {
            "name": "accept",
            "type": "string"
          },
          {
            "name": "multiple",
            "type": "boolean"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Prompt text in the zone"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "upload-url",
            "type": "string",
            "description": "Upload each picked file here (multipart POST, expects JSON `{url}`)"
          },
          {
            "name": "upload-field",
            "type": "string",
            "default": "file",
            "description": "Multipart field name for `upload-url`"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ files: File[], file: File } — cancelable: preventDefault() and the component neither lists nor uploads them"
          },
          {
            "name": "vk-upload",
            "detail": "Cancelable, before each `upload-url` upload: { file, reject(message), respondWith(promise), progress(percent), signal }"
          },
          {
            "name": "vk-uploaded",
            "detail": "{ id: string, file: File, url: string, response: object }"
          },
          {
            "name": "vk-file-remove",
            "detail": "{ id: string, file: File, state: string } — the user removed a row (an in-flight upload is aborted)"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional native `<input type=\"file\" name>` (posts with the form; primary path for server-rendered forms)"
          }
        ],
        "example": "<vk-file-input accept=\".json,.csv\" label=\"Drop JSON or CSV\"><input type=\"file\" name=\"data\" accept=\".json,.csv\"></vk-file-input>\n<vk-file-input variant=\"inline\" accept=\"image/*\" multiple upload-url=\"/uploads\" label=\"Drop images here or browse\"></vk-file-input>",
        "modulePath": "forms/vk-file-input.js",
        "moduleDir": "forms",
        "demo": "<vk-file-input accept=\".json\" label=\"Drop a JSON file\" style=\"max-width:360px\"></vk-file-input>",
        "variantDemos": [
          {
            "label": "JSON / code",
            "html": "<vk-file-input accept=\".json,.js\" label=\"Drop JSON or JavaScript\" style=\"max-width:360px\"></vk-file-input>"
          },
          {
            "label": "images",
            "html": "<vk-file-input accept=\"image/*\" label=\"Drop an image\" style=\"max-width:360px\"></vk-file-input>"
          },
          {
            "label": "CSV / spreadsheet",
            "html": "<vk-file-input accept=\".csv\" label=\"Drop a CSV file\" style=\"max-width:360px\"></vk-file-input>"
          },
          {
            "label": "slotted native input (posts without JS)",
            "html": "<form><vk-file-input accept=\"image/*\" multiple label=\"Drop screenshots or click to browse\" style=\"max-width:360px\"><input type=\"file\" name=\"screenshots\" accept=\"image/*\" multiple></vk-file-input></form>"
          },
          {
            "label": "inline",
            "html": "<vk-file-input variant=\"inline\" accept=\"image/*\" multiple label=\"Drop images here or\" style=\"max-width:520px\"><input type=\"file\" name=\"images\" accept=\"image/*\" multiple></vk-file-input>"
          },
          {
            "label": "inline, upload-url (no endpoint here: rows show the error state)",
            "html": "<vk-file-input variant=\"inline\" multiple upload-url=\"/uploads\" label=\"Drop files here or\" style=\"max-width:520px\"></vk-file-input>"
          }
        ]
      },
      {
        "id": "copy",
        "tag": "vk-copy",
        "title": "Copy",
        "description": "Copy-to-clipboard button with icon; switches to a checkmark when copied. With `block` it also shows the text, for a command, an address or a token, and selects it where the browser does not let the page copy.",
        "attributes": [
          {
            "name": "text",
            "type": "string"
          },
          {
            "name": "target",
            "type": "string",
            "description": "CSS selector"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "icon-only",
            "type": "boolean",
            "description": "Icon button without visible label"
          },
          {
            "name": "block",
            "type": "boolean",
            "description": "The text in a box, with the button in its corner"
          }
        ],
        "events": [
          {
            "name": "vk-copy",
            "detail": "{ text: string }"
          },
          {
            "name": "vk-copy-error",
            "detail": "{ text: string } the browser refused, as it does without a secure connection"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-copy text=\"npm run dev\" label=\"Copy command\"></vk-copy> <vk-copy block text=\"npm run dev\" label=\"Copy the command\"></vk-copy>",
        "modulePath": "forms/vk-copy.js",
        "moduleDir": "forms",
        "demo": "<vk-copy text=\"hello@slopkit-ui\" label=\"Copy\"></vk-copy>",
        "variantDemos": [
          {
            "label": "with label",
            "html": "<vk-copy text=\"npm run dev\" label=\"Copy command\"></vk-copy>"
          },
          {
            "label": "icon only",
            "html": "<vk-copy icon-only text=\"hello@slopkit-ui\"></vk-copy>"
          },
          {
            "label": "block",
            "html": "<vk-copy block text=\"npm install @slopkit/ui\" label=\"Copy the command\" style=\"max-width:420px\"></vk-copy>"
          }
        ]
      },
      {
        "id": "segmented",
        "tag": "vk-segmented",
        "title": "Segmented",
        "description": "Single-select segmented control. With <a href> children it is a link switcher (sort order, admin section) that works without JS.",
        "attributes": [
          {
            "name": "options",
            "type": "string",
            "description": "Button mode: comma list or JSON [{label,value}]"
          },
          {
            "name": "value",
            "type": "string",
            "description": "Button mode: selected value"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible name (link mode: the <nav>; button mode: the group)"
          },
          {
            "name": "wrap",
            "type": "boolean",
            "description": "Separate chips that wrap onto new lines, for many items"
          },
          {
            "name": "full",
            "type": "boolean",
            "description": "Fill the available width; items share it"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string } (button mode)"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Link mode: <a href> items, the current one with aria-current=\"page\""
          }
        ],
        "example": "<vk-segmented label=\"Sort\"><a href=\"?sort=top\" aria-current=\"page\">Top</a><a href=\"?sort=new\">New</a></vk-segmented>",
        "modulePath": "forms/vk-segmented.js",
        "moduleDir": "forms",
        "demo": "<vk-segmented options='[{\"label\":\"List\",\"value\":\"list\"},{\"label\":\"Grid\",\"value\":\"grid\"}]' value=\"list\"></vk-segmented>",
        "variantDemos": [
          {
            "label": "buttons",
            "html": "<vk-segmented options=\"Day,Week,Month\" value=\"Week\"></vk-segmented>"
          },
          {
            "label": "links",
            "html": "<vk-segmented label=\"Sort\"><a href=\"#top\" aria-current=\"page\">Top</a><a href=\"#new\">New</a></vk-segmented>"
          },
          {
            "label": "links · full",
            "html": "<vk-segmented label=\"Admin\" full><a href=\"#roles\" aria-current=\"page\">Roles</a><a href=\"#projects\">Projects</a></vk-segmented>"
          },
          {
            "label": "links · wrap",
            "html": "<vk-segmented label=\"Project\" wrap><a href=\"#a\">Clown</a><a href=\"#b\">Roast</a><a href=\"#c\">Hurl</a><a href=\"#d\" aria-current=\"page\">Pot</a><a href=\"#e\">Agency</a><a href=\"#f\">Rig</a><a href=\"#g\">Skills</a><a href=\"#h\">Analytics</a><a href=\"#i\">Hunt</a><a href=\"#j\">Jetlag</a></vk-segmented>"
          }
        ]
      },
      {
        "id": "color-picker",
        "tag": "vk-color-picker",
        "title": "Color Picker",
        "description": "Color picker with a saturation/value field, hue slider, and hex entry in a popover.",
        "attributes": [
          {
            "name": "value",
            "type": "string",
            "description": "— hex color (e.g. #3b82f6)"
          },
          {
            "name": "disabled",
            "type": "boolean"
          },
          {
            "name": "size",
            "type": "string",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "show-value",
            "type": "boolean",
            "description": "— show the hex value next to the swatch"
          },
          {
            "name": "swatches",
            "type": "string",
            "description": "— comma-separated preset hex colors"
          }
        ],
        "events": [
          {
            "name": "vk-input",
            "detail": "{ value: string } — fires continuously while dragging"
          },
          {
            "name": "vk-change",
            "detail": "{ value: string } — fires when a color is committed"
          }
        ],
        "slots": [],
        "example": "<vk-color-picker value=\"#6d28d9\" show-value></vk-color-picker>",
        "modulePath": "forms/vk-color-picker.js",
        "moduleDir": "forms",
        "demo": "<vk-color-picker value=\"#6d28d9\" show-value swatches=\"#6d28d9,#2563eb,#059669,#d97706,#dc2626,#0f172a\"></vk-color-picker>"
      },
      {
        "id": "subscribe",
        "tag": "vk-subscribe",
        "title": "Subscribe",
        "description": "Email sign-up. `variant=\"letter\"` reads like the head of the email people will get, with a From row, the email field as its To row and an optional figure on the top rule; `variant=\"plain\"` is a compact field and button. It checks the address, emits `vk-submit` and shows the `status` and `error` you set; it never sends a request.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "letter",
            "values": [
              "letter",
              "plain"
            ]
          },
          {
            "name": "heading",
            "type": "string",
            "description": "Heading above the form (or use the heading slot)"
          },
          {
            "name": "text",
            "type": "string",
            "description": "One or two sentences under the heading (or use the text slot)"
          },
          {
            "name": "from-name",
            "type": "string",
            "description": "Sender name in the From row (letter)"
          },
          {
            "name": "from-address",
            "type": "string",
            "description": "Sender address in the From row (letter), in angle brackets after a name"
          },
          {
            "name": "placeholder",
            "type": "string",
            "description": "Placeholder of the email field; letter defaults to \"your email address\""
          },
          {
            "name": "button-label",
            "type": "string",
            "default": "Subscribe"
          },
          {
            "name": "note",
            "type": "string",
            "description": "Small print under the form (or use the note slot)"
          },
          {
            "name": "frequency",
            "type": "boolean",
            "description": "Shows a Right away / Once a day choice beside the button: a menu in the letter, two segments in plain"
          },
          {
            "name": "frequency-value",
            "type": "string",
            "default": "daily",
            "values": [
              "now",
              "daily"
            ],
            "description": "The chosen frequency; follows the reader's choice"
          },
          {
            "name": "status",
            "type": "string",
            "default": "idle",
            "values": [
              "idle",
              "pending",
              "sent"
            ],
            "description": "Set `pending` while your request runs and `sent` when it succeeded"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error from your request, shown under the field; removed on the next edit or submit"
          },
          {
            "name": "sent-to",
            "type": "string",
            "description": "Address named in the sent message; defaults to the submitted one"
          }
        ],
        "events": [
          {
            "name": "vk-submit",
            "detail": "{ email: string, frequency: \"now\"|\"daily\"|null, website: string }: the address looks valid. `frequency` is null without the `frequency` attribute. A filled `website` is a bot: drop it, but answer as usual"
          },
          {
            "name": "vk-reset",
            "detail": "{}: \"use another address\" was used; the form is already back, with the address selected"
          }
        ],
        "slots": [
          {
            "name": "figure",
            "description": "Image that stands on the letter's top rule"
          },
          {
            "name": "heading",
            "description": "Heading element, to pick its level"
          },
          {
            "name": "text",
            "description": "Text under the heading"
          },
          {
            "name": "note",
            "description": "Small print, e.g. with links"
          },
          {
            "name": "sent",
            "description": "Replaces the \"Check your inbox\" message; the \"use another address\" line stays"
          }
        ],
        "example": "<vk-subscribe heading=\"Get the next one by email\" text=\"I write now and then.\" from-name=\"Wito\" from-address=\"wito@example.com\" note=\"You confirm by email first.\"><img slot=\"figure\" src=\"portrait.png\" alt=\"\"></vk-subscribe> <vk-subscribe variant=\"plain\" frequency button-label=\"Follow\" note=\"New comments on this post only.\"></vk-subscribe>",
        "modulePath": "forms/vk-subscribe.js",
        "moduleDir": "forms",
        "init": "subscribe",
        "demo": "<vk-subscribe heading=\"Get the next one by email\" text=\"I write now and then, when there is something worth sending.\" from-name=\"Wito\" from-address=\"wito@example.com\" note=\"You confirm by email first. Leaving takes one click.\" style=\"max-width:704px\"><svg slot=\"figure\" viewBox=\"0 0 96 96\" aria-hidden=\"true\"><path fill=\"var(--vk-color-text-muted)\" d=\"M48 14a20 20 0 0 1 20 20c0 12-9 23-20 23S28 46 28 34a20 20 0 0 1 20-20zM12 96c2-22 16-33 36-33s34 11 36 33z\"/></svg></vk-subscribe>",
        "variantDemos": [
          {
            "label": "letter",
            "html": "<vk-subscribe heading=\"Get the next one by email\" text=\"I write now and then, when there is something worth sending.\" from-name=\"Wito\" from-address=\"wito@example.com\" note=\"You confirm by email first. Leaving takes one click.\" style=\"max-width:704px\"><svg slot=\"figure\" viewBox=\"0 0 96 96\" aria-hidden=\"true\"><path fill=\"var(--vk-color-text-muted)\" d=\"M48 14a20 20 0 0 1 20 20c0 12-9 23-20 23S28 46 28 34a20 20 0 0 1 20-20zM12 96c2-22 16-33 36-33s34 11 36 33z\"/></svg></vk-subscribe>"
          },
          {
            "label": "plain + frequency",
            "html": "<vk-subscribe variant=\"plain\" frequency button-label=\"Follow\" note=\"New comments on this post only.\" style=\"max-width:704px\"></vk-subscribe>"
          },
          {
            "label": "error",
            "html": "<vk-subscribe heading=\"Get the next one by email\" text=\"I write now and then, when there is something worth sending.\" from-name=\"Wito\" from-address=\"wito@example.com\" error=\"Too many tries from here. Wait a minute and try again.\" style=\"max-width:704px\"><svg slot=\"figure\" viewBox=\"0 0 96 96\" aria-hidden=\"true\"><path fill=\"var(--vk-color-text-muted)\" d=\"M48 14a20 20 0 0 1 20 20c0 12-9 23-20 23S28 46 28 34a20 20 0 0 1 20-20zM12 96c2-22 16-33 36-33s34 11 36 33z\"/></svg></vk-subscribe>"
          },
          {
            "label": "sent",
            "html": "<vk-subscribe heading=\"Get the next one by email\" text=\"I write now and then, when there is something worth sending.\" from-name=\"Wito\" from-address=\"wito@example.com\" status=\"sent\" sent-to=\"marta@example.com\" style=\"max-width:704px\"><svg slot=\"figure\" viewBox=\"0 0 96 96\" aria-hidden=\"true\"><path fill=\"var(--vk-color-text-muted)\" d=\"M48 14a20 20 0 0 1 20 20c0 12-9 23-20 23S28 46 28 34a20 20 0 0 1 20-20zM12 96c2-22 16-33 36-33s34 11 36 33z\"/></svg></vk-subscribe>"
          }
        ]
      }
    ]
  },
  {
    "id": "data-display",
    "label": "Data Display",
    "description": "Cards, tables, stats, and structured content.",
    "components": [
      {
        "id": "card",
        "tag": "vk-card",
        "title": "Card",
        "description": "Content card with header, body, and footer slots.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "outlined",
              "elevated",
              "filled"
            ]
          },
          {
            "name": "padding",
            "type": "string",
            "default": "md",
            "values": [
              "none",
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "hoverable",
            "type": "boolean",
            "description": "Lift on hover"
          },
          {
            "name": "fill",
            "type": "boolean",
            "description": "Stretch body to fill available card height"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Body"
          },
          {
            "name": "header",
            "description": "Card title area"
          },
          {
            "name": "footer",
            "description": "Actions area"
          }
        ],
        "example": "<vk-card variant=\"elevated\" hoverable> <span slot=\"header\">Title</span> Card body content. <span slot=\"footer\"><vk-button size=\"sm\">Action</vk-button></span> </vk-card>",
        "modulePath": "data-display/vk-card.js",
        "moduleDir": "data-display",
        "demo": "<vk-card variant=\"elevated\" padding=\"md\" style=\"max-width:320px\"><span slot=\"header\">Project</span>A compact elevated card.<span slot=\"footer\"><vk-button size=\"sm\">View</vk-button></span></vk-card>",
        "variantDemos": [
          {
            "label": "outlined",
            "html": "<vk-card padding=\"md\" style=\"max-width:280px\"><span slot=\"header\">Outlined</span>Header, body, and footer slots with consistent spacing.<span slot=\"footer\"><vk-button size=\"sm\" variant=\"ghost\">Cancel</vk-button><vk-button size=\"sm\">Save</vk-button></span></vk-card>"
          },
          {
            "label": "elevated",
            "html": "<vk-card variant=\"elevated\" padding=\"md\" hoverable style=\"max-width:280px\"><span slot=\"header\">Elevated</span>Hoverable elevated card.<span slot=\"footer\"><vk-button size=\"sm\">Open</vk-button></span></vk-card>"
          }
        ]
      },
      {
        "id": "stat",
        "tag": "vk-stat",
        "title": "Stat",
        "description": "KPI metric with optional trend and icon.",
        "attributes": [
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "trend",
            "type": "string",
            "description": "e.g. +12.5% or -0.4%"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "outlined",
              "elevated"
            ]
          },
          {
            "name": "icon",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "icon",
            "description": "Leading icon or avatar"
          }
        ],
        "example": "<vk-stat title=\"Revenue\" value=\"$48.2k\" trend=\"+12.5%\" description=\"vs last month\"> <vk-icon slot=\"icon\" name=\"dollar\" size=\"20\"></vk-icon> </vk-stat>",
        "modulePath": "data-display/vk-stat.js",
        "moduleDir": "data-display",
        "demo": "<vk-stat title=\"Users\" value=\"2,340\" trend=\"+4.1%\" description=\"this week\" style=\"max-width:260px\"></vk-stat>",
        "variantDemos": [
          {
            "label": "outlined",
            "html": "<vk-stat title=\"Revenue\" value=\"$48.2k\" trend=\"+12%\" description=\"vs last month\" style=\"max-width:260px\"></vk-stat>"
          },
          {
            "label": "elevated",
            "html": "<vk-stat variant=\"elevated\" title=\"Users\" value=\"2,340\" trend=\"+4%\" description=\"this week\" style=\"max-width:260px\"></vk-stat>"
          }
        ]
      },
      {
        "id": "table",
        "tag": "vk-table",
        "title": "Table",
        "description": "Data table from JSON `columns`/`rows`, or a server-rendered light-DOM `<table>` (direct child) whose cells hold any markup; the slotted table is styled by `slopkit-ui.css` so it also reads right before upgrade and with JS off (it scrolls sideways instead of stacking). `striped`, `striped-cols`, `hover` and `stack-sm` apply to both modes; with `stack-sm`, slotted cells get `data-label` from the `<thead>` text unless set (an empty header gives an unlabeled full-width cell). Rows with `aria-selected=\"true\"` or `aria-current` are highlighted. `sortable`/`vk-sort` are JSON-mode only; the author's rows are never moved, cloned or re-rendered.",
        "attributes": [
          {
            "name": "columns",
            "type": "string",
            "description": "Comma-separated column names (JSON mode)"
          },
          {
            "name": "rows",
            "type": "string",
            "description": "JSON array of row objects (JSON mode)"
          },
          {
            "name": "caption",
            "type": "string",
            "description": "Caption text (JSON mode; slotted tables use their own `<caption>`)"
          },
          {
            "name": "striped",
            "type": "boolean",
            "description": "Alternate row background stripes"
          },
          {
            "name": "striped-cols",
            "type": "boolean",
            "description": "Alternate column background stripes"
          },
          {
            "name": "hover",
            "type": "boolean",
            "description": "Highlight the row under the pointer"
          },
          {
            "name": "sortable",
            "type": "boolean",
            "description": "Clickable column headers with sort affordance (JSON mode only)"
          },
          {
            "name": "stack-sm",
            "type": "boolean",
            "description": "Stack rows as labeled cards when narrower than --vk-table-stack-bp"
          }
        ],
        "events": [
          {
            "name": "vk-sort",
            "detail": "{ key: string, dir: \"asc\"|\"desc\" } (JSON mode)"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "A `<table>` with `<thead>`/`<tbody>` (slotted mode); otherwise fallback content shown when `rows` is empty"
          }
        ],
        "example": "<vk-table hover stack-sm><table><thead><tr><th>Member</th><th>Roles</th><th></th></tr></thead><tbody><tr><td>ada</td><td><vk-tag>Admin</vk-tag></td><td><vk-button size=\"sm\" variant=\"ghost\">Edit</vk-button></td></tr></tbody></table></vk-table>",
        "modulePath": "data-display/vk-table.js",
        "moduleDir": "data-display",
        "demo": "<vk-table sortable striped striped-cols columns=\"Name,Status\" rows='[{\"Name\":\"Alice\",\"Status\":\"Active\"},{\"Name\":\"Bob\",\"Status\":\"Away\"}]'></vk-table>",
        "variantDemos": [
          {
            "label": "default",
            "html": "<vk-table sortable striped striped-cols columns=\"Name,Status\" rows='[{\"Name\":\"Alice\",\"Status\":\"Active\"},{\"Name\":\"Bob\",\"Status\":\"Away\"}]'></vk-table>"
          },
          {
            "label": "stack-sm",
            "html": "<vk-table stack-sm striped-cols columns=\"Name,Type,Default\" rows='[{\"Name\":\"variant\",\"Type\":\"string\",\"Default\":\"primary\"},{\"Name\":\"size\",\"Type\":\"string\",\"Default\":\"md\"}]' style=\"max-width:360px\"></vk-table>"
          },
          {
            "label": "rows only",
            "html": "<vk-table striped columns=\"Name,Status\" rows='[{\"Name\":\"Alice\",\"Status\":\"Active\"},{\"Name\":\"Bob\",\"Status\":\"Away\"}]'></vk-table>"
          },
          {
            "label": "cols only",
            "html": "<vk-table striped-cols columns=\"Name,Type,Default\" rows='[{\"Name\":\"variant\",\"Type\":\"string\",\"Default\":\"primary\"},{\"Name\":\"size\",\"Type\":\"string\",\"Default\":\"md\"}]'></vk-table>"
          },
          {
            "label": "slotted table",
            "html": "<vk-table hover stack-sm><table><thead><tr><th>Member</th><th>Roles</th><th></th></tr></thead><tbody><tr><td><vk-stack direction=\"row\" gap=\"sm\" align=\"center\"><vk-avatar initials=\"AL\" size=\"sm\"></vk-avatar><b>ada</b></vk-stack></td><td><vk-tag>Member</vk-tag> <vk-tag removable value=\"admin\">Admin</vk-tag></td><td style=\"text-align:right\"><vk-button variant=\"secondary\" size=\"sm\"><button type=\"button\">Add role</button></vk-button></td></tr><tr aria-selected=\"true\"><td><vk-stack direction=\"row\" gap=\"sm\" align=\"center\"><vk-avatar initials=\"GH\" size=\"sm\"></vk-avatar><b>grace</b></vk-stack></td><td><vk-tag>Member</vk-tag></td><td style=\"text-align:right\"><vk-button variant=\"secondary\" size=\"sm\"><button type=\"button\">Add role</button></vk-button></td></tr></tbody></table></vk-table>"
          },
          {
            "label": "slotted stack-sm",
            "html": "<vk-table striped stack-sm style=\"max-width:360px\"><table><thead><tr><th>Permission</th><th>Rules</th><th></th></tr></thead><tbody><tr><td><code>vote.create</code></td><td><vk-tag>voting is open</vk-tag></td><td><vk-button variant=\"ghost\" size=\"sm\"><button type=\"submit\" name=\"remove\" value=\"vote.create\">Remove</button></vk-button></td></tr><tr><td><code>comment.read</code></td><td>none</td><td>from Guest</td></tr></tbody></table></vk-table>"
          }
        ]
      },
      {
        "id": "accordion",
        "tag": "vk-accordion",
        "title": "Accordion",
        "description": "Expandable sections with animated panels.",
        "attributes": [
          {
            "name": "multiple",
            "type": "boolean",
            "description": "Allow multiple open items"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{ index: number }"
          },
          {
            "name": "vk-close",
            "detail": "{ index: number }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Child divs with summary attribute"
          }
        ],
        "example": "<vk-accordion> <div summary=\"Question one?\">Answer one.</div> <div summary=\"Question two?\" open>Answer two.</div> </vk-accordion>",
        "modulePath": "data-display/vk-accordion.js",
        "moduleDir": "data-display",
        "demo": "<vk-accordion><div summary=\"What is SlopKit UI?\">Vanilla web components.</div><div summary=\"Theming?\">CSS custom properties.</div></vk-accordion>"
      },
      {
        "id": "collapse",
        "tag": "vk-collapse",
        "title": "Collapse",
        "description": "Single collapsible panel.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "summary",
            "type": "string"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-collapse summary=\"Details\" open>Hidden content here.</vk-collapse>",
        "modulePath": "data-display/vk-collapse.js",
        "moduleDir": "data-display"
      },
      {
        "id": "list",
        "tag": "vk-list",
        "title": "List",
        "description": "Styled ordered or unordered list wrapper.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "unordered",
              "ordered"
            ]
          },
          {
            "name": "spacing",
            "type": "string",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "marker",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-list variant=\"unordered\"> <li>First</li> <li>Second</li> </vk-list>",
        "modulePath": "data-display/vk-list.js",
        "moduleDir": "data-display",
        "variantDemos": [
          {
            "label": "unordered",
            "html": "<vk-list variant=\"unordered\"><li>Alpha</li><li>Beta</li><li>Gamma</li></vk-list>"
          },
          {
            "label": "ordered",
            "html": "<vk-list variant=\"ordered\"><li>Step one</li><li>Step two</li><li>Step three</li></vk-list>"
          }
        ]
      },
      {
        "id": "carousel",
        "tag": "vk-carousel",
        "title": "Carousel",
        "description": "Slide carousel with prev/next and dots.",
        "attributes": [
          {
            "name": "current",
            "type": "number",
            "default": "0"
          },
          {
            "name": "hide-controls",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "slide-N",
            "description": "One slot per child (auto-assigned)"
          }
        ],
        "example": "<vk-carousel style=\"aspect-ratio:16/9\"> <div>Slide 1</div> <div>Slide 2</div> </vk-carousel>",
        "modulePath": "data-display/vk-carousel.js",
        "moduleDir": "data-display"
      },
      {
        "id": "timeline",
        "tag": "vk-timeline",
        "title": "Timeline",
        "description": "Staged or flat vertical/horizontal timeline with numbered nodes, connectors, and icon cards.",
        "attributes": [
          {
            "name": "stages",
            "type": "string",
            "description": "JSON array of { step, title, desc?, items?: [{ step, icon?, title, desc? }] }"
          },
          {
            "name": "items",
            "type": "string",
            "description": "JSON array of flat { step, icon?, title, desc? } (single-level, no phases)"
          },
          {
            "name": "orientation",
            "type": "string",
            "values": [
              "vertical",
              "horizontal"
            ]
          },
          {
            "name": "node-align",
            "type": "string",
            "values": [
              "auto",
              "center",
              "start"
            ],
            "description": "Vertical flat node alignment to card (auto centers short cards, starts long ones)"
          },
          {
            "name": "size",
            "type": "string",
            "values": [
              "md",
              "sm"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Stage elements (`step`, `title`, `desc`) with nested sub-steps, or flat item elements"
          }
        ],
        "example": "<vk-timeline items='[{\"step\":\"1\",\"icon\":\"edit\",\"title\":\"Brief\",\"desc\":\"Share context\"},{\"step\":\"2\",\"icon\":\"rocket\",\"title\":\"Launch\",\"desc\":\"Ship to production\"}]'></vk-timeline>",
        "modulePath": "data-display/vk-timeline.js",
        "moduleDir": "data-display",
        "demo": "<vk-timeline style=\"max-width:720px\" stages='[{\"step\":\"1\",\"title\":\"Initial screening and agreement\",\"desc\":\"We figure out whether there is a fit, scope the problem together, and agree on how much time to start with.\",\"items\":[{\"step\":\"1.1\",\"icon\":\"edit\",\"title\":\"Describe your problem\",\"desc\":\"Send me an email with what you are trying to solve. Plain language is enough.\"},{\"step\":\"1.2\",\"icon\":\"message\",\"title\":\"I ask follow-up questions\",\"desc\":\"I read what you sent, think it through, and come back with questions.\"},{\"step\":\"1.3\",\"icon\":\"video\",\"title\":\"30-minute scoping call\",\"desc\":\"We meet online for a half-hour video call and clarify what matters.\"}]},{\"step\":\"2\",\"title\":\"Implementation\",\"desc\":\"I build in short iterations while we meet daily.\",\"items\":[{\"step\":\"2.1\",\"icon\":\"wrench\",\"title\":\"Work begins\",\"desc\":\"I start building and gather requirements in detail when needed.\"},{\"step\":\"2.2\",\"icon\":\"calendar\",\"title\":\"Daily iteration reviews\",\"desc\":\"We meet every day to review progress and decide what happens next.\"}]},{\"step\":\"3\",\"title\":\"Handoff and support\",\"desc\":\"The software goes live on my infrastructure.\",\"items\":[{\"step\":\"3.1\",\"icon\":\"rocket\",\"title\":\"Go live\",\"desc\":\"I deploy the software and host it for you.\"},{\"step\":\"3.2\",\"icon\":\"presentation\",\"title\":\"Walkthrough\",\"desc\":\"I show your team how to use the tool.\"},{\"step\":\"3.3\",\"icon\":\"support\",\"title\":\"Ongoing support\",\"desc\":\"When you need changes, you reach me directly.\"}]}]'></vk-timeline>",
        "variantDemos": [
          {
            "label": "process · default",
            "html": "<vk-timeline style=\"max-width:720px\" stages='[{\"step\":\"1\",\"title\":\"Initial screening and agreement\",\"desc\":\"We figure out whether there is a fit, scope the problem together, and agree on how much time to start with.\",\"items\":[{\"step\":\"1.1\",\"icon\":\"edit\",\"title\":\"Describe your problem\",\"desc\":\"Send me an email with what you are trying to solve. Plain language is enough.\"},{\"step\":\"1.2\",\"icon\":\"message\",\"title\":\"I ask follow-up questions\",\"desc\":\"I read what you sent, think it through, and come back with questions.\"},{\"step\":\"1.3\",\"icon\":\"video\",\"title\":\"30-minute scoping call\",\"desc\":\"We meet online for a half-hour video call and clarify what matters.\"}]},{\"step\":\"2\",\"title\":\"Implementation\",\"desc\":\"I build in short iterations while we meet daily.\",\"items\":[{\"step\":\"2.1\",\"icon\":\"wrench\",\"title\":\"Work begins\",\"desc\":\"I start building and gather requirements in detail when needed.\"},{\"step\":\"2.2\",\"icon\":\"calendar\",\"title\":\"Daily iteration reviews\",\"desc\":\"We meet every day to review progress and decide what happens next.\"}]},{\"step\":\"3\",\"title\":\"Handoff and support\",\"desc\":\"The software goes live on my infrastructure.\",\"items\":[{\"step\":\"3.1\",\"icon\":\"rocket\",\"title\":\"Go live\",\"desc\":\"I deploy the software and host it for you.\"},{\"step\":\"3.2\",\"icon\":\"presentation\",\"title\":\"Walkthrough\",\"desc\":\"I show your team how to use the tool.\"},{\"step\":\"3.3\",\"icon\":\"support\",\"title\":\"Ongoing support\",\"desc\":\"When you need changes, you reach me directly.\"}]}]'></vk-timeline>"
          },
          {
            "label": "single level",
            "html": "<vk-timeline style=\"max-width:640px\" items='[{\"step\":\"1\",\"icon\":\"edit\",\"title\":\"Describe your problem\",\"desc\":\"Send me an email with what you are trying to solve. Plain language is enough.\"},{\"step\":\"2\",\"icon\":\"message\",\"title\":\"I ask follow-up questions\",\"desc\":\"I read what you sent and come back with clarifying questions.\"},{\"step\":\"3\",\"icon\":\"video\",\"title\":\"30-minute scoping call\",\"desc\":\"We meet online to clarify what matters and confirm the problem.\"},{\"step\":\"4\",\"icon\":\"file_text\",\"title\":\"Estimate and short spec\",\"desc\":\"The same day you get an iteration estimate and a basic specification.\"},{\"step\":\"5\",\"icon\":\"sign\",\"title\":\"Time-and-materials agreement\",\"desc\":\"We sign an hourly contract — time and expertise, not a locked feature list.\"}]'></vk-timeline>"
          },
          {
            "label": "single level · start",
            "html": "<vk-timeline node-align=\"start\" style=\"max-width:640px\" items='[{\"step\":\"1\",\"icon\":\"edit\",\"title\":\"Describe your problem\",\"desc\":\"Send me an email with what you are trying to solve. Plain language is enough — you do not need a technical specification or a feature list.\"},{\"step\":\"2\",\"icon\":\"message\",\"title\":\"I ask follow-up questions\",\"desc\":\"I read what you sent, think it through, and come back with questions. The goal is to understand your business context before we talk live.\"},{\"step\":\"3\",\"icon\":\"video\",\"title\":\"30-minute scoping call\",\"desc\":\"After the first round of messages, we meet online for a half-hour video call. We speak face to face, clarify what matters, and make sure we are solving the right problem.\"}]'></vk-timeline>"
          },
          {
            "label": "compact · sm",
            "html": "<vk-timeline size=\"sm\" style=\"max-width:640px\" stages='[{\"step\":\"1\",\"title\":\"Discovery\",\"desc\":\"Align on goals and constraints.\",\"items\":[{\"step\":\"1.1\",\"icon\":\"edit\",\"title\":\"Brief\",\"desc\":\"Share context in plain language.\"},{\"step\":\"1.2\",\"icon\":\"message\",\"title\":\"Follow-up\",\"desc\":\"Clarifying questions async.\"}]},{\"step\":\"2\",\"title\":\"Delivery\",\"desc\":\"Build in short iterations.\",\"items\":[{\"step\":\"2.1\",\"icon\":\"wrench\",\"title\":\"Build\",\"desc\":\"Daily progress on the highest priority work.\"},{\"step\":\"2.2\",\"icon\":\"rocket\",\"title\":\"Launch\",\"desc\":\"Deploy and hand off access.\"}]}]'></vk-timeline>"
          },
          {
            "label": "horizontal · flat",
            "html": "<vk-timeline orientation=\"horizontal\" style=\"max-width:720px\" items='[{\"step\":\"1\",\"icon\":\"edit\",\"title\":\"Brief\",\"desc\":\"Share context in plain language.\"},{\"step\":\"2\",\"icon\":\"message\",\"title\":\"Q&amp;A\",\"desc\":\"Async follow-up questions.\"},{\"step\":\"3\",\"icon\":\"video\",\"title\":\"Scoping call\",\"desc\":\"Half-hour video call to align.\"}]'></vk-timeline>"
          },
          {
            "label": "horizontal · process",
            "html": "<vk-timeline orientation=\"horizontal\" style=\"max-width:720px\" stages='[{\"step\":\"1\",\"title\":\"Discovery\",\"desc\":\"Align on goals.\",\"items\":[{\"step\":\"1.1\",\"icon\":\"edit\",\"title\":\"Brief\",\"desc\":\"Share context.\"},{\"step\":\"1.2\",\"icon\":\"message\",\"title\":\"Follow-up\",\"desc\":\"Clarifying questions.\"}]},{\"step\":\"2\",\"title\":\"Delivery\",\"desc\":\"Build in iterations.\",\"items\":[{\"step\":\"2.1\",\"icon\":\"wrench\",\"title\":\"Build\",\"desc\":\"Daily progress.\"},{\"step\":\"2.2\",\"icon\":\"rocket\",\"title\":\"Launch\",\"desc\":\"Deploy to production.\"}]},{\"step\":\"3\",\"title\":\"Support\",\"desc\":\"Stay available.\",\"items\":[{\"step\":\"3.1\",\"icon\":\"support\",\"title\":\"Ongoing\",\"desc\":\"Reach me directly for changes.\"}]}]'></vk-timeline>"
          },
          {
            "label": "markup · slots",
            "html": "<vk-timeline style=\"max-width:640px\"><div step=\"1\" title=\"Kickoff\" desc=\"Align on goals and scope.\"><div step=\"1.1\" icon=\"edit\" title=\"Brief\" desc=\"Share context in plain language.\"></div><div step=\"1.2\" icon=\"message\" title=\"Q&amp;A\" desc=\"Async follow-up questions.\"></div></div><div step=\"2\" title=\"Delivery\" desc=\"Build and ship in iterations.\"><div step=\"2.1\" icon=\"wrench\" title=\"Build\" desc=\"Daily progress on priority work.\"></div></div></vk-timeline>"
          }
        ]
      },
      {
        "id": "time-bar",
        "tag": "vk-time-bar",
        "title": "Time Bar",
        "description": "What happened over time, with a playhead: one thin strip, or a lane for each worker or step when it is dragged taller. The reader moves the playhead to look at an earlier moment, zooms with ctrl or cmd and the wheel or a pinch, and moves sideways with shift and the wheel. `lanes`, `spans`, `marks`, `start`, `end` and `at` are also properties that take arrays and milliseconds; set `formatClock(ms, seconds)` and `formatDay(ms)` to write times your own way.",
        "attributes": [
          {
            "name": "lanes",
            "type": "string",
            "description": "JSON [{ id, name }], top to bottom; a lane without spans is left out"
          },
          {
            "name": "spans",
            "type": "string",
            "description": "JSON [{ lane, from, to, state: active|queued|waiting, label, laneLabel, info, who: { name, face, picture } }]. No `to` means it still goes on. `label` can be a list from long to short, and the first that fits is drawn; `laneLabel` replaces it in the lanes. `info` is the sentence for the pointer and for screen readers. `face` is a seed for a generated agent face"
          },
          {
            "name": "marks",
            "type": "string",
            "description": "JSON [{ at, label, icon: branch|file|image|list|message|terminal|video }]"
          },
          {
            "name": "start",
            "type": "string",
            "description": "Beginning, as milliseconds or an ISO date; by default the first span"
          },
          {
            "name": "end",
            "type": "string",
            "description": "End, by default the end of the last span; move it on for something that still runs"
          },
          {
            "name": "at",
            "type": "string",
            "description": "Where the playhead is; without it, at the end"
          },
          {
            "name": "step",
            "type": "number",
            "default": "60000",
            "description": "Milliseconds that an arrow key moves; ten steps are the closest zoom"
          },
          {
            "name": "height",
            "type": "number",
            "default": "36",
            "description": "From 110 there are lanes"
          },
          {
            "name": "max-height",
            "type": "number",
            "default": "420"
          },
          {
            "name": "label",
            "type": "string",
            "default": "Time",
            "description": "Accessible name"
          },
          {
            "name": "now-label",
            "type": "string",
            "default": "Now",
            "description": "What the end is called"
          }
        ],
        "events": [
          {
            "name": "vk-seek",
            "detail": "{ at: number|null } null means the end"
          },
          {
            "name": "vk-resize",
            "detail": "{ height: number }"
          }
        ],
        "slots": [],
        "example": "<vk-time-bar start=\"2026-01-05T09:00Z\" end=\"2026-01-05T10:00Z\" lanes='[{\"id\":\"build\",\"name\":\"Build\"}]' spans='[{\"lane\":\"build\",\"from\":\"2026-01-05T09:05Z\",\"to\":\"2026-01-05T09:40Z\",\"state\":\"active\",\"label\":\"Build\",\"info\":\"Build ran 35 min\"}]'></vk-time-bar>",
        "modulePath": "data-display/vk-time-bar.js",
        "moduleDir": "data-display",
        "demo": "<vk-time-bar height=\"180\" label=\"Time\" start=\"2026-01-05T09:00:00.000Z\" end=\"2026-01-05T11:00:00.000Z\" lanes='[{\"id\":\"plan\",\"name\":\"Plan\"},{\"id\":\"build\",\"name\":\"Build\"},{\"id\":\"test\",\"name\":\"Test\"}]' spans='[{\"lane\":\"plan\",\"from\":\"2026-01-05T09:00:00.000Z\",\"to\":\"2026-01-05T09:14:00.000Z\",\"state\":\"active\",\"label\":\"Plan\",\"laneLabel\":\"Round 1\",\"info\":\"Plan: Planner worked 14 min\",\"who\":{\"name\":\"Planner\",\"face\":\"planner\"}},{\"lane\":\"plan\",\"from\":\"2026-01-05T09:14:00.000Z\",\"to\":\"2026-01-05T09:32:00.000Z\",\"state\":\"waiting\",\"label\":[\"Plan, 18 min\",\"Plan\"],\"laneLabel\":\"18 min\",\"info\":\"Plan: waited for a person 18 min\"},{\"lane\":\"build\",\"from\":\"2026-01-05T09:32:00.000Z\",\"to\":\"2026-01-05T10:10:00.000Z\",\"state\":\"active\",\"label\":\"Build\",\"laneLabel\":\"Round 1\",\"info\":\"Build: Builder worked 38 min\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}},{\"lane\":\"test\",\"from\":\"2026-01-05T10:10:00.000Z\",\"to\":\"2026-01-05T10:24:00.000Z\",\"state\":\"queued\",\"label\":[\"Test, 14 min\",\"Test\"],\"laneLabel\":\"14 min\",\"info\":\"Test: in a queue 14 min\"},{\"lane\":\"test\",\"from\":\"2026-01-05T10:24:00.000Z\",\"to\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Test\",\"laneLabel\":\"Round 1\",\"info\":\"Test: Tester worked 16 min\",\"who\":{\"name\":\"Tester\",\"face\":\"tester\"}},{\"lane\":\"build\",\"from\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Build 2\",\"laneLabel\":\"Round 2\",\"info\":\"Build 2: Builder works on it\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}}]' marks='[{\"at\":\"2026-01-05T09:13:00.000Z\",\"label\":\"Plan\",\"icon\":\"file\"},{\"at\":\"2026-01-05T09:32:00.000Z\",\"label\":\"Marta wrote a message\",\"icon\":\"message\"},{\"at\":\"2026-01-05T10:38:00.000Z\",\"label\":\"Recording\",\"icon\":\"video\"}]'></vk-time-bar>",
        "variantDemos": [
          {
            "label": "thin strip",
            "html": "<vk-time-bar  label=\"Time\" start=\"2026-01-05T09:00:00.000Z\" end=\"2026-01-05T11:00:00.000Z\" lanes='[{\"id\":\"plan\",\"name\":\"Plan\"},{\"id\":\"build\",\"name\":\"Build\"},{\"id\":\"test\",\"name\":\"Test\"}]' spans='[{\"lane\":\"plan\",\"from\":\"2026-01-05T09:00:00.000Z\",\"to\":\"2026-01-05T09:14:00.000Z\",\"state\":\"active\",\"label\":\"Plan\",\"laneLabel\":\"Round 1\",\"info\":\"Plan: Planner worked 14 min\",\"who\":{\"name\":\"Planner\",\"face\":\"planner\"}},{\"lane\":\"plan\",\"from\":\"2026-01-05T09:14:00.000Z\",\"to\":\"2026-01-05T09:32:00.000Z\",\"state\":\"waiting\",\"label\":[\"Plan, 18 min\",\"Plan\"],\"laneLabel\":\"18 min\",\"info\":\"Plan: waited for a person 18 min\"},{\"lane\":\"build\",\"from\":\"2026-01-05T09:32:00.000Z\",\"to\":\"2026-01-05T10:10:00.000Z\",\"state\":\"active\",\"label\":\"Build\",\"laneLabel\":\"Round 1\",\"info\":\"Build: Builder worked 38 min\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}},{\"lane\":\"test\",\"from\":\"2026-01-05T10:10:00.000Z\",\"to\":\"2026-01-05T10:24:00.000Z\",\"state\":\"queued\",\"label\":[\"Test, 14 min\",\"Test\"],\"laneLabel\":\"14 min\",\"info\":\"Test: in a queue 14 min\"},{\"lane\":\"test\",\"from\":\"2026-01-05T10:24:00.000Z\",\"to\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Test\",\"laneLabel\":\"Round 1\",\"info\":\"Test: Tester worked 16 min\",\"who\":{\"name\":\"Tester\",\"face\":\"tester\"}},{\"lane\":\"build\",\"from\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Build 2\",\"laneLabel\":\"Round 2\",\"info\":\"Build 2: Builder works on it\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}}]' marks='[{\"at\":\"2026-01-05T09:13:00.000Z\",\"label\":\"Plan\",\"icon\":\"file\"},{\"at\":\"2026-01-05T09:32:00.000Z\",\"label\":\"Marta wrote a message\",\"icon\":\"message\"},{\"at\":\"2026-01-05T10:38:00.000Z\",\"label\":\"Recording\",\"icon\":\"video\"}]'></vk-time-bar>"
          },
          {
            "label": "lanes",
            "html": "<vk-time-bar height=\"180\" label=\"Time\" start=\"2026-01-05T09:00:00.000Z\" end=\"2026-01-05T11:00:00.000Z\" lanes='[{\"id\":\"plan\",\"name\":\"Plan\"},{\"id\":\"build\",\"name\":\"Build\"},{\"id\":\"test\",\"name\":\"Test\"}]' spans='[{\"lane\":\"plan\",\"from\":\"2026-01-05T09:00:00.000Z\",\"to\":\"2026-01-05T09:14:00.000Z\",\"state\":\"active\",\"label\":\"Plan\",\"laneLabel\":\"Round 1\",\"info\":\"Plan: Planner worked 14 min\",\"who\":{\"name\":\"Planner\",\"face\":\"planner\"}},{\"lane\":\"plan\",\"from\":\"2026-01-05T09:14:00.000Z\",\"to\":\"2026-01-05T09:32:00.000Z\",\"state\":\"waiting\",\"label\":[\"Plan, 18 min\",\"Plan\"],\"laneLabel\":\"18 min\",\"info\":\"Plan: waited for a person 18 min\"},{\"lane\":\"build\",\"from\":\"2026-01-05T09:32:00.000Z\",\"to\":\"2026-01-05T10:10:00.000Z\",\"state\":\"active\",\"label\":\"Build\",\"laneLabel\":\"Round 1\",\"info\":\"Build: Builder worked 38 min\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}},{\"lane\":\"test\",\"from\":\"2026-01-05T10:10:00.000Z\",\"to\":\"2026-01-05T10:24:00.000Z\",\"state\":\"queued\",\"label\":[\"Test, 14 min\",\"Test\"],\"laneLabel\":\"14 min\",\"info\":\"Test: in a queue 14 min\"},{\"lane\":\"test\",\"from\":\"2026-01-05T10:24:00.000Z\",\"to\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Test\",\"laneLabel\":\"Round 1\",\"info\":\"Test: Tester worked 16 min\",\"who\":{\"name\":\"Tester\",\"face\":\"tester\"}},{\"lane\":\"build\",\"from\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Build 2\",\"laneLabel\":\"Round 2\",\"info\":\"Build 2: Builder works on it\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}}]' marks='[{\"at\":\"2026-01-05T09:13:00.000Z\",\"label\":\"Plan\",\"icon\":\"file\"},{\"at\":\"2026-01-05T09:32:00.000Z\",\"label\":\"Marta wrote a message\",\"icon\":\"message\"},{\"at\":\"2026-01-05T10:38:00.000Z\",\"label\":\"Recording\",\"icon\":\"video\"}]'></vk-time-bar>"
          },
          {
            "label": "looking back",
            "html": "<vk-time-bar height=\"180\" at=\"2026-01-05T09:50:00.000Z\" label=\"Time\" start=\"2026-01-05T09:00:00.000Z\" end=\"2026-01-05T11:00:00.000Z\" lanes='[{\"id\":\"plan\",\"name\":\"Plan\"},{\"id\":\"build\",\"name\":\"Build\"},{\"id\":\"test\",\"name\":\"Test\"}]' spans='[{\"lane\":\"plan\",\"from\":\"2026-01-05T09:00:00.000Z\",\"to\":\"2026-01-05T09:14:00.000Z\",\"state\":\"active\",\"label\":\"Plan\",\"laneLabel\":\"Round 1\",\"info\":\"Plan: Planner worked 14 min\",\"who\":{\"name\":\"Planner\",\"face\":\"planner\"}},{\"lane\":\"plan\",\"from\":\"2026-01-05T09:14:00.000Z\",\"to\":\"2026-01-05T09:32:00.000Z\",\"state\":\"waiting\",\"label\":[\"Plan, 18 min\",\"Plan\"],\"laneLabel\":\"18 min\",\"info\":\"Plan: waited for a person 18 min\"},{\"lane\":\"build\",\"from\":\"2026-01-05T09:32:00.000Z\",\"to\":\"2026-01-05T10:10:00.000Z\",\"state\":\"active\",\"label\":\"Build\",\"laneLabel\":\"Round 1\",\"info\":\"Build: Builder worked 38 min\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}},{\"lane\":\"test\",\"from\":\"2026-01-05T10:10:00.000Z\",\"to\":\"2026-01-05T10:24:00.000Z\",\"state\":\"queued\",\"label\":[\"Test, 14 min\",\"Test\"],\"laneLabel\":\"14 min\",\"info\":\"Test: in a queue 14 min\"},{\"lane\":\"test\",\"from\":\"2026-01-05T10:24:00.000Z\",\"to\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Test\",\"laneLabel\":\"Round 1\",\"info\":\"Test: Tester worked 16 min\",\"who\":{\"name\":\"Tester\",\"face\":\"tester\"}},{\"lane\":\"build\",\"from\":\"2026-01-05T10:40:00.000Z\",\"state\":\"active\",\"label\":\"Build 2\",\"laneLabel\":\"Round 2\",\"info\":\"Build 2: Builder works on it\",\"who\":{\"name\":\"Builder\",\"face\":\"builder\"}}]' marks='[{\"at\":\"2026-01-05T09:13:00.000Z\",\"label\":\"Plan\",\"icon\":\"file\"},{\"at\":\"2026-01-05T09:32:00.000Z\",\"label\":\"Marta wrote a message\",\"icon\":\"message\"},{\"at\":\"2026-01-05T10:38:00.000Z\",\"label\":\"Recording\",\"icon\":\"video\"}]'></vk-time-bar>"
          }
        ]
      },
      {
        "id": "kanban",
        "tag": "vk-kanban",
        "title": "Kanban",
        "description": "Drag-and-drop kanban board.",
        "attributes": [
          {
            "name": "columns",
            "type": "string",
            "description": "Comma-separated column names"
          }
        ],
        "events": [
          {
            "name": "vk-add",
            "detail": "{ title: string }"
          },
          {
            "name": "vk-move",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-kanban columns=\"Todo,Doing,Done\"></vk-kanban>",
        "modulePath": "data-display/vk-kanban.js",
        "moduleDir": "data-display"
      },
      {
        "id": "sortable",
        "tag": "vk-sortable",
        "title": "Sortable",
        "description": "Reorder rows by dragging a grip (mouse, pen or touch) or from the keyboard, and post the new order. Wraps light-DOM markup it does not move into Shadow DOM: a `<table>` (its `<tbody>` rows), a `<ul>`/`<ol>` (its items), or direct children. Put a hidden `<input name=\"order\" value=\"id\">` in each row and the order posts in DOM order with the enclosing form. Without JS, author-provided `<button name=\"move\" value=\"id:up\">` fallbacks marked `data-sort-fallback` let the server reorder; once defined they are hidden. Keyboard on a grip: Space/Enter picks up, ArrowUp/ArrowDown (Home/End) move, Space/Enter drops, Escape cancels; Alt+ArrowUp/ArrowDown moves directly. Moves are announced.",
        "attributes": [
          {
            "name": "items",
            "type": "string",
            "description": "CSS selector for the rows (default: the first table's `tbody > tr`, else the first list's `li`, else direct children)"
          },
          {
            "name": "auto-submit",
            "type": "boolean",
            "description": "Submit the enclosing form after each completed move"
          },
          {
            "name": "disabled",
            "type": "boolean",
            "description": "Grips stop working"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Word for one row in grip labels, e.g. \"project\" (default \"row\")"
          }
        ],
        "events": [
          {
            "name": "vk-reorder",
            "detail": "{ order: string[], id: string, from: number, to: number } — a move was completed (0-based indexes)"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "The sortable markup. Per row: optional `[data-sort-handle]` (else a grip button is added to the `[data-sort-grip]` cell, or the first cell), `data-id` or a hidden input for the id, `data-label` for announcements, `data-sort-locked` to pin the row"
          }
        ],
        "example": "<form method=\"post\" action=\"/admin/projects/order\"><vk-sortable label=\"project\"><table><thead><tr><th></th><th>Project</th><th data-sort-fallback>Move</th></tr></thead><tbody><tr data-label=\"Clown\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"clown\"></td><td>Clown</td><td data-sort-fallback><button name=\"move\" value=\"clown:down\">Down</button></td></tr><tr data-label=\"Pot\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"pot\"></td><td>Pot</td><td data-sort-fallback><button name=\"move\" value=\"pot:up\">Up</button></td></tr></tbody></table></vk-sortable><button>Save order</button></form>",
        "modulePath": "data-display/vk-sortable.js",
        "moduleDir": "data-display",
        "demo": "<vk-sortable label=\"project\"><vk-table hover stack-sm><table><thead><tr><th></th><th>Project</th><th>Repository</th><th data-sort-fallback>Move</th></tr></thead><tbody><tr data-label=\"Clown\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"clown\"></td><td><b>Clown</b></td><td><code>slopkit/ui</code></td><td data-sort-fallback><button name=\"move\" value=\"clown:down\">Down</button></td></tr><tr data-label=\"Roast\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"roast\"></td><td><b>Roast</b></td><td><code>slopkit/roast</code></td><td data-sort-fallback><button name=\"move\" value=\"roast:up\">Up</button><button name=\"move\" value=\"roast:down\">Down</button></td></tr><tr data-label=\"Hurl\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"hurl\"></td><td><b>Hurl</b></td><td><code>slopkit/hurl</code></td><td data-sort-fallback><button name=\"move\" value=\"hurl:up\">Up</button><button name=\"move\" value=\"hurl:down\">Down</button></td></tr><tr data-label=\"Pot\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"pot\"></td><td><b>Pot</b></td><td><code>slopkit/pot</code></td><td data-sort-fallback><button name=\"move\" value=\"pot:up\">Up</button></td></tr><tr data-sort-locked><td></td><td><b>Other</b></td><td></td><td data-sort-fallback></td></tr></tbody></table></vk-table></vk-sortable>",
        "variantDemos": [
          {
            "label": "vk-table rows, locked last row",
            "html": "<vk-sortable label=\"project\"><vk-table hover stack-sm><table><thead><tr><th></th><th>Project</th><th>Repository</th><th data-sort-fallback>Move</th></tr></thead><tbody><tr data-label=\"Clown\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"clown\"></td><td><b>Clown</b></td><td><code>slopkit/ui</code></td><td data-sort-fallback><button name=\"move\" value=\"clown:down\">Down</button></td></tr><tr data-label=\"Roast\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"roast\"></td><td><b>Roast</b></td><td><code>slopkit/roast</code></td><td data-sort-fallback><button name=\"move\" value=\"roast:up\">Up</button><button name=\"move\" value=\"roast:down\">Down</button></td></tr><tr data-label=\"Hurl\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"hurl\"></td><td><b>Hurl</b></td><td><code>slopkit/hurl</code></td><td data-sort-fallback><button name=\"move\" value=\"hurl:up\">Up</button><button name=\"move\" value=\"hurl:down\">Down</button></td></tr><tr data-label=\"Pot\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"pot\"></td><td><b>Pot</b></td><td><code>slopkit/pot</code></td><td data-sort-fallback><button name=\"move\" value=\"pot:up\">Up</button></td></tr><tr data-sort-locked><td></td><td><b>Other</b></td><td></td><td data-sort-fallback></td></tr></tbody></table></vk-table></vk-sortable>"
          },
          {
            "label": "plain table",
            "html": "<vk-sortable label=\"project\"><table style=\"width:100%;border-collapse:collapse\"><tbody><tr data-label=\"Clown\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"clown\"></td><td><b>Clown</b></td><td><code>slopkit/ui</code></td></tr><tr data-label=\"Roast\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"roast\"></td><td><b>Roast</b></td><td><code>slopkit/roast</code></td></tr><tr data-label=\"Hurl\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"hurl\"></td><td><b>Hurl</b></td><td><code>slopkit/hurl</code></td></tr><tr data-label=\"Pot\"><td data-sort-grip><input type=\"hidden\" name=\"order\" value=\"pot\"></td><td><b>Pot</b></td><td><code>slopkit/pot</code></td></tr></tbody></table></vk-sortable>"
          },
          {
            "label": "list",
            "html": "<vk-sortable label=\"step\"><ol style=\"padding-left:1.25rem\"><li data-id=\"draft\">Draft</li><li data-id=\"review\">Review</li><li data-id=\"ship\">Ship</li></ol></vk-sortable>"
          },
          {
            "label": "disabled",
            "html": "<vk-sortable label=\"step\" disabled><ul style=\"list-style:none;padding:0\"><li data-id=\"a\">First</li><li data-id=\"b\">Second</li></ul></vk-sortable>"
          }
        ]
      },
      {
        "id": "board",
        "tag": "vk-board",
        "title": "Board",
        "description": "Read-only board of server-rendered `vk-board-column`s (heading, count, card links); nothing drags (use `vk-kanban` for that). Columns sit side by side and scroll sideways when they don't fit; below --vk-breakpoint-sm they stack, or keep scrolling with `layout=\"scroll\"`. Without JS, `slopkit-ui.css` lays the columns out in a wrapping row.",
        "attributes": [
          {
            "name": "layout",
            "type": "string",
            "default": "stack",
            "values": [
              "stack",
              "scroll"
            ],
            "description": "Narrow-width behavior: stack columns, or keep them in a sideways-scrolling row"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "`vk-board-column` elements (give the board an `aria-label` to make it a named region)"
          }
        ],
        "example": "<vk-board aria-label=\"Roadmap\"><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"primary\"><vk-icon name=\"map\" size=\"13\"></vk-icon>On roadmap</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s1\"><h3>Pin a comment to a line of the diff</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"success\"><vk-icon name=\"rocket\" size=\"13\"></vk-icon>Shipped</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s2\"><h3>Manage worktrees with plain git</h3></a></vk-board-column></vk-board>",
        "modulePath": "data-display/vk-board.js",
        "moduleDir": "data-display",
        "demo": "<vk-board aria-label=\"Roadmap\"><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge></h2><span slot=\"count\">2</span><a href=\"#s1\"><h3>Run stacks on macOS, tested in CI</h3></a><a href=\"#s2\"><h3>Show a CPU profile next to its trace</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"primary\" icon=\"map\">On roadmap</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s3\"><h3>Pin a comment to a line of the diff</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"success\" icon=\"rocket\">Shipped</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s4\"><h3>Manage worktrees with plain git</h3></a></vk-board-column></vk-board>",
        "variantDemos": [
          {
            "label": "stack (default)",
            "html": "<vk-board aria-label=\"Roadmap\"><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge></h2><span slot=\"count\">2</span><a href=\"#s1\"><h3>Run stacks on macOS, tested in CI</h3></a><a href=\"#s2\"><h3>Show a CPU profile next to its trace</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"primary\" icon=\"map\">On roadmap</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s3\"><h3>Pin a comment to a line of the diff</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"success\" icon=\"rocket\">Shipped</vk-badge></h2><span slot=\"count\">1</span><a href=\"#s4\"><h3>Manage worktrees with plain git</h3></a></vk-board-column></vk-board>"
          },
          {
            "label": "layout=scroll",
            "html": "<vk-board layout=\"scroll\" aria-label=\"All statuses\"><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge></h2><span slot=\"count\">1</span><a href=\"#a\"><h3>Card A</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"primary\" icon=\"map\">On roadmap</vk-badge></h2><span slot=\"count\">1</span><a href=\"#b\"><h3>Card B</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"success\" icon=\"rocket\">Shipped</vk-badge></h2><span slot=\"count\">1</span><a href=\"#c\"><h3>Card C</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"muted\" icon=\"copy\">Duplicate</vk-badge></h2><span slot=\"count\">1</span><a href=\"#d\"><h3>Card D</h3></a></vk-board-column><vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"danger\" icon=\"ban\">Rejected</vk-badge></h2><span slot=\"count\">1</span><a href=\"#e\"><h3>Card E</h3></a></vk-board-column></vk-board>"
          }
        ]
      },
      {
        "id": "board-column",
        "tag": "vk-board-column",
        "title": "Board Column",
        "description": "One `vk-board` column: a heading (e.g. a status badge with its icon), an optional count, then cards, which are light-DOM `<a href>` links styled as quiet tiles by `slopkit-ui.css` (also without JS) or any element such as `vk-card`.",
        "attributes": [],
        "events": [],
        "slots": [
          {
            "name": "heading",
            "description": "Column heading element, e.g. `<h2 slot=\"heading\">`"
          },
          {
            "name": "count",
            "description": "Number shown at the end of the heading row"
          },
          {
            "name": "(default)",
            "description": "Cards: `<a href>` tiles (an inner `<h3>` is the title) or `vk-card`s"
          }
        ],
        "example": "<vk-board-column><h2 slot=\"heading\"><vk-badge variant=\"neutral\"><vk-icon name=\"lightbulb\" size=\"13\"></vk-icon>Open</vk-badge> Most voted</h2><span slot=\"count\">2</span><a href=\"#a\"><h3>Run stacks on macOS</h3></a><a href=\"#b\"><h3>Show CPU profiles</h3></a></vk-board-column>",
        "modulePath": "data-display/vk-board-column.js",
        "moduleDir": "data-display",
        "demo": "<vk-board-column style=\"max-width:320px\"><h2 slot=\"heading\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge> Most voted</h2><span slot=\"count\">2</span><a href=\"#x\"><h3>Record real responses and replay them</h3><p>Decoy</p></a><a href=\"#y\"><h3>Export a map as one HTML file</h3><p>Hunt</p></a></vk-board-column>",
        "variantDemos": [
          {
            "label": "link cards",
            "html": "<vk-board-column style=\"max-width:320px\"><h2 slot=\"heading\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge> Most voted</h2><span slot=\"count\">2</span><a href=\"#x\"><h3>Record real responses and replay them</h3><p>Decoy</p></a><a href=\"#y\"><h3>Export a map as one HTML file</h3><p>Hunt</p></a></vk-board-column>"
          }
        ]
      },
      {
        "id": "empty",
        "tag": "vk-empty",
        "title": "Empty",
        "description": "Placeholder when lists or tables have no data.",
        "attributes": [
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "icon"
          },
          {
            "name": "actions",
            "description": "CTA buttons"
          }
        ],
        "example": "<vk-empty title=\"No results\" description=\"Try adjusting your filters.\"></vk-empty>",
        "modulePath": "data-display/vk-empty.js",
        "moduleDir": "data-display",
        "demo": "<vk-empty title=\"No data yet\" description=\"Upload a file or paste JSON to get started.\"><vk-button slot=\"actions\" size=\"sm\">Add item</vk-button></vk-empty>"
      },
      {
        "id": "description-list",
        "tag": "vk-description-list",
        "title": "Description List",
        "description": "Key–value metadata display from JSON or slotted pairs.",
        "attributes": [
          {
            "name": "items",
            "type": "string",
            "description": "JSON array of { term, detail }"
          },
          {
            "name": "layout",
            "type": "string",
            "values": [
              "horizontal",
              "vertical"
            ]
          },
          {
            "name": "bordered",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-description-list items='[{\"term\":\"Status\",\"detail\":\"Active\"}]'></vk-description-list>",
        "modulePath": "data-display/vk-description-list.js",
        "moduleDir": "data-display",
        "demo": "<vk-description-list bordered items='[{\"term\":\"Model\",\"detail\":\"gpt-4\"},{\"term\":\"Tokens\",\"detail\":\"1,240\"},{\"term\":\"Latency\",\"detail\":\"820ms\"}]' style=\"max-width:360px\"></vk-description-list>"
      },
      {
        "id": "json",
        "tag": "vk-json",
        "title": "Json",
        "description": "Collapsible JSON tree viewer with copy button.",
        "attributes": [
          {
            "name": "data",
            "type": "string",
            "description": "JSON string"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "light",
            "values": [
              "light",
              "dark"
            ],
            "description": "Frame color scheme"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-json data='{\"name\":\"Ada\",\"roles\":[\"eng\",\"lead\"]}'></vk-json>",
        "modulePath": "data-display/vk-json.js",
        "moduleDir": "data-display",
        "demo": "<vk-json data='{\"status\":\"ok\",\"count\":42,\"items\":[\"alpha\",\"beta\"]}' style=\"max-width:400px\"></vk-json>",
        "variantDemos": [
          {
            "label": "light",
            "html": "<vk-json data='{\"status\":\"ok\",\"count\":42}' style=\"max-width:400px\"></vk-json>"
          },
          {
            "label": "dark",
            "html": "<vk-json variant=\"dark\" data='{\"status\":\"ok\",\"count\":42}' style=\"max-width:400px\"></vk-json>"
          }
        ]
      },
      {
        "id": "panel",
        "tag": "vk-panel",
        "title": "Panel",
        "description": "Bordered frame with optional label header — for demos, code blocks, and structured viewers.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "light",
            "values": [
              "light",
              "dark"
            ],
            "description": "Color scheme"
          },
          {
            "name": "fill",
            "type": "string",
            "default": "surface",
            "values": [
              "surface",
              "sunken"
            ],
            "description": "Light panel chrome style"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Header label text"
          },
          {
            "name": "padding",
            "type": "string",
            "default": "none",
            "values": [
              "none",
              "sm",
              "md"
            ],
            "description": "Body padding (sunken fill always uses lg)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "label",
            "description": "Header label (overrides attr)"
          },
          {
            "name": "actions",
            "description": "Header trailing actions (e.g. copy button)"
          },
          {
            "name": "(default)",
            "description": "Body content (use vk-tabs embedded for tabbed variants)"
          }
        ],
        "example": "<vk-panel fill=\"sunken\" padding=\"none\"><vk-tabs embedded labels=\"Primary,Secondary\"><div><vk-button variant=\"primary\">Save</vk-button></div><div><vk-button variant=\"secondary\">Cancel</vk-button></div></vk-tabs></vk-panel>",
        "modulePath": "data-display/vk-panel.js",
        "moduleDir": "data-display",
        "demo": "<vk-panel fill=\"sunken\" padding=\"none\" style=\"max-width:360px\"><vk-tabs embedded labels=\"Primary,Secondary\"><div><vk-button variant=\"primary\">Save</vk-button></div><div><vk-button variant=\"secondary\">Cancel</vk-button></div></vk-tabs></vk-panel>",
        "variantDemos": [
          {
            "label": "tabs · underline",
            "html": "<vk-panel fill=\"sunken\" padding=\"none\" style=\"max-width:360px\"><vk-tabs embedded labels=\"Primary,Secondary\"><div><vk-button variant=\"primary\">Save</vk-button></div><div><vk-button variant=\"secondary\">Cancel</vk-button></div></vk-tabs></vk-panel>"
          },
          {
            "label": "tabs · pills",
            "html": "<vk-panel fill=\"sunken\" padding=\"none\" style=\"max-width:360px\"><vk-tabs embedded variant=\"pills\" labels=\"One,Two,Three\"><div>Panel one</div><div>Panel two</div><div>Panel three</div></vk-tabs></vk-panel>"
          },
          {
            "label": "label header",
            "html": "<vk-panel fill=\"sunken\" label=\"Static header\" style=\"max-width:360px\"><vk-button variant=\"primary\">Save</vk-button></vk-panel>"
          },
          {
            "label": "surface · dark",
            "html": "<vk-panel variant=\"dark\" label=\"JSON\" style=\"max-width:360px\"><span style=\"font-family:var(--vk-font-mono);font-size:var(--vk-font-size-xs);padding:var(--vk-spacing-md);display:block;color:#e2e8f0\">{ \"ok\": true }</span></vk-panel>"
          }
        ]
      },
      {
        "id": "comparison",
        "tag": "vk-comparison",
        "title": "Comparison",
        "description": "Feature matrix with check/cross cells.",
        "attributes": [
          {
            "name": "columns",
            "type": "string"
          },
          {
            "name": "rows",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-comparison columns='[\"A\",\"B\"]' rows='[{\"label\":\"Feature\",\"values\":[true,false]}]'></vk-comparison>",
        "modulePath": "data-display/vk-comparison.js",
        "moduleDir": "data-display",
        "demo": "<vk-comparison columns='[\"Plan A\",\"Plan B\"]' rows='[{\"label\":\"API access\",\"values\":[true,true]},{\"label\":\"SSO\",\"values\":[false,true]}]' style=\"max-width:400px\"></vk-comparison>"
      },
      {
        "id": "tree",
        "tag": "vk-tree",
        "title": "Tree",
        "description": "Expandable tree from JSON nodes.",
        "attributes": [
          {
            "name": "data",
            "type": "string",
            "description": "JSON tree nodes"
          }
        ],
        "events": [
          {
            "name": "vk-select",
            "detail": "{ label: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-tree data='[{\"label\":\"src\",\"children\":[{\"label\":\"app.js\"}]}]'></vk-tree>",
        "modulePath": "navigation/vk-tree.js",
        "moduleDir": "navigation",
        "demo": "<vk-tree data='[{\"label\":\"Research\",\"open\":true,\"children\":[{\"label\":\"Sources\"},{\"label\":\"Notes\"}]},{\"label\":\"Draft\"}]' style=\"max-width:280px\"></vk-tree>"
      },
      {
        "id": "pinboard",
        "tag": "vk-pinboard",
        "title": "Pinboard",
        "description": "Sticky-note board for brainstorming. Theme-aware note colors with pin accents.",
        "attributes": [
          {
            "name": "notes",
            "type": "string",
            "description": "JSON array of { text, color?, rotate? }. color: yellow|green|blue|pink|orange|purple or any CSS color."
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-pinboard notes='[{\"text\":\"Idea one\"},{\"text\":\"Idea two\"}]'></vk-pinboard>",
        "modulePath": "data-display/vk-pinboard.js",
        "moduleDir": "data-display",
        "demo": "<vk-pinboard notes='[{\"text\":\"Hypothesis A\",\"color\":\"yellow\"},{\"text\":\"Follow up with user\",\"color\":\"blue\"},{\"text\":\"Compare vendors\",\"color\":\"green\"}]'></vk-pinboard>",
        "variantDemos": [
          {
            "label": "default",
            "html": "<vk-pinboard notes='[{\"text\":\"Ship MVP\",\"color\":\"yellow\"},{\"text\":\"User interviews\",\"color\":\"blue\"},{\"text\":\"Pricing test\",\"color\":\"green\"}]'></vk-pinboard>"
          },
          {
            "label": "mixed-tones",
            "html": "<vk-pinboard notes='[{\"text\":\"Risk: scope creep\",\"color\":\"pink\"},{\"text\":\"Launch checklist\",\"color\":\"purple\"},{\"text\":\"Beta feedback\",\"color\":\"orange\"},{\"text\":\"Docs pass\",\"color\":\"blue\"}]'></vk-pinboard>"
          }
        ]
      },
      {
        "id": "metric",
        "tag": "vk-metric",
        "title": "Metric",
        "description": "A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already, until an answer from `src` replaces it; the property `marks`, `[{ at, label, href }]`, draws lines in the chart; `load()` asks again at once. An address that answers 404 has no data yet, and after any other failure a button offers another try; an older answer stays in both cases. Style it with `::part()`: `card`, `title`, `value`, `change`, `chart`, `marks` and `source`.",
        "attributes": [
          {
            "name": "src",
            "type": "string",
            "description": "Address of the card, for example /metrics/visitors"
          },
          {
            "name": "as",
            "type": "string",
            "default": "tile",
            "values": [
              "tile",
              "row",
              "number",
              "chart"
            ]
          },
          {
            "name": "refresh",
            "type": "number",
            "default": "60",
            "description": "Seconds between two requests, 0 for never"
          }
        ],
        "events": [
          {
            "name": "vk-load",
            "detail": "{ data: object }"
          },
          {
            "name": "vk-metric-error",
            "detail": "{ error: Error }, also for 404; it does not bubble"
          }
        ],
        "slots": [],
        "example": "<vk-metric src=\"/demo/visitors.json\"></vk-metric>",
        "modulePath": "data-display/vk-metric.js",
        "moduleDir": "data-display",
        "demo": "<vk-metric src=\"/demo/visitors.json\" refresh=\"0\" style=\"max-width:260px\"></vk-metric>",
        "variantDemos": [
          {
            "label": "tile",
            "html": "<vk-metric as=\"tile\" src=\"/demo/visitors.json\" refresh=\"0\" style=\"max-width:260px\"></vk-metric>"
          },
          {
            "label": "row",
            "html": "<vk-metric as=\"row\" src=\"/demo/visitors.json\" refresh=\"0\"></vk-metric>"
          },
          {
            "label": "number",
            "html": "<p>On New Year's Eve <vk-metric as=\"number\" src=\"/demo/visitors.json\" refresh=\"0\"></vk-metric> visited the site.</p>"
          },
          {
            "label": "chart",
            "html": "<vk-metric id=\"visitors\" as=\"chart\" src=\"/demo/visitors.json\" refresh=\"0\"></vk-metric><script>document.getElementById('visitors').marks = [{ at: '2026-12-20T10:00:00Z', label: 'Deploy 41', href: 'https://example.com/deploys/41' }];</script>"
          }
        ]
      },
      {
        "id": "metric-row",
        "tag": "vk-metric-row",
        "title": "Metric Row",
        "description": "Row of KPI stats from JSON.",
        "attributes": [
          {
            "name": "stats",
            "type": "string"
          },
          {
            "name": "columns",
            "type": "number"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-metric-row stats='[{\"title\":\"Users\",\"value\":\"2.4k\",\"trend\":\"+4%\"}]'></vk-metric-row>",
        "modulePath": "data-display/vk-metric-row.js",
        "moduleDir": "data-display",
        "demo": "<vk-metric-row stats='[{\"title\":\"Requests\",\"value\":\"12.4k\",\"trend\":\"+8%\"},{\"title\":\"Errors\",\"value\":\"0.2%\",\"trend\":\"-0.1%\"},{\"title\":\"Latency\",\"value\":\"142ms\"}]'></vk-metric-row>"
      },
      {
        "id": "metric-grid",
        "tag": "vk-metric-grid",
        "title": "Metric Grid",
        "description": "Metric grid alias for vk-divider-grid.",
        "attributes": [
          {
            "name": "columns",
            "type": "number",
            "description": "Column count (default 1)"
          },
          {
            "name": "rows",
            "type": "number",
            "description": "Row count (optional; auto when omitted)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "vk-metric-cell children"
          }
        ],
        "example": "<vk-metric-grid columns=\"2\" rows=\"2\"><vk-metric-cell label=\"Used\" value=\"8.2 GiB\" icon=\"chart\" variant=\"success\"></vk-metric-cell></vk-metric-grid>",
        "modulePath": "data-display/vk-metric-grid.js",
        "moduleDir": "data-display",
        "demo": "<vk-metric-grid columns=\"2\" rows=\"2\"><vk-metric-cell label=\"Used\" value=\"8.2 GiB\" icon=\"chart\" variant=\"success\"></vk-metric-cell><vk-metric-cell label=\"Free\" value=\"5.1 GiB\" icon=\"circle\" variant=\"info\"></vk-metric-cell><vk-metric-cell label=\"Cached\" value=\"2.4 GiB\" icon=\"layers\" variant=\"muted\"></vk-metric-cell><vk-metric-cell label=\"Swap\" value=\"0 B\" icon=\"swap\" variant=\"warning\"></vk-metric-cell></vk-metric-grid>",
        "variantDemos": [
          {
            "label": "1×1",
            "html": "<vk-metric-grid columns=\"1\" rows=\"1\"><vk-metric-cell label=\"Download\" value=\"42 Mb/s\" icon=\"download\" variant=\"info\"></vk-metric-cell></vk-metric-grid>"
          },
          {
            "label": "3 columns",
            "html": "<vk-metric-grid columns=\"3\"><vk-metric-cell label=\"1m\" value=\"0.42\"></vk-metric-cell><vk-metric-cell label=\"5m\" value=\"0.38\"></vk-metric-cell><vk-metric-cell label=\"15m\" value=\"0.35\"></vk-metric-cell></vk-metric-grid>"
          }
        ]
      },
      {
        "id": "metric-cell",
        "tag": "vk-metric-cell",
        "title": "Metric Cell",
        "description": "Metric cell with optional icon, label, and value.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "icon",
            "type": "string",
            "description": "vk-icon name"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger",
              "info",
              "muted",
              "accent"
            ]
          },
          {
            "name": "layout",
            "type": "string",
            "values": [
              "compact",
              "detailed",
              "badge"
            ],
            "description": "Auto when omitted (icon → detailed, else compact)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "icon",
            "description": "Custom leading icon"
          }
        ],
        "example": "<vk-metric-cell label=\"Download\" value=\"42 Mb/s\" icon=\"download\" variant=\"info\"></vk-metric-cell>",
        "modulePath": "data-display/vk-metric-cell.js",
        "moduleDir": "data-display",
        "demo": "<vk-metric-cell label=\"Upload\" value=\"12 Mb/s\" icon=\"upload\" variant=\"success\"></vk-metric-cell>",
        "variantDemos": [
          {
            "label": "compact",
            "html": "<vk-metric-cell layout=\"compact\" label=\"15m\" value=\"0.35\"></vk-metric-cell>"
          },
          {
            "label": "badge",
            "html": "<vk-metric-cell layout=\"badge\" icon=\"activity\" variant=\"primary\" value=\"16\" label=\"cores\"></vk-metric-cell>"
          }
        ]
      }
    ]
  },
  {
    "id": "feedback",
    "label": "Feedback",
    "description": "Alerts, progress, and status indicators.",
    "components": [
      {
        "id": "alert",
        "tag": "vk-alert",
        "title": "Alert",
        "description": "Inline alert banner with semantic variants.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "info",
            "values": [
              "info",
              "success",
              "warning",
              "danger"
            ]
          },
          {
            "name": "dismissible",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-dismiss",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-alert variant=\"success\" dismissible>Saved successfully.</vk-alert>",
        "modulePath": "feedback/vk-alert.js",
        "moduleDir": "feedback",
        "demo": "<vk-stack gap=\"sm\"><vk-alert variant=\"info\">Informational message.</vk-alert><vk-alert variant=\"warning\">Trial ending soon.</vk-alert></vk-stack>",
        "variantDemos": [
          {
            "label": "info",
            "html": "<vk-alert variant=\"info\">Heads up — informational.</vk-alert>"
          },
          {
            "label": "success",
            "html": "<vk-alert variant=\"success\">Saved successfully.</vk-alert>"
          },
          {
            "label": "warning",
            "html": "<vk-alert variant=\"warning\">Trial ending soon.</vk-alert>"
          },
          {
            "label": "danger",
            "html": "<vk-alert variant=\"danger\">Something went wrong.</vk-alert>"
          },
          {
            "label": "dismissible",
            "html": "<vk-alert variant=\"success\" dismissible>Dismissible success alert.</vk-alert>"
          }
        ]
      },
      {
        "id": "badge",
        "tag": "vk-badge",
        "title": "Badge",
        "description": "Small status label or count, optionally led by an icon.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "primary",
            "values": [
              "primary",
              "success",
              "warning",
              "danger",
              "info",
              "neutral",
              "muted"
            ],
            "description": "Tone; muted is quiet and dashed (e.g. a Duplicate)"
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "solid",
            "type": "boolean",
            "description": "Solid background"
          },
          {
            "name": "icon",
            "type": "string",
            "description": "vk-icon name shown before the label (e.g. lightbulb, map, rocket, copy, ban)"
          },
          {
            "name": "dot",
            "type": "boolean",
            "description": "Legacy status dot; prefer icon"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Label"
          },
          {
            "name": "icon",
            "description": "Custom leading icon (overrides the icon attribute)"
          }
        ],
        "example": "<vk-badge variant=\"primary\" icon=\"map\">On roadmap</vk-badge>",
        "modulePath": "feedback/vk-badge.js",
        "moduleDir": "feedback",
        "demo": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"primary\">New</vk-badge><vk-badge variant=\"danger\" solid>3</vk-badge></div>",
        "variantDemos": [
          {
            "label": "statuses (icon)",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"neutral\" icon=\"lightbulb\">Open</vk-badge><vk-badge variant=\"primary\" icon=\"map\">On roadmap</vk-badge><vk-badge variant=\"success\" icon=\"rocket\">Shipped</vk-badge><vk-badge variant=\"muted\" icon=\"copy\">Duplicate</vk-badge><vk-badge variant=\"danger\" icon=\"ban\">Rejected</vk-badge></div>"
          },
          {
            "label": "icon slot",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"success\"><vk-icon slot=\"icon\" name=\"rocket\"></vk-icon>Shipped <code>0.4.0</code></vk-badge><vk-badge variant=\"muted\">Superseded</vk-badge></div>"
          },
          {
            "label": "soft tints",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"primary\">primary</vk-badge><vk-badge variant=\"success\">success</vk-badge><vk-badge variant=\"warning\">warning</vk-badge><vk-badge variant=\"danger\">danger</vk-badge><vk-badge variant=\"info\">info</vk-badge><vk-badge variant=\"neutral\">neutral</vk-badge></div>"
          },
          {
            "label": "solid",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"primary\" solid>primary</vk-badge><vk-badge variant=\"success\" solid>success</vk-badge><vk-badge variant=\"warning\" solid>warning</vk-badge><vk-badge variant=\"danger\" solid>danger</vk-badge><vk-badge variant=\"info\" solid>info</vk-badge><vk-badge variant=\"neutral\" solid>neutral</vk-badge></div>"
          },
          {
            "label": "dot indicator",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"success\" dot>Online</vk-badge><vk-badge variant=\"warning\" dot>Away</vk-badge><vk-badge variant=\"danger\" solid>3</vk-badge></div>"
          },
          {
            "label": "sizes",
            "html": "<div style=\"display:flex;gap:0.5rem;align-items:center\"><vk-badge size=\"sm\">Small</vk-badge><vk-badge>Medium</vk-badge><vk-badge size=\"lg\">Large</vk-badge></div>"
          }
        ]
      },
      {
        "id": "toast",
        "tag": "vk-toast",
        "title": "Toast",
        "description": "Toast notification container. Call .show() on the element.",
        "attributes": [
          {
            "name": "position",
            "type": "string",
            "values": [
              "top-right",
              "top-left",
              "bottom-right",
              "bottom-left"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-show",
            "detail": "{ message, variant }"
          },
          {
            "name": "vk-dismiss",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-toast id=\"toast\"></vk-toast> <script> document.getElementById(\"toast\").show(\"Done!\", { variant: \"success\" }); </script>",
        "modulePath": "feedback/vk-toast.js",
        "moduleDir": "feedback",
        "demo": "<vk-button id=\"docsToastBtn\" size=\"sm\">Show toast</vk-button><vk-toast id=\"docsToast\" position=\"bottom-right\"></vk-toast>",
        "init": "toast",
        "variantDemos": [
          {
            "label": "variants",
            "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem\"><vk-button class=\"docs-toast-trigger\" data-variant=\"info\" size=\"sm\" variant=\"secondary\">info</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"success\" size=\"sm\" variant=\"secondary\">success</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"warning\" size=\"sm\" variant=\"secondary\">warning</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"danger\" size=\"sm\" variant=\"danger\">danger</vk-button></div><vk-toast id=\"docsToast\" position=\"bottom-right\"></vk-toast>"
          }
        ]
      },
      {
        "id": "progress",
        "tag": "vk-progress",
        "title": "Progress",
        "description": "Progress bar with optional label.",
        "attributes": [
          {
            "name": "value",
            "type": "number",
            "default": "0"
          },
          {
            "name": "max",
            "type": "number",
            "default": "100"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "indeterminate",
            "type": "boolean"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "primary",
            "values": [
              "primary",
              "success",
              "warning",
              "danger"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-progress value=\"65\" label=\"Uploading\"></vk-progress>",
        "modulePath": "feedback/vk-progress.js",
        "moduleDir": "feedback",
        "demo": "<vk-progress value=\"65\" label=\"Uploading\" style=\"max-width:280px\"></vk-progress>",
        "variantDemos": [
          {
            "label": "determinate",
            "html": "<vk-progress value=\"65\" label=\"Uploading\" style=\"max-width:280px\"></vk-progress>"
          },
          {
            "label": "indeterminate",
            "html": "<vk-progress indeterminate style=\"max-width:280px\"></vk-progress>"
          }
        ]
      },
      {
        "id": "spinner",
        "tag": "vk-spinner",
        "title": "Spinner",
        "description": "Loading spinner indicator.",
        "attributes": [
          {
            "name": "size",
            "type": "string",
            "values": [
              "sm",
              "md",
              "lg",
              "xl"
            ]
          },
          {
            "name": "color",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger"
            ]
          },
          {
            "name": "overlay",
            "type": "boolean",
            "description": "Full-area overlay mode"
          },
          {
            "name": "label",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-spinner></vk-spinner> <vk-spinner size=\"sm\" color=\"success\"></vk-spinner>",
        "modulePath": "feedback/vk-spinner.js",
        "moduleDir": "feedback",
        "demo": "<div style=\"display:flex;gap:1rem;align-items:center\"><vk-spinner></vk-spinner><vk-spinner size=\"sm\" color=\"success\"></vk-spinner></div>",
        "variantDemos": [
          {
            "label": "default",
            "html": "<vk-spinner></vk-spinner>"
          },
          {
            "label": "primary",
            "html": "<vk-spinner color=\"primary\"></vk-spinner>"
          },
          {
            "label": "success",
            "html": "<vk-spinner color=\"success\"></vk-spinner>"
          },
          {
            "label": "warning",
            "html": "<vk-spinner color=\"warning\"></vk-spinner>"
          },
          {
            "label": "danger",
            "html": "<vk-spinner color=\"danger\"></vk-spinner>"
          },
          {
            "label": "sizes",
            "html": "<div style=\"display:flex;gap:1rem;align-items:center\"><vk-spinner size=\"sm\"></vk-spinner><vk-spinner size=\"md\"></vk-spinner><vk-spinner size=\"lg\"></vk-spinner><vk-spinner size=\"xl\"></vk-spinner></div>"
          }
        ]
      },
      {
        "id": "skeleton",
        "tag": "vk-skeleton",
        "title": "Skeleton",
        "description": "Loading placeholder shimmer.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "text",
              "circle",
              "rect",
              "card"
            ]
          },
          {
            "name": "lines",
            "type": "number",
            "description": "Lines for text/card variant"
          },
          {
            "name": "animation",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-skeleton variant=\"card\" lines=\"3\"></vk-skeleton>",
        "modulePath": "feedback/vk-skeleton.js",
        "moduleDir": "feedback",
        "demo": "<vk-skeleton variant=\"text\" lines=\"3\" style=\"max-width:280px\"></vk-skeleton>",
        "variantDemos": [
          {
            "label": "text",
            "html": "<vk-skeleton variant=\"text\" lines=\"3\" style=\"max-width:280px\"></vk-skeleton>"
          },
          {
            "label": "circle",
            "html": "<vk-skeleton variant=\"circle\" style=\"width:48px;height:48px\"></vk-skeleton>"
          },
          {
            "label": "rect",
            "html": "<vk-skeleton variant=\"rect\" style=\"width:100%;height:80px;max-width:280px\"></vk-skeleton>"
          },
          {
            "label": "card",
            "html": "<vk-skeleton variant=\"card\" lines=\"3\" style=\"max-width:280px\"></vk-skeleton>"
          }
        ]
      },
      {
        "id": "tooltip",
        "tag": "vk-tooltip",
        "title": "Tooltip",
        "description": "Tooltip on hover and keyboard focus.",
        "attributes": [
          {
            "name": "label",
            "type": "string",
            "description": "Tooltip text"
          },
          {
            "name": "position",
            "type": "string",
            "values": [
              "top",
              "bottom",
              "left",
              "right"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "text",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Trigger element"
          }
        ],
        "example": "<vk-tooltip label=\"Helpful tip\" position=\"top\"> <vk-button variant=\"ghost\">Hover me</vk-button> </vk-tooltip>",
        "modulePath": "feedback/vk-tooltip.js",
        "moduleDir": "feedback",
        "demo": "<vk-tooltip label=\"Tooltip on hover\" position=\"top\"><vk-button variant=\"ghost\">Hover me</vk-button></vk-tooltip>",
        "variantDemos": [
          {
            "label": "top",
            "html": "<vk-tooltip label=\"Tooltip on top\" position=\"top\"><vk-button variant=\"ghost\" size=\"sm\">top</vk-button></vk-tooltip>"
          },
          {
            "label": "bottom",
            "html": "<vk-tooltip label=\"Tooltip on bottom\" position=\"bottom\"><vk-button variant=\"ghost\" size=\"sm\">bottom</vk-button></vk-tooltip>"
          },
          {
            "label": "left",
            "html": "<vk-tooltip label=\"Tooltip on left\" position=\"left\"><vk-button variant=\"ghost\" size=\"sm\">left</vk-button></vk-tooltip>"
          },
          {
            "label": "right",
            "html": "<vk-tooltip label=\"Tooltip on right\" position=\"right\"><vk-button variant=\"ghost\" size=\"sm\">right</vk-button></vk-tooltip>"
          }
        ]
      },
      {
        "id": "callout",
        "tag": "vk-callout",
        "title": "Callout",
        "description": "Aside box for research notes and status notes, with an optional leading icon.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "default": "note",
            "values": [
              "note",
              "tip",
              "important",
              "neutral",
              "accent",
              "success",
              "muted",
              "danger"
            ],
            "description": "Research tones are tinted; status tones (neutral, accent, success, muted, danger) sit on the surface with a coloured left rule"
          },
          {
            "name": "title",
            "type": "string",
            "description": "Bold heading line"
          },
          {
            "name": "icon",
            "type": "string",
            "description": "vk-icon name shown at the start (e.g. map, rocket, copy, ban)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          },
          {
            "name": "title",
            "description": "Rich heading (used when the title attribute is absent)"
          },
          {
            "name": "icon",
            "description": "Custom leading icon (overrides the icon attribute)"
          }
        ],
        "example": "<vk-callout variant=\"accent\" icon=\"map\"><b>On roadmap.</b> Accepted and planned. Voting stays open until it ships.</vk-callout>",
        "modulePath": "feedback/vk-callout.js",
        "moduleDir": "feedback",
        "demo": "<vk-callout variant=\"note\" title=\"Research note\">Summarize findings here — lighter than vk-alert.</vk-callout>",
        "variantDemos": [
          {
            "label": "note",
            "html": "<vk-callout variant=\"note\" title=\"Note\">General research note.</vk-callout>"
          },
          {
            "label": "tip",
            "html": "<vk-callout variant=\"tip\" title=\"Tip\">Helpful shortcut or hint.</vk-callout>"
          },
          {
            "label": "important",
            "html": "<vk-callout variant=\"important\" title=\"Important\">Critical finding.</vk-callout>"
          },
          {
            "label": "status tones (icon)",
            "html": "<div style=\"display:grid;gap:0.75rem\"><vk-callout variant=\"neutral\" icon=\"lightbulb\"><b>Open.</b> Proposed, not yet decided.</vk-callout><vk-callout variant=\"accent\" icon=\"map\"><b>On roadmap.</b> Accepted and planned. Voting stays open until it ships.</vk-callout><vk-callout variant=\"success\" icon=\"rocket\"><b>Shipped in 0.4.0.</b> Voting is closed.</vk-callout><vk-callout variant=\"muted\" icon=\"copy\"><b>Duplicate of <a href=\"#x\">#12</a>.</b> Its votes count there.</vk-callout><vk-callout variant=\"danger\" icon=\"ban\"><b>Rejected.</b> Outside what the project is for.</vk-callout></div>"
          }
        ]
      },
      {
        "id": "tag",
        "tag": "vk-tag",
        "title": "Tag",
        "description": "Filter chip with optional remove and click events.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "neutral",
              "primary",
              "success",
              "warning",
              "danger"
            ]
          },
          {
            "name": "removable",
            "type": "boolean"
          },
          {
            "name": "clickable",
            "type": "boolean"
          },
          {
            "name": "value",
            "type": "string"
          }
        ],
        "events": [
          {
            "name": "vk-remove",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-click",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-tag removable value=\"draft\">Draft</vk-tag>",
        "modulePath": "feedback/vk-tag.js",
        "moduleDir": "feedback",
        "demo": "<vk-stack direction=\"row\" gap=\"sm\" wrap><vk-tag removable>React</vk-tag><vk-tag removable variant=\"primary\">TypeScript</vk-tag><vk-tag clickable variant=\"success\">+ Add</vk-tag></vk-stack>"
      },
      {
        "id": "meter",
        "tag": "vk-meter",
        "title": "Meter",
        "description": "Threshold-aware gauge for quotas, confidence, and KPIs. Colors adapt to low/high/optimum zones.",
        "attributes": [
          {
            "name": "value",
            "type": "number"
          },
          {
            "name": "min",
            "type": "number"
          },
          {
            "name": "max",
            "type": "number"
          },
          {
            "name": "low",
            "type": "number",
            "description": "Lower threshold (default 25% of range)"
          },
          {
            "name": "high",
            "type": "number",
            "description": "Upper threshold (default 75% of range)"
          },
          {
            "name": "optimum",
            "type": "number",
            "description": "Ideal value; drives auto coloring"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger"
            ],
            "description": "Override auto zone color"
          },
          {
            "name": "size",
            "type": "string",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "show-markers",
            "type": "boolean",
            "description": "Show low/high threshold ticks"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-meter label=\"Quota\" value=\"72\" min=\"0\" max=\"100\"></vk-meter>",
        "modulePath": "feedback/vk-meter.js",
        "moduleDir": "feedback",
        "demo": "<vk-meter label=\"Confidence\" value=\"85\" min=\"0\" max=\"100\" show-markers style=\"max-width:280px\"></vk-meter>",
        "variantDemos": [
          {
            "label": "confidence",
            "html": "<vk-meter label=\"Confidence\" value=\"85\" min=\"0\" max=\"100\" show-markers style=\"max-width:280px\"></vk-meter>"
          },
          {
            "label": "quota",
            "html": "<vk-meter label=\"Storage used\" value=\"72\" min=\"0\" max=\"100\" low=\"60\" high=\"85\" optimum=\"0\" show-markers style=\"max-width:280px\"></vk-meter>"
          },
          {
            "label": "sizes",
            "html": "<div style=\"display:flex;flex-direction:column;gap:1rem;max-width:280px\"><vk-meter label=\"Small\" value=\"40\" size=\"sm\"></vk-meter><vk-meter label=\"Medium\" value=\"55\" size=\"md\"></vk-meter><vk-meter label=\"Large\" value=\"70\" size=\"lg\"></vk-meter></div>"
          }
        ]
      },
      {
        "id": "log",
        "tag": "vk-log",
        "title": "Log",
        "description": "Console-style log viewer with level colors.",
        "attributes": [
          {
            "name": "lines",
            "type": "string",
            "description": "JSON array of { message, level }"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-log lines='[{\"level\":\"info\",\"message\":\"Ready\"}]'></vk-log>",
        "modulePath": "feedback/vk-log.js",
        "moduleDir": "feedback",
        "demo": "<vk-log lines='[{\"level\":\"info\",\"message\":\"Server started\"},{\"level\":\"warn\",\"message\":\"Deprecated API\"},{\"level\":\"error\",\"message\":\"Request failed\"}]' style=\"max-width:480px\"></vk-log>"
      },
      {
        "id": "output",
        "tag": "vk-output",
        "title": "Output",
        "description": "What a program writes, as it writes it: ANSI colours, progress bars that redraw their line, and a view that stays at the end until the reader scrolls up. Give it pieces with `write(string | Uint8Array)`; `clear()` starts again and `scrollToEnd()` goes back to the end.",
        "attributes": [
          {
            "name": "label",
            "type": "string",
            "default": "Output",
            "description": "Accessible name"
          },
          {
            "name": "max-lines",
            "type": "number",
            "default": "5000",
            "description": "Lines to keep; older ones are dropped"
          },
          {
            "name": "empty",
            "type": "string",
            "description": "What to say while there is no output"
          }
        ],
        "events": [
          {
            "name": "vk-follow",
            "detail": "{ following: boolean } the reader left the end, or came back to it"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Text to start with, for output that is already there"
          },
          {
            "name": "note",
            "description": "A line under the output, such as the state of the connection"
          },
          {
            "name": "actions",
            "description": "Links or buttons at the end of that line"
          }
        ],
        "example": "<vk-output label=\"Build\" empty=\"It has written nothing yet.\"></vk-output>",
        "modulePath": "feedback/vk-output.js",
        "moduleDir": "feedback",
        "init": "output",
        "demo": "<vk-output label=\"Build\" empty=\"It has written nothing yet.\" style=\"--vk-output-max-height:14rem\"><span slot=\"note\">Connected</span></vk-output>"
      }
    ]
  },
  {
    "id": "overlay",
    "label": "Overlay",
    "description": "Modals, drawers, and popovers.",
    "components": [
      {
        "id": "modal",
        "tag": "vk-modal",
        "title": "Modal",
        "description": "Dialog modal with focus trap and backdrop.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "max-width",
            "type": "string",
            "description": "CSS max-width"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "title",
            "description": "Dialog title"
          },
          {
            "name": "(default)",
            "description": "Body content"
          },
          {
            "name": "footer",
            "description": "Action buttons"
          }
        ],
        "example": "<vk-button id=\"openModal\">Open</vk-button> <vk-modal id=\"modal\"> <span slot=\"title\">Confirm</span> Are you sure? </vk-modal>",
        "modulePath": "overlay/vk-modal.js",
        "moduleDir": "overlay",
        "demo": "<vk-button id=\"docsModalOpen\" size=\"sm\">Open modal</vk-button><vk-modal id=\"docsModal\"><span slot=\"title\">Delete project</span>This action cannot be undone.<span slot=\"footer\"><vk-button variant=\"danger\" size=\"sm\" id=\"docsModalClose\">Confirm</vk-button></span></vk-modal>",
        "init": "modal"
      },
      {
        "id": "drawer",
        "tag": "vk-drawer",
        "title": "Drawer",
        "description": "Side drawer panel.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "side",
            "type": "string",
            "values": [
              "left",
              "right"
            ]
          },
          {
            "name": "width",
            "type": "string",
            "default": "360px"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-drawer side=\"right\" open>Drawer content</vk-drawer>",
        "modulePath": "overlay/vk-drawer.js",
        "moduleDir": "overlay",
        "demo": "<vk-button id=\"docsDrawerOpen\" size=\"sm\">Open drawer</vk-button><vk-drawer id=\"docsDrawer\" side=\"right\"><span slot=\"header\">Settings</span>Drawer content goes here.</vk-drawer>",
        "init": "drawer",
        "variantDemos": [
          {
            "label": "right",
            "html": "<vk-button id=\"docsDrawerOpen\" size=\"sm\">Open drawer</vk-button><vk-drawer id=\"docsDrawer\" side=\"right\"><span slot=\"header\">Settings</span>Right-side drawer.</vk-drawer>"
          },
          {
            "label": "left",
            "html": "<vk-button id=\"docsDrawerLeftOpen\" size=\"sm\">Open left</vk-button><vk-drawer id=\"docsDrawerLeft\" side=\"left\"><span slot=\"header\">Navigation</span>Left-side drawer.</vk-drawer>"
          }
        ]
      },
      {
        "id": "popover",
        "tag": "vk-popover",
        "title": "Popover",
        "description": "Floating popover anchored to trigger, coordinates, or DOM element.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "placement",
            "type": "string",
            "values": [
              "top",
              "bottom",
              "left",
              "right",
              "top-start",
              "bottom-start",
              "…"
            ]
          },
          {
            "name": "trigger",
            "type": "string",
            "default": "click",
            "values": [
              "click",
              "hover"
            ]
          },
          {
            "name": "anchor-x",
            "type": "number",
            "description": "— viewport X (px); ignores trigger positioning"
          },
          {
            "name": "anchor-y",
            "type": "number",
            "description": "— viewport Y (px)"
          },
          {
            "name": "anchor-offset-x",
            "type": "number",
            "description": "— X offset inside anchorElement (px)"
          },
          {
            "name": "anchor-offset-y",
            "type": "number",
            "description": "— Y offset inside anchorElement (px)"
          },
          {
            "name": "anchor-rect",
            "type": "string",
            "description": "— JSON `{ top, left, width, height }` in viewport px"
          },
          {
            "name": "dismissible",
            "type": "boolean",
            "default": "true",
            "description": "— close on outside click"
          },
          {
            "name": "arrow",
            "type": "boolean",
            "description": "— draw a wedge pointing at the anchor"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "trigger",
            "description": "Click/hover target (optional with programmatic anchor)"
          },
          {
            "name": "content",
            "description": "Popover body"
          }
        ],
        "example": "<vk-popover placement=\"bottom\" trigger=\"click\"><vk-button slot=\"trigger\">Menu</vk-button><div slot=\"content\">Popover content</div></vk-popover>",
        "modulePath": "overlay/vk-popover.js",
        "moduleDir": "overlay",
        "demo": "<vk-popover placement=\"bottom\" trigger=\"click\"><vk-button slot=\"trigger\" size=\"sm\">Popover</vk-button><div slot=\"content\" style=\"padding:0.5rem\">Floating content</div></vk-popover>",
        "init": "popover",
        "variantDemos": [
          {
            "label": "click",
            "html": "<vk-popover placement=\"bottom\" trigger=\"click\"><vk-button slot=\"trigger\" size=\"sm\">Click</vk-button><div slot=\"content\" style=\"padding:0.5rem\">Click-triggered popover</div></vk-popover>"
          },
          {
            "label": "hover",
            "html": "<vk-popover placement=\"top\" trigger=\"hover\"><vk-button slot=\"trigger\" size=\"sm\" variant=\"ghost\">Hover</vk-button><div slot=\"content\" style=\"padding:0.5rem\">Hover-triggered popover</div></vk-popover>"
          },
          {
            "label": "placements",
            "html": "<div style=\"min-height:240px;display:flex;align-items:center;justify-content:center;padding:2.5rem 3rem\"><div id=\"docsPopoverTarget\" style=\"width:128px;height:88px;border:2px solid var(--vk-color-border);border-radius:var(--vk-radius-md);display:flex;align-items:center;justify-content:center;background:var(--vk-color-surface);font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted);font-weight:var(--vk-font-weight-medium)\">Target</div></div><vk-popover id=\"docsPopoverTop\" placement=\"top\"><div slot=\"content\" style=\"padding:0.35rem 0.65rem\">Top</div></vk-popover><vk-popover id=\"docsPopoverBottom\" placement=\"bottom\"><div slot=\"content\" style=\"padding:0.35rem 0.65rem\">Bottom</div></vk-popover><vk-popover id=\"docsPopoverLeft\" placement=\"left\"><div slot=\"content\" style=\"padding:0.35rem 0.65rem\">Left</div></vk-popover><vk-popover id=\"docsPopoverRight\" placement=\"right\"><div slot=\"content\" style=\"padding:0.35rem 0.65rem\">Right</div></vk-popover>"
          },
          {
            "label": "anchor click",
            "html": "<div id=\"docsPopoverMap\" style=\"position:relative;height:160px;border:1px dashed var(--vk-color-border);border-radius:var(--vk-radius-md);display:flex;align-items:center;justify-content:center;color:var(--vk-color-text-muted);font-size:var(--vk-font-size-sm);cursor:crosshair\">Click to comment</div><vk-popover id=\"docsPopoverAnchor\" placement=\"bottom-start\"><div slot=\"content\" style=\"min-width:220px\"><vk-textarea rows=\"3\" placeholder=\"Add a comment…\"></vk-textarea><div style=\"display:flex;gap:0.5rem;margin-top:0.5rem\"><vk-button size=\"sm\">Post</vk-button><vk-button size=\"sm\" variant=\"ghost\" id=\"docsPopoverCancel\">Cancel</vk-button></div></div></vk-popover>"
          }
        ]
      },
      {
        "id": "dock",
        "tag": "vk-dock",
        "title": "Dock",
        "description": "Viewport-docked panel with push/overlay modes, resize, and pin toggle.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "pinned",
            "type": "boolean",
            "default": "true",
            "description": "on wide viewports"
          },
          {
            "name": "unpinned",
            "type": "boolean",
            "description": "— explicit unpinned state (overrides default)"
          },
          {
            "name": "placement",
            "type": "string",
            "default": "right",
            "values": [
              "left",
              "right"
            ]
          },
          {
            "name": "width",
            "type": "number",
            "default": "400",
            "description": "— panel width in px"
          },
          {
            "name": "mode",
            "type": "string",
            "values": [
              "push",
              "overlay"
            ],
            "description": "— auto-derived from pinned + breakpoint when omitted"
          },
          {
            "name": "breakpoint",
            "type": "number",
            "default": "--vk-breakpoint-lg",
            "description": "(1024)"
          },
          {
            "name": "push-target",
            "type": "string",
            "default": "document",
            "description": "— CSS selector for push reflow target"
          },
          {
            "name": "resizable",
            "type": "boolean",
            "default": "true"
          },
          {
            "name": "min-width",
            "type": "number",
            "default": "280"
          },
          {
            "name": "max-width",
            "type": "number",
            "default": "640"
          },
          {
            "name": "storage-key",
            "type": "string",
            "description": "— persist width + pinned in sessionStorage"
          },
          {
            "name": "dismissible",
            "type": "boolean",
            "default": "true",
            "description": "— backdrop click closes in overlay mode"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          },
          {
            "name": "vk-pin",
            "detail": "{}"
          },
          {
            "name": "vk-unpin",
            "detail": "{}"
          },
          {
            "name": "vk-resize",
            "detail": "{ width: number }"
          },
          {
            "name": "vk-push-change",
            "detail": "{ active: boolean, width: number }"
          }
        ],
        "slots": [
          {
            "name": "tab",
            "description": "Collapsed edge trigger when closed"
          },
          {
            "name": "header"
          },
          {
            "name": "(default)",
            "description": "Body"
          },
          {
            "name": "footer"
          }
        ],
        "example": "<vk-dock open pinned placement=\"right\" width=\"400\"><div slot=\"header\">Panel</div><p>Body</p></vk-dock>",
        "modulePath": "overlay/vk-dock.js",
        "moduleDir": "overlay",
        "demo": "<div id=\"docsDockWrap\" style=\"position:relative;min-height:280px;border:1px solid var(--vk-color-border);border-radius:var(--vk-radius-md)\"><div style=\"padding:1rem\"><vk-heading level=\"4\">Preview page</vk-heading><vk-text size=\"sm\" color=\"muted\">See push and overlay tabs for full-page demos.</vk-text></div></div><vk-dock id=\"docsDock\" open pinned push-target=\"#docsDockWrap\" placement=\"right\" width=\"320\" resizable><vk-button slot=\"tab\" size=\"sm\" variant=\"secondary\">Review</vk-button><span slot=\"header\">Comments</span><vk-textarea rows=\"4\" placeholder=\"Draft a comment…\"></vk-textarea><div slot=\"footer\" style=\"display:flex;gap:0.5rem\"><vk-button size=\"sm\">Submit</vk-button><vk-button size=\"sm\" variant=\"ghost\">Approve</vk-button></div></vk-dock>",
        "variantDemos": [
          {
            "label": "push",
            "iframe": "./demos/dock-push.html",
            "html": "<article class=\"page\">\n  <vk-heading level=\"3\">Preview page</vk-heading>\n  <vk-text size=\"sm\" color=\"muted\">Pinned dock pushes this page to the side.</vk-text>\n</article>\n\n<vk-dock open pinned placement=\"right\" width=\"320\" min-width=\"280\" max-width=\"480\" resizable>\n  <vk-button slot=\"tab\" size=\"sm\" variant=\"secondary\">Review</vk-button>\n  <span slot=\"header\">Comments</span>\n  <vk-textarea rows=\"4\" placeholder=\"Draft a comment…\"></vk-textarea>\n  <div slot=\"footer\" style=\"display:flex;gap:0.5rem\">\n    <vk-button size=\"sm\">Submit</vk-button>\n    <vk-button size=\"sm\" variant=\"ghost\">Approve</vk-button>\n  </div>\n</vk-dock>"
          },
          {
            "label": "overlay",
            "iframe": "./demos/dock-overlay.html",
            "html": "<article class=\"page\">\n  <vk-heading level=\"3\">Preview page</vk-heading>\n  <vk-text size=\"sm\" color=\"muted\">Unpinned dock floats over the page with a backdrop.</vk-text>\n</article>\n\n<vk-dock open unpinned placement=\"right\" width=\"360\" min-width=\"280\" max-width=\"480\" resizable>\n  <vk-button slot=\"tab\" size=\"sm\" variant=\"secondary\">Review</vk-button>\n  <span slot=\"header\">Comments</span>\n  <vk-textarea rows=\"4\" placeholder=\"Draft a comment…\"></vk-textarea>\n  <div slot=\"footer\" style=\"display:flex;gap:0.5rem\">\n    <vk-button size=\"sm\">Submit</vk-button>\n    <vk-button size=\"sm\" variant=\"ghost\">Approve</vk-button>\n  </div>\n</vk-dock>"
          }
        ]
      },
      {
        "id": "drawer-sidebar",
        "tag": "vk-drawer-sidebar",
        "title": "Drawer Sidebar",
        "description": "Persistent or overlay sidebar navigation.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "mode",
            "type": "string",
            "values": [
              "push",
              "overlay"
            ]
          },
          {
            "name": "side",
            "type": "string",
            "values": [
              "left",
              "right"
            ]
          },
          {
            "name": "width",
            "type": "string"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-drawer-sidebar mode=\"push\" side=\"left\">Nav items</vk-drawer-sidebar>",
        "modulePath": "overlay/vk-drawer-sidebar.js",
        "moduleDir": "overlay",
        "iframeDemo": "./demos/drawer-sidebar.html"
      },
      {
        "id": "confirm",
        "tag": "vk-confirm",
        "title": "Confirm",
        "description": "Confirmation dialog preset (replaces window.confirm).",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "message",
            "type": "string"
          },
          {
            "name": "confirm-label",
            "type": "string",
            "default": "Confirm"
          },
          {
            "name": "cancel-label",
            "type": "string",
            "default": "Cancel"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "default",
            "values": [
              "default",
              "danger"
            ],
            "description": "Confirm button styling"
          }
        ],
        "events": [
          {
            "name": "vk-confirm",
            "detail": "{}"
          },
          {
            "name": "vk-cancel",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional message content (overrides message attribute)"
          }
        ],
        "example": "<vk-confirm title=\"Delete?\" message=\"This cannot be undone.\" variant=\"danger\" confirm-label=\"Delete\"></vk-confirm>",
        "modulePath": "overlay/vk-confirm.js",
        "moduleDir": "overlay",
        "demo": "<vk-button id=\"docsConfirmOpen\" size=\"sm\" variant=\"danger\">Delete item</vk-button><span id=\"docsConfirmStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-confirm id=\"docsConfirm\" title=\"Delete item?\" message=\"This action cannot be undone.\" variant=\"danger\" confirm-label=\"Delete\"></vk-confirm>",
        "init": "confirm",
        "variantDemos": [
          {
            "label": "danger",
            "html": "<vk-button size=\"sm\" variant=\"danger\">Delete</vk-button><span id=\"docsConfirmDangerStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-confirm title=\"Delete item?\" message=\"This cannot be undone.\" variant=\"danger\" confirm-label=\"Delete\"></vk-confirm>"
          },
          {
            "label": "default",
            "html": "<vk-button size=\"sm\">Save changes</vk-button><span id=\"docsConfirmDefaultStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-confirm title=\"Save changes?\" message=\"Your edits will be published.\" confirm-label=\"Save\"></vk-confirm>"
          }
        ]
      },
      {
        "id": "form-dialog",
        "tag": "vk-form-dialog",
        "title": "Form Dialog",
        "description": "Form dialog preset with validation, built-in actions, and submit loading state.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string",
            "description": "Supporting text below the title"
          },
          {
            "name": "cancel-label",
            "type": "string",
            "default": "Cancel"
          },
          {
            "name": "submit-label",
            "type": "string",
            "default": "Save"
          },
          {
            "name": "submitting",
            "type": "boolean",
            "description": "Disables actions and shows loading on submit"
          },
          {
            "name": "dismissible",
            "type": "boolean",
            "default": "true",
            "description": "Close on backdrop click and Escape"
          },
          {
            "name": "max-width",
            "type": "string",
            "default": "480px"
          }
        ],
        "events": [
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          },
          {
            "name": "vk-cancel",
            "detail": "{}"
          },
          {
            "name": "vk-submit",
            "detail": "{ data: Record<string, unknown> }"
          },
          {
            "name": "vk-error",
            "detail": "{ errors: string[] }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Form fields (e.g. vk-input, vk-select)"
          },
          {
            "name": "actions",
            "description": "Optional footer actions (replaces default Cancel/Save buttons)"
          }
        ],
        "example": "<vk-button id=\"openProfile\">Edit profile</vk-button> <vk-form-dialog id=\"profileDialog\" title=\"Edit profile\" description=\"Update your public profile details.\"> <vk-input label=\"Display name\" name=\"name\" required value=\"Alex\"></vk-input> <vk-input label=\"Email\" name=\"email\" type=\"email\" required value=\"alex@example.com\"></vk-input> </vk-form-dialog>",
        "modulePath": "overlay/vk-form-dialog.js",
        "moduleDir": "overlay",
        "demo": "<vk-button id=\"docsFormDialogOpen\" size=\"sm\">Edit profile</vk-button><span id=\"docsFormDialogStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-form-dialog id=\"docsFormDialog\" title=\"Edit profile\" description=\"Update your public profile details.\"><vk-input label=\"Display name\" name=\"name\" required value=\"Alex Chen\"></vk-input><vk-input label=\"Email\" name=\"email\" type=\"email\" required value=\"alex@example.com\"></vk-input></vk-form-dialog>",
        "init": "formDialog"
      }
    ]
  },
  {
    "id": "navigation",
    "label": "Navigation",
    "description": "Tabs, menus, and wayfinding.",
    "components": [
      {
        "id": "tabs",
        "tag": "vk-tabs",
        "title": "Tabs",
        "description": "Tabbed panels with underline or pill variant. With only <a href> children it is link navigation instead (no panels): each tab is a page, the current one has aria-current=\"page\", and a data-count attribute shows a count after the label.",
        "attributes": [
          {
            "name": "labels",
            "type": "string",
            "description": "Comma-separated tab labels (panel mode)"
          },
          {
            "name": "active",
            "type": "number",
            "default": "0",
            "description": "Selected tab (panel mode)"
          },
          {
            "name": "variant",
            "type": "string",
            "default": "underline",
            "values": [
              "underline",
              "pills"
            ]
          },
          {
            "name": "embedded",
            "type": "boolean",
            "description": "Panel-style chrome when nested in vk-panel"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible name of the <nav> (link mode) or tablist"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ index: number } (panel mode)"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Panel mode: one element per panel. Link mode: <a href> tabs, the current one with aria-current=\"page\", optional data-count=\"7\""
          }
        ],
        "example": "<vk-tabs label=\"My suggestions\"><a href=\"?tab=written\" data-count=\"2\">Written</a><a href=\"?tab=voted\" aria-current=\"page\" data-count=\"7\">Voted</a></vk-tabs>\n<vk-panel fill=\"sunken\" padding=\"none\"><vk-tabs embedded labels=\"Primary,Secondary\"><div>...</div><div>...</div></vk-tabs></vk-panel>",
        "modulePath": "navigation/vk-tabs.js",
        "moduleDir": "navigation",
        "demo": "<vk-tabs labels=\"Preview,Code\" variant=\"pills\"><div>Preview panel</div><div><vk-code>npm i</vk-code></div></vk-tabs>",
        "variantDemos": [
          {
            "label": "underline",
            "html": "<vk-tabs labels=\"One,Two,Three\" variant=\"underline\"><div>Panel 1</div><div>Panel 2</div><div>Panel 3</div></vk-tabs>"
          },
          {
            "label": "pills",
            "html": "<vk-tabs labels=\"Preview,Code,Settings\" variant=\"pills\"><div>Preview</div><div>Code</div><div>Settings</div></vk-tabs>"
          },
          {
            "label": "scrollable",
            "html": "<vk-tabs labels=\"Overview,Analytics,Reports,Settings,Integrations,Billing,Team,Audit\" variant=\"underline\" style=\"max-width:280px\"><div>Overview</div><div>Analytics</div><div>Reports</div><div>Settings</div><div>Integrations</div><div>Billing</div><div>Team</div><div>Audit</div></vk-tabs>"
          },
          {
            "label": "links · counts",
            "html": "<vk-tabs label=\"My suggestions\"><a href=\"#written\" data-count=\"2\">Written</a><a href=\"#voted\" aria-current=\"page\" data-count=\"7\">Voted</a></vk-tabs>"
          },
          {
            "label": "links · pills",
            "html": "<vk-tabs label=\"Sections\" variant=\"pills\"><a href=\"#o\">Overview</a><a href=\"#a\" aria-current=\"page\" data-count=\"12\">Analytics</a><a href=\"#r\">Reports</a></vk-tabs>"
          }
        ]
      },
      {
        "id": "breadcrumb",
        "tag": "vk-breadcrumb",
        "title": "Breadcrumb",
        "description": "Breadcrumb trail from pipe-delimited items.",
        "attributes": [
          {
            "name": "items",
            "type": "string",
            "description": "Label|href pairs: Home|/, Page|/page"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-breadcrumb items=\"Home|/, Docs|/docs, Button\"></vk-breadcrumb>",
        "modulePath": "navigation/vk-breadcrumb.js",
        "moduleDir": "navigation",
        "demo": "<vk-breadcrumb items=\"Home|/, Components|#, Button\"></vk-breadcrumb>"
      },
      {
        "id": "pagination",
        "tag": "vk-pagination",
        "title": "Pagination",
        "description": "Page number pagination control.",
        "attributes": [
          {
            "name": "total",
            "type": "number",
            "description": "Total pages"
          },
          {
            "name": "current",
            "type": "number",
            "default": "1"
          },
          {
            "name": "siblings",
            "type": "number",
            "description": "Pages shown each side"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ page: number }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-pagination total=\"10\" current=\"3\" siblings=\"1\"></vk-pagination>",
        "modulePath": "navigation/vk-pagination.js",
        "moduleDir": "navigation",
        "demo": "<vk-pagination total=\"8\" current=\"2\"></vk-pagination>"
      },
      {
        "id": "steps",
        "tag": "vk-steps",
        "title": "Steps",
        "description": "Multi-step progress indicator.",
        "attributes": [
          {
            "name": "labels",
            "type": "string",
            "description": "Comma-separated step labels"
          },
          {
            "name": "current",
            "type": "number",
            "default": "0"
          },
          {
            "name": "orientation",
            "type": "string",
            "values": [
              "horizontal",
              "vertical"
            ]
          },
          {
            "name": "size",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-steps labels=\"Account,Profile,Done\" current=\"1\"></vk-steps>",
        "modulePath": "navigation/vk-steps.js",
        "moduleDir": "navigation",
        "demo": "<vk-steps labels=\"Cart,Pay,Ship\" current=\"1\"></vk-steps>"
      },
      {
        "id": "menu",
        "tag": "vk-menu",
        "title": "Menu",
        "description": "Dropdown menu with keyboard navigation.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "placement",
            "type": "string",
            "values": [
              "bottom",
              "top"
            ]
          }
        ],
        "events": [
          {
            "name": "vk-select",
            "detail": "{ text: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-menu> <vk-button slot=\"trigger\">Actions</vk-button> <div class=\"item\">Edit</div> <div class=\"item\">Delete</div> </vk-menu>",
        "modulePath": "navigation/vk-menu.js",
        "moduleDir": "navigation"
      },
      {
        "id": "sidebar",
        "tag": "vk-sidebar",
        "title": "Sidebar",
        "description": "Side navigation: a list of links with the current one marked, collapsible to a rail, and a horizontal scrolling strip on a phone.",
        "attributes": [
          {
            "name": "heading",
            "type": "string",
            "description": "Small heading above the links (hidden in the phone strip); also names the nav"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible name of the nav when there is no heading (default \"Sidebar\")"
          },
          {
            "name": "collapsible",
            "type": "boolean",
            "description": "Show the collapse button in the header"
          },
          {
            "name": "collapsed",
            "type": "boolean",
            "description": "Narrow icon rail"
          },
          {
            "name": "strip",
            "type": "string",
            "default": "sidebar",
            "values": [
              "sidebar",
              "lg",
              "md",
              "sm",
              "xs",
              "none"
            ],
            "description": "Below this --vk-breakpoint-* the list becomes a horizontal scrolling strip; none keeps it vertical"
          }
        ],
        "events": [
          {
            "name": "vk-toggle",
            "detail": "{ collapsed: boolean }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Links: <a href>, mark the current one with aria-current=\"page\"; <h3> and <hr> group them. For the collapsed rail, lead each link with a vk-icon and wrap its text in a <span> (hidden in the rail)"
          },
          {
            "name": "brand",
            "description": "Logo / title in the header"
          }
        ],
        "example": "<vk-sidebar heading=\"Rooms\"> <a href=\"?room=community\">#community</a> <a href=\"?room=pot\" aria-current=\"page\">#pot</a> <a href=\"?room=rig\">#rig</a> </vk-sidebar>",
        "modulePath": "navigation/vk-sidebar.js",
        "moduleDir": "navigation",
        "demo": "<div style=\"display:flex;height:220px;border:1px solid var(--vk-color-border)\"><vk-sidebar heading=\"Rooms\" strip=\"none\"><a href=\"#a\">#community</a><a href=\"#b\" aria-current=\"page\">#pot</a><a href=\"#c\">#rig</a><a href=\"#d\">#roast</a></vk-sidebar><div style=\"flex:1;padding:1rem\">Room</div></div>",
        "variantDemos": [
          {
            "label": "current item",
            "html": "<div style=\"display:flex;height:220px;border:1px solid var(--vk-color-border)\"><vk-sidebar heading=\"Rooms\" strip=\"none\"><a href=\"#a\">#community</a><a href=\"#b\" aria-current=\"page\">#pot</a><a href=\"#c\">#rig</a><a href=\"#d\">#roast</a></vk-sidebar><div style=\"flex:1;padding:1rem\">Room</div></div>"
          },
          {
            "label": "collapsible",
            "html": "<div style=\"display:flex;height:220px;border:1px solid var(--vk-color-border)\"><vk-sidebar collapsible strip=\"none\"><span slot=\"brand\">Admin</span><h3>Roles</h3><a href=\"#g\"><vk-icon name=\"shield\"></vk-icon><span>Guest</span></a><a href=\"#m\" aria-current=\"page\"><vk-icon name=\"shield\"></vk-icon><span>Member</span></a><a href=\"#c\"><vk-icon name=\"shield\"></vk-icon><span>Contributor</span></a></vk-sidebar><div style=\"flex:1;padding:1rem\">Role</div></div>"
          }
        ]
      },
      {
        "id": "navbar",
        "tag": "vk-navbar",
        "title": "Navbar",
        "description": "Top navigation bar: brand, page links with the current one underlined, an actions area, and a menu button on narrow widths.",
        "attributes": [
          {
            "name": "brand-href",
            "type": "string",
            "default": "/",
            "description": "Link wrapped around the brand slot (skipped when the brand is itself an <a>)"
          },
          {
            "name": "sticky",
            "type": "boolean",
            "description": "Stick to the top of the viewport while scrolling"
          },
          {
            "name": "label",
            "type": "string",
            "default": "Main",
            "description": "Accessible name of the link list (<nav aria-label>)"
          },
          {
            "name": "mobile-open",
            "type": "boolean",
            "description": "Narrow widths: show the link list as a panel under the bar (set by the menu button)"
          }
        ],
        "events": [
          {
            "name": "vk-toggle",
            "detail": "{ open: boolean } when the menu button opens or closes the panel"
          }
        ],
        "slots": [
          {
            "name": "brand",
            "description": "Logo / brand (an <a href> here is used as the brand link)"
          },
          {
            "name": "(default)",
            "description": "Page links: <a href>, mark the current page with aria-current=\"page\""
          },
          {
            "name": "actions",
            "description": "End of the bar, always visible: sign-in button, account avatar"
          }
        ],
        "example": "<vk-navbar sticky> <a slot=\"brand\" href=\"/\">App</a> <a href=\"/\" aria-current=\"page\">Home</a> <a href=\"/docs\">Docs</a> <vk-button slot=\"actions\" size=\"sm\"><a href=\"/sign-in\">Sign in</a></vk-button> </vk-navbar>",
        "modulePath": "navigation/vk-navbar.js",
        "moduleDir": "navigation",
        "demo": "<vk-navbar><a slot=\"brand\" href=\"#home\">Community</a><a href=\"#s\">Suggestions</a><a href=\"#r\" aria-current=\"page\">Roadmap</a><a href=\"#c\">Changelog</a><vk-button slot=\"actions\" size=\"sm\" variant=\"secondary\"><a href=\"#signin\">Sign in</a></vk-button></vk-navbar>",
        "variantDemos": [
          {
            "label": "links + actions",
            "html": "<vk-navbar><a slot=\"brand\" href=\"#home\">Community</a><a href=\"#s\">Suggestions</a><a href=\"#r\" aria-current=\"page\">Roadmap</a><a href=\"#c\">Changelog</a><vk-button slot=\"actions\" size=\"sm\" variant=\"secondary\"><a href=\"#signin\">Sign in</a></vk-button></vk-navbar>"
          },
          {
            "label": "narrow (menu button)",
            "html": "<div style=\"max-width:380px\"><vk-navbar><a slot=\"brand\" href=\"#home\">Community</a><a href=\"#s\">Suggestions</a><a href=\"#r\" aria-current=\"page\">Roadmap</a><a href=\"#c\">Changelog</a><vk-button slot=\"actions\" size=\"sm\" variant=\"secondary\"><a href=\"#signin\">Sign in</a></vk-button></vk-navbar></div>"
          }
        ]
      },
      {
        "id": "command-palette",
        "tag": "vk-command-palette",
        "title": "Command Palette",
        "description": "Command palette with grouped results, recents, and keyboard navigation.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON [{ group?, items: [{ value, label, hint?, icon? }] }]"
          },
          {
            "name": "recents",
            "type": "string",
            "description": "JSON [{ value, label, hint?, icon? }]"
          },
          {
            "name": "debounce",
            "type": "number",
            "default": "200"
          }
        ],
        "events": [
          {
            "name": "vk-search",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-select",
            "detail": "{ value: string, item: object }"
          },
          {
            "name": "vk-open",
            "detail": "{}"
          },
          {
            "name": "vk-close",
            "detail": "{}"
          }
        ],
        "slots": [],
        "example": "<vk-command-palette open placeholder=\"Search commands…\" options='[{\"items\":[{\"value\":\"home\",\"label\":\"Go home\",\"icon\":\"home\"}]}]'></vk-command-palette>",
        "modulePath": "navigation/vk-command-palette.js",
        "moduleDir": "navigation",
        "demo": "<vk-button id=\"docsCmdOpen\" size=\"sm\">Open command palette</vk-button><vk-command-palette id=\"docsCmdPalette\" open placeholder=\"Search commands…\" options='[{\"group\":\"Navigation\",\"items\":[{\"value\":\"home\",\"label\":\"Go to Home\",\"hint\":\"Dashboard overview\",\"icon\":\"home\"},{\"value\":\"settings\",\"label\":\"Settings\",\"hint\":\"Preferences and account\",\"icon\":\"settings\"}]},{\"group\":\"Actions\",\"items\":[{\"value\":\"new\",\"label\":\"New document\",\"hint\":\"Create a blank page\",\"icon\":\"file\"},{\"value\":\"share\",\"label\":\"Share project\",\"hint\":\"Invite collaborators\",\"icon\":\"external\"}]}]' recents='[{\"value\":\"home\",\"label\":\"Go to Home\",\"hint\":\"Dashboard overview\",\"icon\":\"home\"},{\"value\":\"new\",\"label\":\"New document\",\"hint\":\"Create a blank page\",\"icon\":\"file\"}]'></vk-command-palette><p id=\"docsCmdStatus\" style=\"margin-top:0.75rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\">Press Escape to close. Select a command to see the result.</p>",
        "init": "commandPalette"
      }
    ]
  },
  {
    "id": "media",
    "label": "Media",
    "description": "Icons, images, avatars, and maps.",
    "components": [
      {
        "id": "icon",
        "tag": "vk-icon",
        "title": "Icon",
        "description": "SVG icon from the built-in sprite.",
        "attributes": [
          {
            "name": "name",
            "type": "string",
            "description": "Icon name (search, user, moon, …)"
          },
          {
            "name": "size",
            "type": "string|number",
            "default": "24"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible label (omit for decorative)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-icon name=\"search\" size=\"24\"></vk-icon>",
        "modulePath": "media/vk-icon.js",
        "moduleDir": "media",
        "demo": "<div style=\"display:flex;gap:0.75rem\"><vk-icon name=\"search\" size=\"24\"></vk-icon><vk-icon name=\"user\" size=\"24\"></vk-icon><vk-icon name=\"settings\" size=\"24\"></vk-icon></div>"
      },
      {
        "id": "image",
        "tag": "vk-image",
        "title": "Image",
        "description": "Image with lazy loading, ratio, and fallback.",
        "attributes": [
          {
            "name": "src",
            "type": "string"
          },
          {
            "name": "alt",
            "type": "string"
          },
          {
            "name": "ratio",
            "type": "number",
            "description": "Aspect ratio width/height"
          },
          {
            "name": "fit",
            "type": "string",
            "values": [
              "cover",
              "contain",
              "fill"
            ]
          },
          {
            "name": "lazy",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-image src=\"/photo.jpg\" alt=\"Landscape\" ratio=\"1.6\" lazy></vk-image>",
        "modulePath": "media/vk-image.js",
        "moduleDir": "media",
        "demo": "<vk-image ratio=\"1.6\" src=\"https://picsum.photos/seed/vk1/640/400\" alt=\"Mountain vista\" style=\"max-width:280px\"></vk-image>"
      },
      {
        "id": "preview-frame",
        "tag": "vk-preview-frame",
        "title": "Preview Frame",
        "description": "A running website inside the page, with an address bar, load again, and the width of a tablet or a phone, for previews of a change. It opens only web addresses, and never a page of its own origin, which would run with the reader's session.",
        "attributes": [
          {
            "name": "src",
            "type": "string",
            "description": "Address to open"
          },
          {
            "name": "size",
            "type": "string",
            "default": "full",
            "values": [
              "full",
              "tablet",
              "phone"
            ]
          },
          {
            "name": "label",
            "type": "string",
            "default": "Preview",
            "description": "Accessible name of the frame"
          }
        ],
        "events": [
          {
            "name": "vk-navigate",
            "detail": "{ url: string } the reader opened another address"
          }
        ],
        "slots": [
          {
            "name": "start",
            "description": "Between load again and the address, such as a choice of previews"
          }
        ],
        "example": "<vk-preview-frame src=\"https://example.com/\" label=\"Example\"></vk-preview-frame>",
        "modulePath": "media/vk-preview-frame.js",
        "moduleDir": "media",
        "demo": "<vk-preview-frame src=\"https://example.com/\" label=\"Example\" size=\"phone\"></vk-preview-frame>"
      },
      {
        "id": "avatar",
        "tag": "vk-avatar",
        "title": "Avatar",
        "description": "Avatar of a person or an agent, from an image, initials or a generated face, with an optional status.",
        "attributes": [
          {
            "name": "src",
            "type": "string"
          },
          {
            "name": "initials",
            "type": "string"
          },
          {
            "name": "face",
            "type": "string",
            "description": "Seed for a generated face, such as the name of an agent: the same seed always gives the same face. Goes well with `square`"
          },
          {
            "name": "size",
            "type": "string|number",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "square",
            "type": "boolean"
          },
          {
            "name": "status",
            "type": "string",
            "values": [
              "online",
              "away",
              "offline",
              "busy"
            ]
          },
          {
            "name": "alt",
            "type": "string",
            "default": "avatar",
            "description": "Image alt text"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-avatar initials=\"AB\" status=\"online\"></vk-avatar>",
        "modulePath": "media/vk-avatar.js",
        "moduleDir": "media",
        "demo": "<div style=\"display:flex;gap:0.5rem\"><vk-avatar initials=\"AB\" status=\"online\"></vk-avatar><vk-avatar initials=\"CD\" size=\"lg\"></vk-avatar></div>",
        "variantDemos": [
          {
            "label": "initials",
            "html": "<div style=\"display:flex;gap:0.5rem\"><vk-avatar initials=\"AB\"></vk-avatar><vk-avatar initials=\"CD\" square></vk-avatar></div>"
          },
          {
            "label": "generated face",
            "html": "<div style=\"display:flex;gap:0.5rem\"><vk-avatar face=\"planner\" alt=\"Planner\" square></vk-avatar><vk-avatar face=\"builder\" alt=\"Builder\" square></vk-avatar><vk-avatar face=\"reviewer\" alt=\"Reviewer\" square status=\"online\"></vk-avatar></div>"
          },
          {
            "label": "online",
            "html": "<vk-avatar initials=\"AB\" status=\"online\"></vk-avatar>"
          },
          {
            "label": "away",
            "html": "<vk-avatar initials=\"CD\" status=\"away\"></vk-avatar>"
          },
          {
            "label": "offline",
            "html": "<vk-avatar initials=\"EF\" status=\"offline\"></vk-avatar>"
          },
          {
            "label": "busy",
            "html": "<vk-avatar initials=\"GH\" status=\"busy\"></vk-avatar>"
          },
          {
            "label": "sizes",
            "html": "<div style=\"display:flex;gap:0.5rem;align-items:center\"><vk-avatar initials=\"S\" size=\"sm\"></vk-avatar><vk-avatar initials=\"M\"></vk-avatar><vk-avatar initials=\"L\" size=\"lg\"></vk-avatar></div>"
          }
        ]
      },
      {
        "id": "system-logo",
        "tag": "vk-system-logo",
        "title": "System Logo",
        "description": "Operating system and Linux distribution logo.",
        "attributes": [
          {
            "name": "system",
            "type": "string",
            "description": "OS or distro name (e.g. macOS, Windows, Ubuntu 24.04, NixOS)"
          },
          {
            "name": "size",
            "type": "string|number",
            "default": "24"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible label (defaults to resolved system name)"
          }
        ],
        "events": [],
        "slots": [],
        "example": "<vk-system-logo system=\"Ubuntu\" size=\"32\"></vk-system-logo>\n<vk-system-logo system=\"NixOS\" size=\"24\" label=\"NixOS\"></vk-system-logo>",
        "modulePath": "media/vk-system-logo.js",
        "moduleDir": "media",
        "demo": "<div style=\"display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center\"><vk-system-logo system=\"macOS\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Windows\" size=\"28\"></vk-system-logo><vk-system-logo system=\"NixOS\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Arch Linux\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Ubuntu\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Debian\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Fedora\" size=\"28\"></vk-system-logo><vk-system-logo system=\"openSUSE\" size=\"28\"></vk-system-logo></div>",
        "variantDemos": [
          {
            "label": "version strings",
            "html": "<div style=\"display:flex;gap:0.75rem;align-items:center\"><vk-system-logo system=\"Ubuntu 24.04 LTS\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Debian 12\" size=\"28\"></vk-system-logo><vk-system-logo system=\"Windows 11\" size=\"28\"></vk-system-logo></div>"
          },
          {
            "label": "sizes",
            "html": "<div style=\"display:flex;gap:0.75rem;align-items:center\"><vk-system-logo system=\"NixOS\" size=\"20\"></vk-system-logo><vk-system-logo system=\"NixOS\" size=\"28\"></vk-system-logo><vk-system-logo system=\"NixOS\" size=\"40\"></vk-system-logo></div>"
          }
        ]
      },
      {
        "id": "map",
        "tag": "vk-map",
        "title": "Map",
        "description": "Interactive tile map with pan and zoom, powered by Leaflet.",
        "attributes": [
          {
            "name": "lat",
            "type": "number",
            "default": "48.8566"
          },
          {
            "name": "lng",
            "type": "number",
            "default": "2.3522"
          },
          {
            "name": "zoom",
            "type": "number",
            "default": "12"
          },
          {
            "name": "tiles",
            "type": "string",
            "default": "osm",
            "values": [
              "osm",
              "dark",
              "voyager",
              "topo"
            ],
            "description": "Basemap tile style"
          },
          {
            "name": "height",
            "type": "number",
            "default": "300"
          },
          {
            "name": "markers",
            "type": "string",
            "description": "JSON array of {lat, lng, label?}"
          }
        ],
        "events": [
          {
            "name": "vk-map-click",
            "detail": "Fired with { lat, lng } when the map is clicked"
          }
        ],
        "slots": [],
        "example": "<vk-map lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"280\" tiles=\"dark\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]'></vk-map>",
        "modulePath": "media/vk-map.js",
        "moduleDir": "media",
        "demo": "<vk-map lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"280\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-map>",
        "variantDemos": [
          {
            "label": "OpenStreetMap",
            "html": "<vk-map tiles=\"osm\" lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"260\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-map>"
          },
          {
            "label": "Dark",
            "html": "<vk-map tiles=\"dark\" lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"260\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-map>"
          },
          {
            "label": "Voyager",
            "html": "<vk-map tiles=\"voyager\" lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"260\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-map>"
          },
          {
            "label": "Topographic",
            "html": "<vk-map tiles=\"topo\" lat=\"48.8566\" lng=\"2.3522\" zoom=\"12\" height=\"260\" markers='[{\"lat\":48.8566,\"lng\":2.3522,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-map>"
          }
        ]
      },
      {
        "id": "lightbox",
        "tag": "vk-lightbox",
        "title": "Lightbox",
        "description": "Full-screen media lightbox with navigation and optional overlay slot.",
        "attributes": [
          {
            "name": "open",
            "type": "boolean"
          },
          {
            "name": "index",
            "type": "number",
            "default": "0",
            "description": "Active item index"
          },
          {
            "name": "items",
            "type": "string",
            "description": "JSON array of {src, alt?, caption?}"
          }
        ],
        "events": [
          {
            "name": "vk-close",
            "detail": "{}"
          },
          {
            "name": "vk-change",
            "detail": "{ index, item }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Optional overlay content (e.g. face boxes) shown over the image"
          }
        ],
        "example": "<vk-lightbox open items='[{\"src\":\"/a.jpg\",\"caption\":\"Photo A\"}]'></vk-lightbox>",
        "modulePath": "media/vk-lightbox.js",
        "moduleDir": "media",
        "demo": "<vk-button id=\"docsLightboxOpen\" size=\"sm\">Open lightbox</vk-button><vk-lightbox id=\"docsLightbox\" items='[{\"src\":\"https://picsum.photos/seed/vk1/960/640\",\"alt\":\"Landscape\",\"caption\":\"Mountain vista\"},{\"src\":\"https://picsum.photos/seed/vk2/960/640\",\"alt\":\"City\",\"caption\":\"City skyline\"},{\"src\":\"https://picsum.photos/seed/vk3/960/640\",\"alt\":\"Forest\",\"caption\":\"Forest path\"}]'></vk-lightbox>",
        "init": "lightbox"
      },
      {
        "id": "audio",
        "tag": "vk-audio",
        "title": "Audio",
        "description": "Audio player with segment playback and native controls.",
        "attributes": [
          {
            "name": "src",
            "type": "string",
            "description": "Audio source URL"
          },
          {
            "name": "segments",
            "type": "string",
            "description": "JSON array of { id, start, end, label }"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Player title"
          }
        ],
        "events": [
          {
            "name": "vk-segment-play",
            "detail": "{ id, start, end }"
          },
          {
            "name": "vk-play"
          },
          {
            "name": "vk-pause"
          }
        ],
        "slots": [],
        "example": "<vk-audio src=\"/audio.mp3\" segments='[{\"id\":\"a\",\"start\":0,\"end\":30,\"label\":\"Intro\"}]' label=\"Recording\"></vk-audio>",
        "modulePath": "media/vk-audio.js",
        "moduleDir": "media",
        "demo": "<vk-audio label=\"Call recording\" src=\"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3\" segments='[{\"id\":\"intro\",\"start\":0,\"end\":15,\"label\":\"Introduction\"},{\"id\":\"discussion\",\"start\":15,\"end\":45,\"label\":\"Main discussion\"},{\"id\":\"wrap\",\"start\":45,\"end\":75,\"label\":\"Wrap-up\"}]' style=\"max-width:480px\"></vk-audio>"
      }
    ]
  },
  {
    "id": "charts",
    "label": "Charts",
    "description": "Data visualization with ECharts and Mermaid diagrams.",
    "components": [
      {
        "id": "chart",
        "tag": "vk-chart",
        "title": "Chart",
        "description": "Bar, line, area, and pie charts powered by ECharts. The property `overrides` takes ECharts options that may hold functions, such as formatters; each of its top-level keys replaces the one of `options`.",
        "attributes": [
          {
            "name": "type",
            "type": "string",
            "values": [
              "bar",
              "line",
              "area",
              "pie"
            ]
          },
          {
            "name": "data",
            "type": "string",
            "description": "JSON chart data"
          },
          {
            "name": "height",
            "type": "number",
            "default": "300"
          },
          {
            "name": "theme",
            "type": "string",
            "description": "ECharts theme override"
          },
          {
            "name": "options",
            "type": "string"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-chart type=\"bar\" height=\"260\" data='{\"labels\":[\"A\",\"B\"],\"datasets\":[{\"label\":\"Sales\",\"values\":[10,20]}]}'> </vk-chart>",
        "modulePath": "charts/vk-chart.js",
        "moduleDir": "charts",
        "demo": "<vk-chart type=\"bar\" height=\"220\" data='{\"labels\":[\"Jan\",\"Feb\",\"Mar\"],\"datasets\":[{\"label\":\"Revenue\",\"values\":[120,190,150]}]}' style=\"max-width:360px\"></vk-chart>",
        "variantDemos": [
          {
            "label": "bar",
            "html": "<vk-chart type=\"bar\" height=\"200\" data='{\"labels\":[\"A\",\"B\",\"C\"],\"datasets\":[{\"label\":\"Series\",\"values\":[12,28,19]}]}' style=\"max-width:340px\"></vk-chart>"
          },
          {
            "label": "line",
            "html": "<vk-chart type=\"line\" height=\"200\" data='{\"labels\":[\"A\",\"B\",\"C\"],\"datasets\":[{\"label\":\"Series\",\"values\":[12,28,19]}]}' style=\"max-width:340px\"></vk-chart>"
          },
          {
            "label": "area",
            "html": "<vk-chart type=\"area\" height=\"200\" data='{\"labels\":[\"A\",\"B\",\"C\"],\"datasets\":[{\"label\":\"Series\",\"values\":[12,28,19]}]}' style=\"max-width:340px\"></vk-chart>"
          },
          {
            "label": "pie",
            "html": "<vk-chart type=\"pie\" height=\"200\" data='{\"labels\":[\"A\",\"B\",\"C\"],\"datasets\":[{\"label\":\"Series\",\"values\":[12,28,19]}]}' style=\"max-width:340px\"></vk-chart>"
          }
        ]
      },
      {
        "id": "chart-map",
        "tag": "vk-chart-map",
        "title": "Chart Map",
        "description": "Country/region choropleth map with optional markers, powered by ECharts and echarts-maps.",
        "attributes": [
          {
            "name": "region",
            "type": "string",
            "default": "France",
            "description": "Country bundle name from echarts-maps/echarts-countries-js (e.g. France, United_Kingdom)"
          },
          {
            "name": "height",
            "type": "number",
            "default": "300"
          },
          {
            "name": "data",
            "type": "string",
            "description": "JSON array of {name, value} for region coloring"
          },
          {
            "name": "markers",
            "type": "string",
            "description": "JSON array of {lng, lat, label?, value?} scatter points"
          },
          {
            "name": "roam",
            "type": "boolean",
            "default": "true",
            "description": "Enable pan and zoom"
          }
        ],
        "events": [
          {
            "name": "vk-chart-map-click",
            "detail": "Fired with { name, value, seriesType } when a region is clicked"
          }
        ],
        "slots": [],
        "example": "<vk-chart-map region=\"France\" height=\"280\" markers='[{\"lng\":2.3522,\"lat\":48.8566,\"label\":\"Paris\"}]'></vk-chart-map>",
        "modulePath": "charts/vk-chart-map.js",
        "moduleDir": "charts",
        "demo": "<vk-chart-map region=\"France\" height=\"280\" markers='[{\"lng\":2.3522,\"lat\":48.8566,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-chart-map>",
        "variantDemos": [
          {
            "label": "France · marker",
            "html": "<vk-chart-map region=\"France\" height=\"280\" markers='[{\"lng\":2.3522,\"lat\":48.8566,\"label\":\"Paris\"}]' style=\"max-width:480px\"></vk-chart-map>"
          },
          {
            "label": "United Kingdom",
            "html": "<vk-chart-map region=\"United_Kingdom\" height=\"260\" markers='[{\"lng\":-0.1278,\"lat\":51.5074,\"label\":\"London\"}]' style=\"max-width:480px\"></vk-chart-map>"
          },
          {
            "label": "France · regions",
            "html": "<vk-chart-map region=\"France\" height=\"260\" data='[{\"name\":\"Brittany\",\"value\":80},{\"name\":\"Ile-de-France\",\"value\":100}]' style=\"max-width:480px\"></vk-chart-map>"
          }
        ]
      },
      {
        "id": "radar",
        "tag": "vk-radar",
        "title": "Radar",
        "description": "Radar chart for comparing one or more series across shared axes.",
        "attributes": [
          {
            "name": "data",
            "type": "string",
            "description": "JSON `{ \"axes\": [...], \"series\": [{ \"label\", \"values\" }] }`; an axis may be a string or `{ \"name\", \"max\" }`"
          },
          {
            "name": "options",
            "type": "string",
            "description": "Additional ECharts option overrides (JSON)"
          },
          {
            "name": "theme",
            "type": "string",
            "description": "ECharts theme override"
          },
          {
            "name": "height",
            "type": "number",
            "default": "320"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-radar height=\"320\" data='{\"axes\":[\"Safety\",\"Coverage\"],\"series\":[{\"label\":\"protector\",\"values\":[90,72]}]}'></vk-radar>",
        "modulePath": "charts/vk-radar.js",
        "moduleDir": "charts",
        "demo": "<vk-radar height=\"320\" data='{\"axes\":[\"Safety\",\"Coverage\",\"Formatting\",\"Speed\"],\"series\":[{\"label\":\"protector\",\"values\":[90,72,98,64]},{\"label\":\"deno\",\"values\":[64,81,88,77]}]}' style=\"max-width:400px\"></vk-radar>",
        "variantDemos": [
          {
            "label": "two series",
            "html": "<vk-radar height=\"300\" data='{\"axes\":[\"Safety\",\"Coverage\",\"Formatting\",\"Speed\"],\"series\":[{\"label\":\"protector\",\"values\":[90,72,98,64]},{\"label\":\"deno\",\"values\":[64,81,88,77]}]}' style=\"max-width:380px\"></vk-radar>"
          },
          {
            "label": "single series",
            "html": "<vk-radar height=\"280\" data='{\"axes\":[\"Safety\",\"Coverage\",\"Formatting\",\"Speed\"],\"series\":[{\"label\":\"protector\",\"values\":[90,72,98,64]}]}' style=\"max-width:340px\"></vk-radar>"
          },
          {
            "label": "fixed axis max",
            "html": "<vk-radar height=\"280\" data='{\"axes\":[{\"name\":\"Safety\",\"max\":100},{\"name\":\"Coverage\",\"max\":100},{\"name\":\"Chaos\",\"max\":10}],\"series\":[{\"label\":\"protector\",\"values\":[90,72,4]}]}' style=\"max-width:340px\"></vk-radar>"
          }
        ]
      },
      {
        "id": "sparkline",
        "tag": "vk-sparkline",
        "title": "Sparkline",
        "description": "Dual-series scrolling canvas sparkline for live metrics.",
        "attributes": [
          {
            "name": "primary-value",
            "type": "number",
            "description": "Current primary series sample (scaled)"
          },
          {
            "name": "secondary-value",
            "type": "number",
            "description": "Current secondary series sample (scaled)"
          },
          {
            "name": "scale",
            "type": "string",
            "values": [
              "megabits",
              "megabytes",
              "raw"
            ],
            "description": "Divisor applied by seed()"
          },
          {
            "name": "primary-variant",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger",
              "accent",
              "info"
            ]
          },
          {
            "name": "secondary-variant",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger",
              "accent",
              "info"
            ]
          },
          {
            "name": "running",
            "type": "boolean",
            "description": "Enable scroll animation"
          }
        ],
        "events": [],
        "slots": [],
        "example": "<vk-sparkline scale=\"megabits\" primary-variant=\"primary\" secondary-variant=\"success\" running></vk-sparkline>",
        "modulePath": "charts/vk-sparkline.js",
        "moduleDir": "charts"
      },
      {
        "id": "mermaid",
        "tag": "vk-mermaid",
        "title": "Mermaid",
        "description": "Mermaid diagrams rendered with Craft's beautiful-mermaid library.",
        "attributes": [
          {
            "name": "content",
            "type": "string",
            "description": "Mermaid diagram source"
          },
          {
            "name": "theme",
            "type": "string",
            "default": "auto",
            "values": [
              "auto",
              "zinc-light",
              "zinc-dark",
              "tokyo-night",
              "tokyo-night-storm",
              "tokyo-night-light",
              "catppuccin-mocha",
              "catppuccin-latte",
              "nord",
              "nord-light",
              "dracula",
              "github-light",
              "github-dark",
              "solarized-light",
              "solarized-dark",
              "one-dark"
            ],
            "description": "Built-in theme or auto (SlopKit UI tokens)"
          },
          {
            "name": "mode",
            "type": "string",
            "default": "svg",
            "values": [
              "svg",
              "ascii"
            ]
          },
          {
            "name": "plain",
            "type": "boolean",
            "description": "ASCII mode: use plain ASCII box drawing instead of Unicode"
          },
          {
            "name": "interactive",
            "type": "boolean",
            "description": "Enable hover tooltips on XY charts"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Mermaid source when content attribute is omitted"
          }
        ],
        "example": "<vk-mermaid content=\"graph TD&#10;  A[Start] --> B{Decision}&#10;  B -->|Yes| C[Done]&#10;  B -->|No| D[Retry]\"></vk-mermaid>",
        "modulePath": "charts/vk-mermaid.js",
        "moduleDir": "charts",
        "demo": "<vk-mermaid style=\"max-width:520px\" content=\"graph TD\\n  A[Request] --> B{Valid?}\\n  B -->|Yes| C[Process]\\n  B -->|No| D[Reject]\\n  C --> E[Response]\"></vk-mermaid>",
        "links": [
          {
            "label": "Mermaid syntax",
            "href": "https://mermaid.ai/open-source/intro/index.html"
          },
          {
            "label": "Beautiful Mermaid",
            "href": "https://agents.craft.do/mermaid"
          }
        ],
        "variantDemos": [
          {
            "label": "sequence",
            "html": "<vk-mermaid style=\"max-width:520px\" content=\"sequenceDiagram\\n  Alice->>Bob: Hello\\n  Bob-->>Alice: Hi there\"></vk-mermaid>"
          },
          {
            "label": "tokyo-night",
            "html": "<vk-mermaid theme=\"tokyo-night\" style=\"max-width:520px\" content=\"stateDiagram-v2\\n  [*] --> Idle\\n  Idle --> Processing: start\\n  Processing --> Complete\\n  Complete --> [*]\"></vk-mermaid>"
          },
          {
            "label": "ascii · unicode",
            "html": "<vk-mermaid mode=\"ascii\" style=\"max-width:520px\" content=\"graph LR\\n  A --> B --> C\"></vk-mermaid>"
          },
          {
            "label": "ascii · plain",
            "html": "<vk-mermaid mode=\"ascii\" plain style=\"max-width:520px\" content=\"graph LR\\n  A --> B --> C\"></vk-mermaid>"
          }
        ]
      },
      {
        "id": "flow",
        "tag": "vk-flow",
        "title": "Flow",
        "description": "The steps of a process as a graph with the state of each one, for pipelines and workflows. It lays the steps out itself, left to right or top to bottom, whichever keeps the text readable. Drag to move, ctrl or cmd with the wheel or a pinch to zoom. `nodes` and `edges` are also properties that take arrays.",
        "attributes": [
          {
            "name": "nodes",
            "type": "string",
            "description": "JSON [{ id, name, state: done|active|waiting|queued|todo|skipped, detail, short, who: { name, face, picture } }]. `detail` is the second line, by default the state in words; `short` replaces it where there is little room. `face` is a seed for a generated agent face. A node without a state is drawn plain"
          },
          {
            "name": "edges",
            "type": "string",
            "description": "JSON [{ from, to, label, short, back }]. `back` returns to an earlier step and is drawn dashed around the outside; `short` replaces the label where there is little room"
          },
          {
            "name": "controls",
            "type": "boolean",
            "description": "Buttons to zoom and to fit"
          },
          {
            "name": "selectable",
            "type": "boolean",
            "description": "Nodes are buttons"
          },
          {
            "name": "selected",
            "type": "string",
            "description": "Id of the selected node"
          },
          {
            "name": "grow",
            "type": "boolean",
            "description": "Take the height the steps need instead of filling a box"
          },
          {
            "name": "label",
            "type": "string",
            "default": "Steps",
            "description": "Accessible name"
          }
        ],
        "events": [
          {
            "name": "vk-select",
            "detail": "{ id: string }"
          }
        ],
        "slots": [],
        "example": "<vk-flow grow nodes='[{\"id\":\"build\",\"name\":\"Build\",\"state\":\"done\"},{\"id\":\"test\",\"name\":\"Test\",\"state\":\"active\"},{\"id\":\"land\",\"name\":\"Land\",\"state\":\"todo\"}]' edges='[{\"from\":\"build\",\"to\":\"test\"},{\"from\":\"test\",\"to\":\"build\",\"back\":true,\"label\":\"again\"},{\"from\":\"test\",\"to\":\"land\"}]'></vk-flow>",
        "modulePath": "charts/vk-flow.js",
        "moduleDir": "charts",
        "demo": "<vk-flow controls grow nodes='[{\"id\":\"plan\",\"name\":\"Plan\",\"state\":\"done\",\"detail\":\"Done in 2 rounds\",\"short\":\"2 rounds\"},{\"id\":\"build\",\"name\":\"Build\",\"state\":\"done\"},{\"id\":\"review\",\"name\":\"Review\",\"state\":\"active\",\"detail\":\"Reviewer works\",\"short\":\"Reviewer\",\"who\":{\"name\":\"Reviewer\",\"face\":\"reviewer\"}},{\"id\":\"test\",\"name\":\"Test\",\"state\":\"queued\"},{\"id\":\"land\",\"name\":\"Land\",\"state\":\"todo\"}]' edges='[{\"from\":\"plan\",\"to\":\"build\"},{\"from\":\"build\",\"to\":\"review\"},{\"from\":\"build\",\"to\":\"test\"},{\"from\":\"review\",\"to\":\"build\",\"back\":true,\"label\":\"Round 1 of 3\",\"short\":\"1 of 3\"},{\"from\":\"review\",\"to\":\"land\"},{\"from\":\"test\",\"to\":\"land\"}]'></vk-flow>",
        "variantDemos": [
          {
            "label": "states",
            "html": "<vk-flow controls grow nodes='[{\"id\":\"plan\",\"name\":\"Plan\",\"state\":\"done\",\"detail\":\"Done in 2 rounds\",\"short\":\"2 rounds\"},{\"id\":\"build\",\"name\":\"Build\",\"state\":\"done\"},{\"id\":\"review\",\"name\":\"Review\",\"state\":\"active\",\"detail\":\"Reviewer works\",\"short\":\"Reviewer\",\"who\":{\"name\":\"Reviewer\",\"face\":\"reviewer\"}},{\"id\":\"test\",\"name\":\"Test\",\"state\":\"queued\"},{\"id\":\"land\",\"name\":\"Land\",\"state\":\"todo\"}]' edges='[{\"from\":\"plan\",\"to\":\"build\"},{\"from\":\"build\",\"to\":\"review\"},{\"from\":\"build\",\"to\":\"test\"},{\"from\":\"review\",\"to\":\"build\",\"back\":true,\"label\":\"Round 1 of 3\",\"short\":\"1 of 3\"},{\"from\":\"review\",\"to\":\"land\"},{\"from\":\"test\",\"to\":\"land\"}]'></vk-flow>"
          },
          {
            "label": "narrow",
            "html": "<div style=\"max-width:320px\"><vk-flow controls style=\"height:26rem\" nodes='[{\"id\":\"plan\",\"name\":\"Plan\",\"state\":\"done\",\"detail\":\"Done in 2 rounds\",\"short\":\"2 rounds\"},{\"id\":\"build\",\"name\":\"Build\",\"state\":\"done\"},{\"id\":\"review\",\"name\":\"Review\",\"state\":\"active\",\"detail\":\"Reviewer works\",\"short\":\"Reviewer\",\"who\":{\"name\":\"Reviewer\",\"face\":\"reviewer\"}},{\"id\":\"test\",\"name\":\"Test\",\"state\":\"queued\"},{\"id\":\"land\",\"name\":\"Land\",\"state\":\"todo\"}]' edges='[{\"from\":\"plan\",\"to\":\"build\"},{\"from\":\"build\",\"to\":\"review\"},{\"from\":\"build\",\"to\":\"test\"},{\"from\":\"review\",\"to\":\"build\",\"back\":true,\"label\":\"Round 1 of 3\",\"short\":\"1 of 3\"},{\"from\":\"review\",\"to\":\"land\"},{\"from\":\"test\",\"to\":\"land\"}]'></vk-flow></div>"
          },
          {
            "label": "selectable",
            "html": "<vk-flow grow selectable selected=\"build\" nodes='[{\"id\":\"plan\",\"name\":\"Plan\",\"detail\":\"Planner\",\"who\":{\"name\":\"Planner\",\"face\":\"plan\"}},{\"id\":\"build\",\"name\":\"Build\",\"detail\":\"Builder\",\"who\":{\"name\":\"Builder\",\"face\":\"build\"}},{\"id\":\"review\",\"name\":\"Review\",\"detail\":\"Reviewer\",\"who\":{\"name\":\"Reviewer\",\"face\":\"review\"}},{\"id\":\"test\",\"name\":\"Test\",\"detail\":\"Tester\",\"who\":{\"name\":\"Tester\",\"face\":\"test\"}},{\"id\":\"land\",\"name\":\"Land\",\"detail\":\"Lander\",\"who\":{\"name\":\"Lander\",\"face\":\"land\"}}]' edges='[{\"from\":\"plan\",\"to\":\"build\"},{\"from\":\"build\",\"to\":\"review\"},{\"from\":\"build\",\"to\":\"test\"},{\"from\":\"review\",\"to\":\"build\",\"back\":true,\"label\":\"Round 1 of 3\",\"short\":\"1 of 3\"},{\"from\":\"review\",\"to\":\"land\"},{\"from\":\"test\",\"to\":\"land\"}]'></vk-flow>"
          }
        ]
      },
      {
        "id": "gauge",
        "tag": "vk-gauge",
        "title": "Gauge",
        "description": "Circular radial gauge for percentages and quotas.",
        "attributes": [
          {
            "name": "value",
            "type": "number"
          },
          {
            "name": "min",
            "type": "number"
          },
          {
            "name": "max",
            "type": "number"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "primary",
              "accent",
              "success",
              "warning",
              "danger"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "values": [
              "sm",
              "md",
              "lg"
            ]
          },
          {
            "name": "fluid",
            "type": "boolean",
            "description": "Fill the parent box and scale with available space"
          },
          {
            "name": "duration",
            "type": "number",
            "description": "CSS transition duration in milliseconds (0 = instant)"
          }
        ],
        "events": [],
        "slots": [],
        "example": "<vk-gauge value=\"68\" min=\"0\" max=\"100\" duration=\"1000\" variant=\"primary\"></vk-gauge>",
        "modulePath": "charts/vk-gauge.js",
        "moduleDir": "charts"
      }
    ]
  },
  {
    "id": "dashboards",
    "label": "Dashboards",
    "description": "Grid layouts and tiles for dashboard pages.",
    "components": [
      {
        "id": "dashboard",
        "tag": "vk-dashboard",
        "title": "Dashboard",
        "description": "CSS grid container for dashboard layouts.",
        "attributes": [
          {
            "name": "columns",
            "type": "number",
            "description": "Grid column count (default 12)"
          },
          {
            "name": "gap",
            "type": "string",
            "values": [
              "none",
              "xs",
              "sm",
              "md",
              "lg"
            ]
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Dashboard tiles"
          }
        ],
        "example": "<vk-dashboard columns=\"12\" gap=\"sm\"><vk-dashboard-tile span=\"4\">...</vk-dashboard-tile></vk-dashboard>",
        "modulePath": "dashboards/vk-dashboard.js",
        "moduleDir": "dashboards"
      },
      {
        "id": "dashboard-tile",
        "tag": "vk-dashboard-tile",
        "title": "Dashboard Tile",
        "description": "Grid tile for vk-dashboard with column span control.",
        "attributes": [
          {
            "name": "span",
            "type": "number",
            "description": "Columns to span (default 1)"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Tile content (typically vk-card)"
          }
        ],
        "example": "<vk-dashboard-tile span=\"4\"><vk-card>...</vk-card></vk-dashboard-tile>",
        "modulePath": "dashboards/vk-dashboard-tile.js",
        "moduleDir": "dashboards"
      }
    ]
  },
  {
    "id": "communication",
    "label": "Communication",
    "description": "Chat and messaging UI.",
    "components": [
      {
        "id": "chat-bubble",
        "tag": "vk-chat-bubble",
        "title": "Chat Bubble",
        "description": "Individual chat message bubble.",
        "attributes": [
          {
            "name": "side",
            "type": "string",
            "default": "left",
            "values": [
              "left",
              "right"
            ]
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "time",
            "type": "string"
          },
          {
            "name": "status",
            "type": "string",
            "values": [
              "sent",
              "delivered",
              "read"
            ]
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "filled",
              "outlined"
            ]
          },
          {
            "name": "size",
            "type": "string",
            "default": "md",
            "values": [
              "sm",
              "md"
            ],
            "description": "Avatar size"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Message text"
          },
          {
            "name": "avatar",
            "description": "Custom avatar"
          }
        ],
        "example": "<vk-chat-bubble name=\"Ada\" time=\"9:02 AM\">Hello!</vk-chat-bubble> <vk-chat-bubble side=\"right\" status=\"read\">Hi there</vk-chat-bubble>",
        "modulePath": "communication/vk-chat-bubble.js",
        "moduleDir": "communication",
        "demo": "<vk-chat-bubble name=\"Ada\" time=\"9:00\">Hey, docs look great!</vk-chat-bubble><vk-chat-bubble side=\"right\" time=\"9:01\" status=\"read\">Thanks!</vk-chat-bubble>",
        "variantDemos": [
          {
            "label": "filled · left",
            "html": "<vk-chat-bubble name=\"Ada\" time=\"9:00 AM\">Message from the left.</vk-chat-bubble>"
          },
          {
            "label": "filled · right",
            "html": "<vk-chat-bubble side=\"right\" time=\"9:01 AM\" status=\"read\">Reply on the right.</vk-chat-bubble>"
          },
          {
            "label": "outlined · right",
            "html": "<vk-chat-bubble side=\"right\" variant=\"outlined\" time=\"9:02 AM\" status=\"delivered\">Outlined variant.</vk-chat-bubble>"
          },
          {
            "label": "status indicators",
            "html": "<div style=\"display:flex;flex-direction:column;gap:0.25rem\"><vk-chat-bubble side=\"right\" status=\"sent\" time=\"9:00\">Sent</vk-chat-bubble><vk-chat-bubble side=\"right\" status=\"delivered\" time=\"9:01\">Delivered</vk-chat-bubble><vk-chat-bubble side=\"right\" status=\"read\" time=\"9:02\">Read</vk-chat-bubble></div>"
          }
        ]
      },
      {
        "id": "chat-history",
        "tag": "vk-chat-history",
        "title": "Chat History",
        "description": "Full chat thread with header and input.",
        "attributes": [
          {
            "name": "name",
            "type": "string",
            "default": "Chat"
          },
          {
            "name": "presence",
            "type": "string"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "outlined",
              "elevated"
            ]
          },
          {
            "name": "no-input",
            "type": "boolean"
          },
          {
            "name": "no-header",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-send",
            "detail": "{ text: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "vk-chat-bubble children"
          }
        ],
        "example": "<vk-chat-history name=\"Team\"> <vk-chat-bubble name=\"Ada\">Hello</vk-chat-bubble> </vk-chat-history>",
        "modulePath": "communication/vk-chat-history.js",
        "moduleDir": "communication",
        "init": "chat",
        "variantDemos": [
          {
            "label": "outlined",
            "html": "<vk-chat-history id=\"docsChatOutlined\" name=\"Support\" presence=\"Online\" style=\"height:240px;max-width:360px\"><vk-chat-bubble name=\"Bot\">Hello!</vk-chat-bubble></vk-chat-history>"
          },
          {
            "label": "elevated",
            "html": "<vk-chat-history id=\"docsChatElevated\" name=\"Team\" variant=\"elevated\" presence=\"3 online\" style=\"height:240px;max-width:360px\"><vk-chat-bubble name=\"Ada\">Standup at 10?</vk-chat-bubble></vk-chat-history>"
          }
        ]
      },
      {
        "id": "agent-chat",
        "tag": "vk-agent-chat",
        "title": "Agent Chat",
        "description": "Streaming agent chat that wraps the @slopkit/chat element.",
        "attributes": [
          {
            "name": "disabled",
            "type": "boolean",
            "description": "Disable the composer (no token / read-only view)."
          },
          {
            "name": "readonly",
            "type": "boolean",
            "description": "Alias for disabled."
          },
          {
            "name": "density",
            "type": "string",
            "values": [
              "compact",
              "comfortable"
            ],
            "description": "Composer spacing."
          }
        ],
        "events": [
          {
            "name": "prompt",
            "detail": "{ text: string }"
          },
          {
            "name": "stop",
            "detail": "{}"
          },
          {
            "name": "status",
            "detail": "{ status: string }"
          }
        ],
        "slots": [],
        "example": "<vk-agent-chat style=\"height:360px;max-width:420px\"></vk-agent-chat>",
        "modulePath": "communication/vk-agent-chat.js",
        "moduleDir": "communication",
        "demo": "<vk-agent-chat style=\"height:360px;max-width:420px\"></vk-agent-chat>",
        "variantDemos": [
          {
            "label": "compact",
            "html": "<vk-agent-chat density=\"compact\" style=\"height:320px;max-width:420px\"></vk-agent-chat>"
          },
          {
            "label": "composer disabled",
            "html": "<vk-agent-chat disabled style=\"height:240px;max-width:420px\"></vk-agent-chat>"
          }
        ]
      },
      {
        "id": "room-message",
        "tag": "vk-room-message",
        "title": "Room Message",
        "description": "Flat, read-only Matrix room message (avatar, name, time, formatted body, reply quote, thread link, reactions, edited, day separator); the body is the server's ALREADY-SANITISED formatted_body HTML in light DOM and is never sanitised again.",
        "attributes": [
          {
            "name": "author",
            "type": "string",
            "description": "Sender display name (or use the author slot)"
          },
          {
            "name": "avatar",
            "type": "string",
            "description": "Avatar image URL; falls back to initials from author"
          },
          {
            "name": "time",
            "type": "string",
            "description": "Display time, e.g. 16:20"
          },
          {
            "name": "datetime",
            "type": "string",
            "description": "Machine-readable timestamp for the time element (ISO 8601)"
          },
          {
            "name": "href",
            "type": "string",
            "description": "Permalink to the event; wraps the time"
          },
          {
            "name": "day",
            "type": "string",
            "description": "Day separator label rendered above this message, e.g. Today"
          },
          {
            "name": "edited",
            "type": "boolean",
            "default": "false",
            "description": "Shows \"(edited)\" after the body"
          },
          {
            "name": "continuation",
            "type": "boolean",
            "default": "false",
            "description": "Same sender as the previous message: hides avatar and name (still announced to screen readers); time shows in the gutter on hover"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Message body: pre-sanitised Matrix formatted_body HTML (p, a, code, pre, blockquote, ul/ol, img, del, strong/em, h1-h6); mx-reply is hidden"
          },
          {
            "name": "avatar",
            "description": "Custom avatar element"
          },
          {
            "name": "author",
            "description": "Custom author markup, e.g. a profile link"
          },
          {
            "name": "reply",
            "description": "Reply quote, e.g. `<span slot=\"reply\">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span>`"
          },
          {
            "name": "thread",
            "description": "Thread link, e.g. `<a slot=\"thread\" href=\"…\">3 replies in thread</a>`"
          },
          {
            "name": "reactions",
            "description": "A vk-reactions element"
          }
        ],
        "example": "<vk-room-message author=\"kuba\" time=\"14:52\" datetime=\"2026-12-05T14:52:00Z\" day=\"Today\"><span slot=\"reply\">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span><p>Does <code>pot clean</code> still need <code>--force</code>?</p><vk-reactions slot=\"reactions\"><span data-count=\"2\">👀</span></vk-reactions></vk-room-message>",
        "modulePath": "communication/vk-room-message.js",
        "moduleDir": "communication",
        "demo": "<div style=\"max-width:640px\"><vk-room-message author=\"devlin\" time=\"16:20\" datetime=\"2026-12-04T16:20:00Z\" day=\"Thursday 4 December\"><p>Upgraded to 0.5.0. <code>pot doctor</code> warned about a leftover <code>.pot/worktrunk.toml</code>, deleted it and it is clean now.</p></vk-room-message><vk-room-message author=\"tamsin\" time=\"16:34\" datetime=\"2026-12-04T16:34:00Z\"><p>Is <code>copy_exclude</code> per profile only, or can it go in <code>[stack]</code> too?</p><a slot=\"thread\" href=\"#/communication/room-message\">3 replies in thread</a></vk-room-message><vk-room-message author=\"kuba\" time=\"14:52\" datetime=\"2026-12-05T14:52:00Z\" day=\"Today\"><span slot=\"reply\">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span><p>Does <code>pot clean</code> still need <code>--force</code> for a squash-merged thread branch on 0.5.0?</p><vk-reactions slot=\"reactions\"><span data-count=\"2\" title=\"devlin, tamsin\">👀</span></vk-reactions></vk-room-message><vk-room-message author=\"devlin\" time=\"15:03\" datetime=\"2026-12-05T15:03:00Z\" edited><p>Not for me: the release notes say a branch whose work is already on the ref counts as merged, squash included.</p></vk-room-message></div>",
        "variantDemos": [
          {
            "label": "basic",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"devlin\" time=\"16:20\" datetime=\"2026-12-04T16:20:00Z\" href=\"#ev-1\"><p>Upgraded to 0.5.0. <code>pot doctor</code> is clean now.</p></vk-room-message></div>"
          },
          {
            "label": "continuation",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"devlin\" time=\"16:20\" datetime=\"2026-12-04T16:20:00Z\"><p>First message.</p></vk-room-message><vk-room-message author=\"devlin\" time=\"16:21\" datetime=\"2026-12-04T16:21:00Z\" continuation><p>Same sender a minute later: no avatar or name, hover shows the time.</p></vk-room-message></div>"
          },
          {
            "label": "day separator",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"kuba\" time=\"09:02\" datetime=\"2026-12-05T09:02:00Z\" day=\"Today\"><p>Morning.</p></vk-room-message></div>"
          },
          {
            "label": "reply quote + reactions",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"kuba\" time=\"14:52\" datetime=\"2026-12-05T14:52:00Z\" day=\"Today\"><span slot=\"reply\">Reply to <b>devlin</b>: Upgraded to 0.5.0…</span><p>Does <code>pot clean</code> still need <code>--force</code> for a squash-merged thread branch on 0.5.0?</p><vk-reactions slot=\"reactions\"><span data-count=\"2\" title=\"devlin, tamsin\">👀</span></vk-reactions></vk-room-message></div>"
          },
          {
            "label": "thread link",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"tamsin\" time=\"16:34\" datetime=\"2026-12-04T16:34:00Z\"><p>Is <code>copy_exclude</code> per profile only, or can it go in <code>[stack]</code> too?</p><a slot=\"thread\" href=\"#/communication/room-message\">3 replies in thread</a></vk-room-message></div>"
          },
          {
            "label": "edited",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"devlin\" time=\"15:03\" datetime=\"2026-12-05T15:03:00Z\" edited><p>Not for me: the release notes say a branch whose work is already on the ref counts as merged, squash included.</p></vk-room-message></div>"
          },
          {
            "label": "formatted body",
            "html": "<div style=\"max-width:640px\"><vk-room-message author=\"tamsin\" time=\"17:10\" datetime=\"2026-12-05T17:10:00Z\"><h3>Release notes</h3><p><strong>New:</strong> <em>squash</em> detection, <del>manual cleanup</del>. See <a href=\"#/communication/room-message\">the docs</a>.</p><ul><li><code>pot clean</code> handles squash merges</li><li><code>pot doctor</code> flags leftovers</li></ul><blockquote>Quoted from the changelog.</blockquote><pre><code>pot clean\npot doctor</code></pre></vk-room-message></div>"
          }
        ]
      },
      {
        "id": "reactions",
        "tag": "vk-reactions",
        "title": "Reactions",
        "description": "Read-only reaction chips (emoji + count) under a chat message or post; each child element is one reaction: its text (or a custom-emoji img alt) is the key, data-count the count, data-mine marks that the viewer reacted, title lists who.",
        "attributes": [
          {
            "name": "label",
            "type": "string",
            "default": "Reactions",
            "description": "Accessible name of the reaction list"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "One element per reaction, e.g. `<span data-count=\"3\" data-mine title=\"kuba, devlin and you\">👍</span>`; custom emoji as `<span data-count=\"1\"><img src=\"…\" alt=\":blobcat:\"></span>`"
          }
        ],
        "example": "<vk-reactions><span data-count=\"3\" data-mine>👍</span><span data-count=\"2\">👀</span><span data-count=\"1\">🎉</span></vk-reactions>",
        "modulePath": "communication/vk-reactions.js",
        "moduleDir": "communication",
        "demo": "<vk-reactions><span data-count=\"3\" data-mine title=\"kuba, devlin and you\">👍</span><span data-count=\"2\" title=\"devlin, tamsin\">👀</span><span data-count=\"1\" title=\"ostap\">🎉</span></vk-reactions>",
        "variantDemos": [
          {
            "label": "counts",
            "html": "<vk-reactions><span data-count=\"2\">👀</span><span data-count=\"1\">🎉</span></vk-reactions>"
          },
          {
            "label": "you reacted",
            "html": "<vk-reactions><span data-count=\"3\" data-mine title=\"kuba, devlin and you\">👍</span><span data-count=\"1\">🚀</span></vk-reactions>"
          }
        ]
      },
      {
        "id": "comment-thread",
        "tag": "vk-comment-thread",
        "title": "Comment Thread",
        "description": "Nested comment thread: a list of vk-comment elements whose replies nest as child vk-comment elements, with guide lines, capped indent depth and optional collapsible reply subtrees.",
        "attributes": [
          {
            "name": "max-indent",
            "type": "number",
            "default": "3",
            "description": "Deepest level that still indents; deeper replies stay at that level and show which comment they answer"
          },
          {
            "name": "collapsible",
            "type": "boolean",
            "default": "false",
            "description": "Comments with replies get a Hide/Show replies toggle"
          },
          {
            "name": "label",
            "type": "string",
            "default": "Comments",
            "description": "Accessible name of the list"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "vk-comment elements (top-level comments)"
          }
        ],
        "example": "<vk-comment-thread collapsible><vk-comment author=\"jules_r\" time=\"2 weeks ago\"><p>Top-level comment.</p><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" edited><p>A reply.</p></vk-comment></vk-comment></vk-comment-thread>",
        "modulePath": "communication/vk-comment-thread.js",
        "moduleDir": "communication",
        "demo": "<vk-comment-thread collapsible style=\"max-width:640px\"><vk-comment author=\"jules_r\" time=\"2 weeks ago\" datetime=\"2026-11-21\"><p>Most of my Roast comments are about code, not pixels. Today I copy the file path and line into the comment by hand.</p><div slot=\"actions\"><vk-score score=\"14\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-1\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" edited><p>Planned. The pin would carry the file, the line and the commit it was made on.</p><div slot=\"actions\"><vk-score score=\"9\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-2\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"devlin\" time=\"11 days ago\"><p>What happens when the line is not in the merge request’s diff?</p><div slot=\"actions\"><vk-score score=\"3\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-3\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"11 days ago\"><p>Then it posts as a normal comment with a link to the file at that commit.</p><div slot=\"actions\"><vk-score score=\"5\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-4\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"devlin\" time=\"10 days ago\"><p>Past max-indent: no further indent, shows who it answers.</p></vk-comment></vk-comment></vk-comment></vk-comment></vk-comment><vk-comment author=\"ostap\" time=\"9 days ago\"><p>Could it work the other way too?</p><div slot=\"actions\"><vk-score score=\"6\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-5\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div></vk-comment></vk-comment-thread>",
        "variantDemos": [
          {
            "label": "nested, collapsible",
            "html": "<vk-comment-thread collapsible style=\"max-width:640px\"><vk-comment author=\"jules_r\" time=\"2 weeks ago\" datetime=\"2026-11-21\"><p>Most of my Roast comments are about code, not pixels. Today I copy the file path and line into the comment by hand.</p><div slot=\"actions\"><vk-score score=\"14\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-1\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" edited><p>Planned. The pin would carry the file, the line and the commit it was made on.</p><div slot=\"actions\"><vk-score score=\"9\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-2\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"devlin\" time=\"11 days ago\"><p>What happens when the line is not in the merge request’s diff?</p><div slot=\"actions\"><vk-score score=\"3\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-3\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"11 days ago\"><p>Then it posts as a normal comment with a link to the file at that commit.</p><div slot=\"actions\"><vk-score score=\"5\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-4\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div><vk-comment author=\"devlin\" time=\"10 days ago\"><p>Past max-indent: no further indent, shows who it answers.</p></vk-comment></vk-comment></vk-comment></vk-comment></vk-comment><vk-comment author=\"ostap\" time=\"9 days ago\"><p>Could it work the other way too?</p><div slot=\"actions\"><vk-score score=\"6\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-5\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div></vk-comment></vk-comment-thread>"
          },
          {
            "label": "max-indent=1",
            "html": "<vk-comment-thread max-indent=\"1\" style=\"max-width:640px\"><vk-comment author=\"jules_r\" time=\"2 weeks ago\"><p>Top level.</p><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\"><p>Indented once.</p><vk-comment author=\"devlin\" time=\"11 days ago\"><p>Stays at the same level and names the comment it answers.</p></vk-comment></vk-comment></vk-comment></vk-comment-thread>"
          }
        ]
      },
      {
        "id": "comment",
        "tag": "vk-comment",
        "title": "Comment",
        "description": "One comment in a vk-comment-thread: avatar, author, role tag, time, edited, deleted-member and removed states, an actions row (score, Reply link) and nested replies as child vk-comment elements.",
        "attributes": [
          {
            "name": "author",
            "type": "string",
            "description": "Author display name (or use the author slot)"
          },
          {
            "name": "avatar",
            "type": "string",
            "description": "Avatar image URL; falls back to initials from author"
          },
          {
            "name": "role-tag",
            "type": "string",
            "description": "Role label next to the name, e.g. Admin (not `role`, which is ARIA)"
          },
          {
            "name": "time",
            "type": "string",
            "description": "Display time, e.g. 2 weeks ago"
          },
          {
            "name": "datetime",
            "type": "string",
            "description": "Machine-readable timestamp for the time element (ISO 8601)"
          },
          {
            "name": "href",
            "type": "string",
            "description": "Permalink to the comment; wraps the time"
          },
          {
            "name": "edited",
            "type": "boolean",
            "default": "false",
            "description": "Shows \"edited\" after the time"
          },
          {
            "name": "deleted",
            "type": "boolean",
            "default": "false",
            "description": "The author's account was deleted: shows a muted \"Deleted member\" (deleted-label) and a placeholder avatar; the body stays"
          },
          {
            "name": "deleted-label",
            "type": "string",
            "default": "Deleted",
            "description": "member - Author text for deleted members"
          },
          {
            "name": "removed",
            "type": "boolean",
            "default": "false",
            "description": "The comment itself was removed: replaces the body with removed-label"
          },
          {
            "name": "removed-label",
            "type": "string",
            "default": "This",
            "description": "comment was removed - Text shown instead of a removed body"
          },
          {
            "name": "collapsed",
            "type": "boolean",
            "default": "false",
            "description": "Hides the replies (when the thread is collapsible)"
          }
        ],
        "events": [
          {
            "name": "vk-toggle",
            "detail": "{ collapsed: boolean } when the replies toggle is used"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Comment body: pre-sanitised HTML (p, a, code, pre, blockquote, lists, img)"
          },
          {
            "name": "avatar",
            "description": "Custom avatar element"
          },
          {
            "name": "author",
            "description": "Custom author markup, e.g. a profile link"
          },
          {
            "name": "actions",
            "description": "Actions row, e.g. `<div slot=\"actions\"><vk-score …></vk-score><a href=\"?reply=12\">Reply</a></div>`"
          },
          {
            "name": "replies",
            "description": "Nested vk-comment elements (assigned automatically to child vk-comment elements)"
          }
        ],
        "example": "<vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" datetime=\"2026-11-23\" edited><p>Planned.</p><div slot=\"actions\"><vk-button variant=\"ghost\" size=\"sm\" href=\"?reply=2\">Reply</vk-button></div></vk-comment>",
        "modulePath": "communication/vk-comment.js",
        "moduleDir": "communication",
        "demo": "<vk-comment-thread style=\"max-width:640px\"><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" datetime=\"2026-11-23\" edited><p>Planned. Moved to On roadmap.</p><div slot=\"actions\"><vk-score score=\"9\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-2\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div></vk-comment></vk-comment-thread>",
        "variantDemos": [
          {
            "label": "role tag + edited",
            "html": "<vk-comment-thread style=\"max-width:640px\"><vk-comment author=\"slopkit\" role-tag=\"Admin\" time=\"12 days ago\" edited><p>Planned.</p><div slot=\"actions\"><a href=\"#reply-2\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div></vk-comment></vk-comment-thread>"
          },
          {
            "label": "deleted member",
            "html": "<vk-comment-thread style=\"max-width:640px\"><vk-comment deleted time=\"10 days ago\"><p>+1</p><div slot=\"actions\"><vk-score score=\"-2\"><button slot=\"up\" name=\"score\" value=\"up\" aria-pressed=\"false\">Vote up</button><button slot=\"down\" name=\"score\" value=\"down\" aria-pressed=\"false\">Vote down</button></vk-score><a href=\"#reply-6\"><vk-icon name=\"reply\" aria-hidden=\"true\"></vk-icon>Reply</a></div></vk-comment></vk-comment-thread>"
          },
          {
            "label": "removed",
            "html": "<vk-comment-thread style=\"max-width:640px\"><vk-comment author=\"spammer\" removed time=\"8 days ago\"></vk-comment></vk-comment-thread>"
          },
          {
            "label": "permalink time",
            "html": "<vk-comment-thread style=\"max-width:640px\"><vk-comment author=\"ostap\" time=\"9 days ago\" datetime=\"2026-11-26\" href=\"#comment-5\"><p>The time links to this comment.</p></vk-comment></vk-comment-thread>"
          }
        ]
      },
      {
        "id": "comment-form",
        "tag": "vk-comment-form",
        "title": "Comment Form",
        "description": "Comment composer for vk-comment-thread. Starts as one text field, shows name, email and the buttons once it has focus or text, then a step for the one-time code from the email. It checks the fields and emits events; you send the request and set `pending`, `step` and `errors`. The text is kept through errors, steps and attribute changes until `reset()`.",
        "attributes": [
          {
            "name": "mode",
            "type": "string",
            "default": "new",
            "values": [
              "new",
              "reply",
              "edit"
            ],
            "description": "`reply` and `edit` open with the buttons and Cancel; `edit` asks for no name or email"
          },
          {
            "name": "step",
            "type": "string",
            "default": "write",
            "values": [
              "write",
              "code"
            ],
            "description": "Set `code` once the email with the one-time code is on its way"
          },
          {
            "name": "pending",
            "type": "boolean",
            "description": "Your request is running: shows progress and ignores another submit"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Label of the text field; defaults to \"Add a comment\", \"Write a reply\" or \"Edit your comment\""
          },
          {
            "name": "submit-label",
            "type": "string",
            "description": "Defaults to \"Post comment\", \"Post reply\" or \"Save changes\""
          },
          {
            "name": "author",
            "type": "string",
            "description": "Name of a known author; replaces the name and email fields and the GitHub button"
          },
          {
            "name": "github",
            "type": "boolean",
            "description": "Shows \"Post with GitHub\""
          },
          {
            "name": "maxlength",
            "type": "number",
            "default": "10000",
            "description": "Longer text is kept and reported as an error, never cut off"
          },
          {
            "name": "sent-to",
            "type": "string",
            "description": "Address named in the code step; defaults to the typed one"
          }
        ],
        "events": [
          {
            "name": "vk-submit",
            "detail": "{ body: string, name: string, email: string, website: string }: the fields are valid; `name` and `email` are empty for a known author and in `edit`. A filled `website` is a bot: drop it, but answer as usual"
          },
          {
            "name": "vk-code",
            "detail": "{ code: string }: all six digits are in, or a full code is sent again"
          },
          {
            "name": "vk-provider",
            "detail": "{ provider: \"github\", body: string }: the text is valid"
          },
          {
            "name": "vk-back",
            "detail": "{}: \"Go back and edit\" was used; the form is already back on `write`"
          },
          {
            "name": "vk-cancel",
            "detail": "{}: Cancel was used in `reply` or `edit`; the text stays until you remove the form or call `reset()`"
          }
        ],
        "slots": [],
        "example": "<vk-comment-form github></vk-comment-form> <vk-comment-form mode=\"reply\" author=\"Marta\"></vk-comment-form>",
        "modulePath": "communication/vk-comment-form.js",
        "moduleDir": "communication",
        "init": "commentForm",
        "demo": "<vk-comment-form github style=\"max-width:704px\"></vk-comment-form>",
        "variantDemos": [
          {
            "label": "new",
            "html": "<vk-comment-form github style=\"max-width:704px\"></vk-comment-form>"
          },
          {
            "label": "reply, known author",
            "html": "<vk-comment-form mode=\"reply\" author=\"Marta\" style=\"max-width:704px\"></vk-comment-form>"
          },
          {
            "label": "edit",
            "html": "<vk-comment-form mode=\"edit\" style=\"max-width:704px\"></vk-comment-form>"
          },
          {
            "label": "code step",
            "html": "<vk-comment-form step=\"code\" sent-to=\"marta@example.com\" style=\"max-width:704px\"></vk-comment-form>"
          }
        ]
      },
      {
        "id": "question",
        "tag": "vk-question",
        "title": "Question",
        "description": "One question that waits for a person: what an agent or a process wants to know, the answers to choose from, and room for a note. The arrow keys move through the answers and Enter in the note sends. It only emits events; set `pending` while the answer is on its way. `options` is also a property that takes an array, and `reset()` forgets the choice and the note.",
        "attributes": [
          {
            "name": "heading",
            "type": "string",
            "description": "The question"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON [{ value, label, detail, hint }]. `hint` follows the label in brackets, such as \"recommended\""
          },
          {
            "name": "value",
            "type": "string",
            "description": "The chosen option. Set it to propose one"
          },
          {
            "name": "free",
            "type": "boolean",
            "description": "A note alone is an answer too, and a choice can be taken back. Without options it always is"
          },
          {
            "name": "note-label",
            "type": "string",
            "description": "Name of the text field, by default \"Add a note (optional)\", or \"Your answer\" without options"
          },
          {
            "name": "submit-label",
            "type": "string",
            "default": "Answer"
          },
          {
            "name": "pending",
            "type": "boolean",
            "description": "The answer is on its way"
          },
          {
            "name": "readonly",
            "type": "boolean",
            "description": "The reader may see the question, but not answer it"
          },
          {
            "name": "quiet",
            "type": "boolean",
            "description": "Waits for somebody else, so it does not stand out"
          },
          {
            "name": "label",
            "type": "string",
            "description": "Accessible name, by default the heading"
          }
        ],
        "events": [
          {
            "name": "vk-answer",
            "detail": "{ value: string, note: string } value is empty when the note is the answer"
          },
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "lead",
            "description": "The coloured line at the top: who asks whom"
          },
          {
            "name": "(default)",
            "description": "What one has to know to answer"
          },
          {
            "name": "foot",
            "description": "Replaces the text field and the button when `readonly`"
          }
        ],
        "example": "<vk-question heading=\"Which database?\" value=\"postgres\" options='[{\"value\":\"postgres\",\"label\":\"PostgreSQL\",\"detail\":\"Runs here already.\",\"hint\":\"recommended\"},{\"value\":\"sqlite\",\"label\":\"SQLite\"}]'><span slot=\"lead\">The planner asks you</span></vk-question>",
        "modulePath": "communication/vk-question.js",
        "moduleDir": "communication",
        "demo": "<vk-question heading=\"Which price counts for free delivery?\" value=\"after\" submit-label=\"Decide\" options='[{\"value\":\"after\",\"label\":\"After the discount\",\"detail\":\"What the old shop did.\",\"hint\":\"the planner would do this\"},{\"value\":\"before\",\"label\":\"Before the discount\"}]' style=\"max-width:560px\"><span slot=\"lead\">The planner asks you</span><vk-text size=\"sm\">Baskets between 45 and 50 euros change with this.</vk-text></vk-question>",
        "variantDemos": [
          {
            "label": "choice",
            "html": "<vk-question heading=\"Which price counts for free delivery?\" value=\"after\" options='[{\"value\":\"after\",\"label\":\"After the discount\",\"detail\":\"What the old shop did.\",\"hint\":\"the planner would do this\"},{\"value\":\"before\",\"label\":\"Before the discount\"}]' style=\"max-width:560px\"><span slot=\"lead\">The planner asks you</span></vk-question>"
          },
          {
            "label": "in your own words",
            "html": "<vk-question heading=\"What should the page be called?\" style=\"max-width:560px\"><span slot=\"lead\">The writer asks you</span></vk-question>"
          },
          {
            "label": "waits for somebody else",
            "html": "<vk-question quiet readonly heading=\"Which price counts for free delivery?\" options='[{\"value\":\"after\",\"label\":\"After the discount\",\"detail\":\"What the old shop did.\",\"hint\":\"the planner would do this\"},{\"value\":\"before\",\"label\":\"Before the discount\"}]' style=\"max-width:560px\"><span slot=\"lead\">The planner asks Marta</span><span slot=\"foot\">Only Marta can answer.</span></vk-question>"
          }
        ]
      }
    ]
  },
  {
    "id": "date",
    "label": "Date",
    "description": "Date picking and calendars.",
    "components": [
      {
        "id": "calendar",
        "tag": "vk-calendar",
        "title": "Calendar",
        "description": "Date picker calendar with keyboard navigation.",
        "attributes": [
          {
            "name": "value",
            "type": "string",
            "description": "ISO date YYYY-MM-DD"
          },
          {
            "name": "min",
            "type": "string"
          },
          {
            "name": "max",
            "type": "string"
          },
          {
            "name": "range",
            "type": "boolean",
            "description": "Range selection mode"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-calendar value=\"2026-06-20\"></vk-calendar>",
        "modulePath": "date/vk-calendar.js",
        "moduleDir": "date",
        "demo": "<vk-calendar style=\"max-width:320px\"></vk-calendar>"
      },
      {
        "id": "date-range",
        "tag": "vk-date-range",
        "title": "Date Range",
        "description": "Range picker built on vk-calendar — click start, then end.",
        "attributes": [
          {
            "name": "start",
            "type": "string",
            "description": "ISO start date (YYYY-MM-DD)"
          },
          {
            "name": "end",
            "type": "string",
            "description": "ISO end date (YYYY-MM-DD)"
          },
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "min",
            "type": "string",
            "description": "Earliest selectable date"
          },
          {
            "name": "max",
            "type": "string",
            "description": "Latest selectable date"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ start: string, end: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-date-range label=\"Period\" start=\"2026-01-01\" end=\"2026-06-30\"></vk-date-range>",
        "modulePath": "date/vk-date-range.js",
        "moduleDir": "date",
        "demo": "<vk-date-range label=\"Filter range\" start=\"2026-06-01\" end=\"2026-06-20\" style=\"max-width:320px\"></vk-date-range>"
      },
      {
        "id": "heatmap",
        "tag": "vk-heatmap",
        "title": "Heatmap",
        "description": "GitHub-style yearly activity heatmap with selectable days and months.",
        "attributes": [
          {
            "name": "year",
            "type": "number",
            "default": "current",
            "description": "year"
          },
          {
            "name": "data",
            "type": "string",
            "description": "JSON array of { month: 1-12, day: 1-31, count }"
          },
          {
            "name": "selected-month",
            "type": "number",
            "description": "Highlighted month (1-12)"
          },
          {
            "name": "selected-day",
            "type": "number",
            "description": "Highlighted day (1-31)"
          }
        ],
        "events": [
          {
            "name": "vk-select",
            "detail": "{ year, month, day?, count? }"
          },
          {
            "name": "vk-year-change",
            "detail": "{ year }"
          }
        ],
        "slots": [],
        "example": "<vk-heatmap year=\"2026\" data='[{\"month\":6,\"day\":20,\"count\":12}]'></vk-heatmap>",
        "modulePath": "date/vk-heatmap.js",
        "moduleDir": "date",
        "demo": "<vk-heatmap year=\"2026\" selected-month=\"6\" selected-day=\"20\" data='[{\"month\":1,\"day\":3,\"count\":2},{\"month\":1,\"day\":15,\"count\":8},{\"month\":2,\"day\":7,\"count\":22},{\"month\":3,\"day\":12,\"count\":55},{\"month\":4,\"day\":1,\"count\":1},{\"month\":5,\"day\":18,\"count\":14},{\"month\":6,\"day\":5,\"count\":31},{\"month\":6,\"day\":20,\"count\":47},{\"month\":7,\"day\":9,\"count\":6},{\"month\":8,\"day\":22,\"count\":19},{\"month\":9,\"day\":30,\"count\":3},{\"month\":10,\"day\":11,\"count\":42},{\"month\":11,\"day\":4,\"count\":0},{\"month\":12,\"day\":25,\"count\":12}]' style=\"max-width:100%\"></vk-heatmap>"
      }
    ]
  },
  {
    "id": "editor",
    "label": "Editor",
    "description": "Inline editing and Markdown authoring.",
    "components": [
      {
        "id": "editable",
        "tag": "vk-editable",
        "title": "Editable",
        "description": "Click-to-edit inline text field.",
        "attributes": [
          {
            "name": "value",
            "type": "string"
          },
          {
            "name": "editing",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-edit-start",
            "detail": "{}"
          },
          {
            "name": "vk-save",
            "detail": "{ value: string }"
          },
          {
            "name": "vk-cancel",
            "detail": "{}"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-editable value=\"Click to edit\"></vk-editable>",
        "modulePath": "editor/vk-editable.js",
        "moduleDir": "editor",
        "demo": "<vk-editable value=\"Click to edit this text\"></vk-editable>"
      },
      {
        "id": "markdown-editor",
        "tag": "vk-markdown-editor",
        "title": "Markdown Editor",
        "description": "Markdown field with Write/Preview tabs, a formatting toolbar and image uploads. Slot a native `<textarea name>`: it posts with the form, and without JS it is a plain textarea. Preview renders through `vk-markdown`. Drop, paste or pick images: each fires a cancelable `vk-upload` ({ file, reject(message), respondWith(promise of {url} or url), progress(percent), signal }); unhandled, it POSTs multipart to `upload-url` (field `upload-field`) and expects JSON `{\"url\": \"…\"}`. A placeholder `![Uploading name…]()` holds the spot and becomes `![name](url)`; progress and errors show per file. Shortcuts: Ctrl/Cmd+B bold, +I italic, +K link, +E code.",
        "attributes": [
          {
            "name": "label",
            "type": "string"
          },
          {
            "name": "hint",
            "type": "string",
            "description": "Help line under the field"
          },
          {
            "name": "error",
            "type": "string",
            "description": "Error message (sets invalid state)"
          },
          {
            "name": "name",
            "type": "string",
            "description": "Field name when no textarea is slotted (one is generated)"
          },
          {
            "name": "value",
            "type": "string",
            "description": "Initial text when no textarea is slotted"
          },
          {
            "name": "placeholder",
            "type": "string",
            "description": "Placeholder when no textarea is slotted"
          },
          {
            "name": "rows",
            "type": "number",
            "default": "8",
            "description": "Rows when no textarea is slotted"
          },
          {
            "name": "upload-url",
            "type": "string",
            "description": "POST images here (multipart); enables uploads"
          },
          {
            "name": "upload-field",
            "type": "string",
            "default": "file",
            "description": "Multipart field name for the file"
          },
          {
            "name": "uploads",
            "type": "boolean",
            "description": "Enable uploads without `upload-url` (handle `vk-upload` with respondWith)"
          },
          {
            "name": "accept",
            "type": "string",
            "default": "image/png,image/jpeg,image/gif,image/webp",
            "description": "Files that may be uploaded"
          },
          {
            "name": "upload-hint",
            "type": "string",
            "description": "Text in the upload strip (default \"Drop or paste images, or browse\")"
          },
          {
            "name": "mode",
            "type": "string",
            "default": "write",
            "values": [
              "write",
              "preview"
            ],
            "description": "Active tab"
          },
          {
            "name": "disabled",
            "type": "boolean"
          }
        ],
        "events": [
          {
            "name": "vk-upload",
            "detail": "Cancelable, before each upload: { file, reject(message), respondWith(promise), progress(percent), signal }"
          },
          {
            "name": "vk-uploaded",
            "detail": "{ file: File, url: string, response: object }"
          },
          {
            "name": "vk-mode",
            "detail": "{ mode: 'write' | 'preview' }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Native `<textarea name>` (posts with the form)"
          },
          {
            "name": "label",
            "description": "Optional `<label>` (otherwise generated from `label`)"
          },
          {
            "name": "actions",
            "description": "Buttons at the end of the bottom strip (e.g. a submit button for a comment composer)"
          },
          {
            "name": "hint",
            "description": "Optional hint element (otherwise generated from `hint`)"
          }
        ],
        "example": "<vk-markdown-editor label=\"Description\" hint=\"Markdown. Images are uploaded to the hub.\" upload-url=\"/uploads\" upload-hint=\"Drop images here or paste them. PNG, JPEG or WebP, up to 5 MB. Or\">\n<textarea name=\"body\" rows=\"10\" required></textarea>\n</vk-markdown-editor>",
        "modulePath": "editor/vk-markdown-editor.js",
        "moduleDir": "editor",
        "demo": "<vk-markdown-editor label=\"Description\" hint=\"Markdown. Images are uploaded to the hub.\" style=\"max-width:640px\"><textarea name=\"body\" rows=\"6\">When I open a slow request's **trace** I would like its CPU profile under it.\n\n- cut to the request's time window\n- linked from the trace header</textarea></vk-markdown-editor>",
        "variantDemos": [
          {
            "label": "write / preview",
            "html": "<vk-markdown-editor label=\"Description\" hint=\"Switch to Preview to see it rendered by vk-markdown.\" style=\"max-width:640px\"><textarea name=\"body\" rows=\"6\">### Why\n\nI match **timestamps** by hand today. See `trace_id`.\n\n> Planned for the next release.</textarea></vk-markdown-editor>"
          },
          {
            "label": "preview tab active",
            "html": "<vk-markdown-editor label=\"Description\" mode=\"preview\" style=\"max-width:640px\"><textarea name=\"body\" rows=\"4\">## Rendered\n\n- **bold**, *italic*, `code`\n- [a link](https://ui.slopkit.dev)</textarea></vk-markdown-editor>"
          },
          {
            "label": "uploads (no endpoint here: dropped images show the error state)",
            "html": "<vk-markdown-editor label=\"Description\" upload-url=\"/uploads\" upload-hint=\"Drop images here or paste them. PNG, JPEG or WebP, up to 5 MB. Or\" hint=\"Images are uploaded to the hub; links to images elsewhere are not shown.\" style=\"max-width:640px\"><textarea name=\"body\" rows=\"5\"></textarea></vk-markdown-editor>"
          },
          {
            "label": "comment composer (actions slot)",
            "html": "<form><vk-markdown-editor label=\"Write a comment\"><textarea name=\"comment\" rows=\"3\" placeholder=\"Write a comment in Markdown\"></textarea><vk-button slot=\"actions\" size=\"sm\" variant=\"primary\"><button type=\"submit\">Post comment</button></vk-button></vk-markdown-editor></form>"
          },
          {
            "label": "error",
            "html": "<vk-markdown-editor label=\"Description\" error=\"Write at least a sentence.\" style=\"max-width:640px\"><textarea name=\"body\" rows=\"3\"></textarea></vk-markdown-editor>"
          },
          {
            "label": "disabled",
            "html": "<vk-markdown-editor label=\"Description\" disabled style=\"max-width:640px\"><textarea name=\"body\" rows=\"3\">Locked while the suggestion is under review.</textarea></vk-markdown-editor>"
          }
        ]
      }
    ]
  }
];

/** @returns {DocCategory|undefined} */
export function getCategory(id) {
  return DOC_CATEGORIES.find((c) => c.id === id);
}

/** @returns {DocComponent|undefined} */
export function getComponent(categoryId, componentId) {
  return getCategory(categoryId)?.components.find((c) => c.id === componentId);
}

export function getAllComponents() {
  return DOC_CATEGORIES.flatMap((cat) =>
    cat.components.map((comp) => ({ ...comp, categoryId: cat.id, categoryLabel: cat.label }))
  );
}

export function getComponentCount() {
  return 130;
}
