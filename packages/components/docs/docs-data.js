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
            "name": "lang",
            "type": "string",
            "default": "text",
            "description": "Language: html, js, json"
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
        "example": "<vk-source-code lang=\"html\" linenumbers>&lt;vk-button variant=\"primary\"&gt;Save&lt;/vk-button&gt;</vk-source-code>",
        "modulePath": "typography/vk-source-code.js",
        "moduleDir": "typography",
        "demo": "<vk-source-code lang=\"html\" linenumbers code=\"<vk-card padding='md'>\n  <span slot='header'>Title</span>\n  Card body\n</vk-card>\"></vk-source-code>",
        "variantDemos": [
          {
            "label": "html · line numbers",
            "html": "<vk-source-code lang=\"html\" linenumbers code=\"<vk-button variant='primary'>Save</vk-button>\n<vk-input label='Email' type='email'></vk-input>\"></vk-source-code>"
          },
          {
            "label": "javascript",
            "html": "<vk-source-code lang=\"js\" linenumbers>import \"@slopkit/vk-all.js\";\n\nconst btn = document.querySelector(\"vk-button\");\nbtn.addEventListener(\"click\", () => console.log(\"clicked\"));</vk-source-code>"
          },
          {
            "label": "json",
            "html": "<vk-source-code lang=\"json\" linenumbers>{ \"name\": \"Ada\", \"roles\": [\"eng\", \"lead\"], \"active\": true }</vk-source-code>"
          },
          {
            "label": "dark",
            "html": "<vk-source-code theme=\"dark\" lang=\"js\" linenumbers code=\"const theme = getTheme();\\nsetTheme(theme === 'dark' ? 'light' : 'dark');\"></vk-source-code>"
          }
        ]
      },
      {
        "id": "markdown",
        "tag": "vk-markdown",
        "title": "Markdown",
        "description": "Lightweight markdown renderer for research notes.",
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
        "demo": "<vk-highlight text=\"Filter results by keyword in this sentence.\" query=\"keyword\"></vk-highlight>"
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
        "description": "Searchable combobox with local or remote filtering and keyboard navigation.",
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
            "name": "placeholder",
            "type": "string"
          },
          {
            "name": "options",
            "type": "string",
            "description": "JSON [{ value, label, hint?, initials? }]"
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
            ]
          },
          {
            "name": "debounce",
            "type": "number",
            "default": "200"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ value: string, option?: object }"
          },
          {
            "name": "vk-search",
            "detail": "{ value: string }"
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
        "example": "<vk-combobox label=\"Assignee\" options='[{\"value\":\"a\",\"label\":\"Alex\",\"initials\":\"AL\"}]'></vk-combobox>",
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
            "label": "in item group",
            "html": "<vk-item-group direction=\"horizontal\" style=\"max-width:420px\"><vk-combobox label=\"Assignee\" placeholder=\"Anyone…\" style=\"flex:1;min-width:12rem\" options='[{\"value\":\"alex\",\"label\":\"Alex Morgan\",\"initials\":\"AM\"},{\"value\":\"jordan\",\"label\":\"Jordan Lee\",\"initials\":\"JL\"},{\"value\":\"sam\",\"label\":\"Sam Rivera\",\"initials\":\"SR\"}]'></vk-combobox><vk-button size=\"sm\" variant=\"secondary\">Invite</vk-button></vk-item-group>"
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
        "description": "Drag-and-drop file upload zone.",
        "attributes": [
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
            "detail": "{ files: File[], file: File }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-file-input accept=\".json,.csv\" label=\"Drop JSON or CSV\"></vk-file-input>",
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
          }
        ]
      },
      {
        "id": "copy",
        "tag": "vk-copy",
        "title": "Copy",
        "description": "Copy-to-clipboard button with icon; switches to a checkmark when copied.",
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
          }
        ],
        "events": [
          {
            "name": "vk-copy",
            "detail": "{ text: string }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-copy text=\"npm run dev\" label=\"Copy command\"></vk-copy>",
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
          }
        ]
      },
      {
        "id": "segmented",
        "tag": "vk-segmented",
        "title": "Segmented",
        "description": "Single-select segmented control.",
        "attributes": [
          {
            "name": "options",
            "type": "string"
          },
          {
            "name": "value",
            "type": "string"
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
        "example": "<vk-segmented options=\"Day,Week,Month\" value=\"Week\"></vk-segmented>",
        "modulePath": "forms/vk-segmented.js",
        "moduleDir": "forms",
        "demo": "<vk-segmented options='[{\"label\":\"List\",\"value\":\"list\"},{\"label\":\"Grid\",\"value\":\"grid\"}]' value=\"list\"></vk-segmented>"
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
        "description": "Data table from JSON columns and rows.",
        "attributes": [
          {
            "name": "columns",
            "type": "string",
            "description": "Comma-separated column names"
          },
          {
            "name": "rows",
            "type": "string",
            "description": "JSON array of row objects"
          },
          {
            "name": "caption",
            "type": "string"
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
            "type": "boolean"
          },
          {
            "name": "sortable",
            "type": "boolean",
            "description": "Clickable column headers with sort affordance"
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
            "detail": "{ key: string, dir: \"asc\"|\"desc\" }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-table striped striped-cols hover stack-sm columns=\"Name,Role\" rows='[{\"Name\":\"Ada\",\"Role\":\"Engineer\"}]'> </vk-table>",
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
        "description": "Small status label or count.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "primary",
              "success",
              "warning",
              "danger",
              "info",
              "neutral"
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
            "name": "solid",
            "type": "boolean",
            "description": "Solid background"
          },
          {
            "name": "dot",
            "type": "boolean",
            "description": "Show status dot"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-badge variant=\"success\" dot>Online</vk-badge>",
        "modulePath": "feedback/vk-badge.js",
        "moduleDir": "feedback",
        "demo": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap\"><vk-badge variant=\"primary\">New</vk-badge><vk-badge variant=\"danger\" solid>3</vk-badge></div>",
        "variantDemos": [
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
        "description": "Neutral aside box for tips and research notes.",
        "attributes": [
          {
            "name": "variant",
            "type": "string",
            "values": [
              "note",
              "tip",
              "important"
            ]
          },
          {
            "name": "title",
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
        "example": "<vk-callout variant=\"tip\" title=\"Tip\">Use vk-json to inspect API responses.</vk-callout>",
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
        "description": "Tabbed panels with underline or pill variant.",
        "attributes": [
          {
            "name": "labels",
            "type": "string",
            "description": "Comma-separated tab labels"
          },
          {
            "name": "active",
            "type": "number",
            "default": "0"
          },
          {
            "name": "variant",
            "type": "string",
            "values": [
              "underline",
              "pills"
            ]
          },
          {
            "name": "embedded",
            "type": "boolean",
            "description": "Panel-style chrome when nested in vk-panel"
          }
        ],
        "events": [
          {
            "name": "vk-change",
            "detail": "{ index: number }"
          }
        ],
        "slots": [
          {
            "name": "(default)",
            "description": "Main content"
          }
        ],
        "example": "<vk-panel fill=\"sunken\" padding=\"none\"><vk-tabs embedded labels=\"Primary,Secondary\"><div>...</div><div>...</div></vk-tabs></vk-panel>",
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
        "description": "Collapsible sidebar navigation shell.",
        "attributes": [
          {
            "name": "collapsed",
            "type": "boolean"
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
            "description": "Navigation links"
          }
        ],
        "example": "<vk-sidebar> <a href=\"#\">Dashboard</a> </vk-sidebar>",
        "modulePath": "navigation/vk-sidebar.js",
        "moduleDir": "navigation"
      },
      {
        "id": "navbar",
        "tag": "vk-navbar",
        "title": "Navbar",
        "description": "Top navigation bar with mobile menu.",
        "attributes": [
          {
            "name": "mobile-open",
            "type": "boolean"
          }
        ],
        "events": [],
        "slots": [
          {
            "name": "brand",
            "description": "Logo / brand"
          },
          {
            "name": "(default)",
            "description": "Nav links"
          }
        ],
        "example": "<vk-navbar brand-href=\"/\"> <span slot=\"brand\">App</span> <a href=\"#\">Home</a> </vk-navbar>",
        "modulePath": "navigation/vk-navbar.js",
        "moduleDir": "navigation"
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
        "id": "avatar",
        "tag": "vk-avatar",
        "title": "Avatar",
        "description": "User avatar with initials, image, or status.",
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
        "description": "Bar, line, area, and pie charts powered by ECharts.",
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
    "description": "Inline editing.",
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
  return 111;
}
