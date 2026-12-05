/** Live demo markup — keyed by component id. Edit demos here; API is in source doc blocks. */
export const DOC_DEMOS = {
  "row": {
    "demo": "<vk-stack gap=\"md\"><vk-row gap=\"md\"><vk-col ratio=\"1\"><vk-card padding=\"sm\">Half</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">Half</vk-card></vk-col></vk-row><vk-row gap=\"md\"><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col><vk-col ratio=\"1\"><vk-card padding=\"sm\">⅓</vk-card></vk-col></vk-row><vk-row gap=\"md\"><vk-col ratio=\"99\"><vk-card padding=\"sm\">Wide (99)</vk-card></vk-col><vk-col ratio=\"34\"><vk-card padding=\"sm\">Narrow (34)</vk-card></vk-col></vk-row></vk-stack>"
  },
  "col": {
    "demo": "<vk-row gap=\"md\"><vk-col ratio=\"99\"><vk-card padding=\"sm\">Main (99)</vk-card></vk-col><vk-col ratio=\"34\"><vk-card padding=\"sm\">Sidebar (34)</vk-card></vk-col></vk-row>"
  },
  "stack": {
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
  "divider": {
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
  "scroll-strip": {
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
  "split": {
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
  "resize-handle": {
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
  "page-header": {
    "demo": "<vk-page-header title=\"Idea Explorer\" description=\"Quick prototype for visualizing concepts.\"><vk-button slot=\"actions\" size=\"sm\" variant=\"secondary\">Share</vk-button><vk-button slot=\"actions\" size=\"sm\">Save</vk-button></vk-page-header>"
  },
  "toolbar": {
    "demo": "<vk-toolbar><span slot=\"start\" style=\"font-weight:600\">Tool</span><vk-button slot=\"end\" size=\"sm\" variant=\"secondary\">Reset</vk-button><vk-button slot=\"end\" size=\"sm\">Run</vk-button></vk-toolbar>"
  },
  "filter-bar": {
    "demo": "<vk-filter-bar style=\"max-width:520px\"><vk-search slot=\"search\" placeholder=\"Filter…\"></vk-search><vk-tag slot=\"tags\" removable>2026</vk-tag><vk-button slot=\"actions\" size=\"sm\" variant=\"ghost\">Clear</vk-button></vk-filter-bar>"
  },
  "code": {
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
  "source-code": {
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
  "markdown": {
    "demo": "<vk-markdown prose content=\"# Research Summary\\n\\n- Finding one\\n- Finding two\\n\\n> Key takeaway\"></vk-markdown>"
  },
  "link": {
    "demo": "<vk-link href=\"https://example.com\" external>Read the source</vk-link>"
  },
  "highlight": {
    "demo": "<vk-highlight text=\"Filter results by keyword in this sentence.\" query=\"keyword\"></vk-highlight>"
  },
  "citation": {
    "demo": "<vk-citation title=\"Design Systems Handbook\" author=\"Team\" url=\"https://example.com\" date=\"2026-01-15\"></vk-citation>"
  },
  "diff": {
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
  },
  "button": {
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
  "toggle-button": {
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
  "input": {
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
  "select": {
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
  "checkbox": {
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
  "radio": {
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
  "form": {
    "demo": "<vk-form id=\"docsForm\" style=\"max-width:320px\"><vk-input label=\"Email\" name=\"email\" type=\"email\" required></vk-input><vk-button type=\"submit\" style=\"margin-top:0.5rem\">Submit</vk-button></vk-form><vk-toast id=\"docsFormToast\" position=\"bottom-right\"></vk-toast>",
    "init": "form"
  },
  "fieldset": {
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
  "item-group": {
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
  "textarea": {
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
  "otp": {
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
  "search": {
    "demo": "<vk-search placeholder=\"Search components…\" style=\"max-width:320px\"></vk-search>"
  },
  "combobox": {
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
  "slider": {
    "demo": "<vk-slider label=\"Sample size\" min=\"10\" max=\"500\" step=\"10\" value=\"100\" style=\"max-width:320px\"></vk-slider>"
  },
  "file-input": {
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
  "copy": {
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
  "segmented": {
    "demo": "<vk-segmented options='[{\"label\":\"List\",\"value\":\"list\"},{\"label\":\"Grid\",\"value\":\"grid\"}]' value=\"list\"></vk-segmented>"
  },
  "color-picker": {
    "demo": "<vk-color-picker value=\"#6d28d9\" show-value swatches=\"#6d28d9,#2563eb,#059669,#d97706,#dc2626,#0f172a\"></vk-color-picker>"
  },
  "card": {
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
  "stat": {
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
  "table": {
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
  "accordion": {
    "demo": "<vk-accordion><div summary=\"What is SlopKit UI?\">Vanilla web components.</div><div summary=\"Theming?\">CSS custom properties.</div></vk-accordion>"
  },
  "list": {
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
  "skeleton": {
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
  "empty": {
    "demo": "<vk-empty title=\"No data yet\" description=\"Upload a file or paste JSON to get started.\"><vk-button slot=\"actions\" size=\"sm\">Add item</vk-button></vk-empty>"
  },
  "description-list": {
    "demo": "<vk-description-list bordered items='[{\"term\":\"Model\",\"detail\":\"gpt-4\"},{\"term\":\"Tokens\",\"detail\":\"1,240\"},{\"term\":\"Latency\",\"detail\":\"820ms\"}]' style=\"max-width:360px\"></vk-description-list>"
  },
  "timeline": {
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
  "json": {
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
  "panel": {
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
  "comparison": {
    "demo": "<vk-comparison columns='[\"Plan A\",\"Plan B\"]' rows='[{\"label\":\"API access\",\"values\":[true,true]},{\"label\":\"SSO\",\"values\":[false,true]}]' style=\"max-width:400px\"></vk-comparison>"
  },
  "tree": {
    "demo": "<vk-tree data='[{\"label\":\"Research\",\"open\":true,\"children\":[{\"label\":\"Sources\"},{\"label\":\"Notes\"}]},{\"label\":\"Draft\"}]' style=\"max-width:280px\"></vk-tree>"
  },
  "pinboard": {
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
  "metric-row": {
    "demo": "<vk-metric-row stats='[{\"title\":\"Requests\",\"value\":\"12.4k\",\"trend\":\"+8%\"},{\"title\":\"Errors\",\"value\":\"0.2%\",\"trend\":\"-0.1%\"},{\"title\":\"Latency\",\"value\":\"142ms\"}]'></vk-metric-row>"
  },
  "metric-grid": {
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
  "metric-cell": {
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
  },
  "alert": {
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
  "badge": {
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
  "toast": {
    "demo": "<vk-button id=\"docsToastBtn\" size=\"sm\">Show toast</vk-button><vk-toast id=\"docsToast\" position=\"bottom-right\"></vk-toast>",
    "init": "toast",
    "variantDemos": [
      {
        "label": "variants",
        "html": "<div style=\"display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.75rem\"><vk-button class=\"docs-toast-trigger\" data-variant=\"info\" size=\"sm\" variant=\"secondary\">info</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"success\" size=\"sm\" variant=\"secondary\">success</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"warning\" size=\"sm\" variant=\"secondary\">warning</vk-button><vk-button class=\"docs-toast-trigger\" data-variant=\"danger\" size=\"sm\" variant=\"danger\">danger</vk-button></div><vk-toast id=\"docsToast\" position=\"bottom-right\"></vk-toast>"
      }
    ]
  },
  "progress": {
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
  "spinner": {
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
  "tooltip": {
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
  "callout": {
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
  "tag": {
    "demo": "<vk-stack direction=\"row\" gap=\"sm\" wrap><vk-tag removable>React</vk-tag><vk-tag removable variant=\"primary\">TypeScript</vk-tag><vk-tag clickable variant=\"success\">+ Add</vk-tag></vk-stack>"
  },
  "meter": {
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
  "log": {
    "demo": "<vk-log lines='[{\"level\":\"info\",\"message\":\"Server started\"},{\"level\":\"warn\",\"message\":\"Deprecated API\"},{\"level\":\"error\",\"message\":\"Request failed\"}]' style=\"max-width:480px\"></vk-log>"
  },
  "modal": {
    "demo": "<vk-button id=\"docsModalOpen\" size=\"sm\">Open modal</vk-button><vk-modal id=\"docsModal\"><span slot=\"title\">Delete project</span>This action cannot be undone.<span slot=\"footer\"><vk-button variant=\"danger\" size=\"sm\" id=\"docsModalClose\">Confirm</vk-button></span></vk-modal>",
    "init": "modal"
  },
  "confirm": {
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
  "form-dialog": {
    "demo": "<vk-button id=\"docsFormDialogOpen\" size=\"sm\">Edit profile</vk-button><span id=\"docsFormDialogStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-form-dialog id=\"docsFormDialog\" title=\"Edit profile\" description=\"Update your public profile details.\"><vk-input label=\"Display name\" name=\"name\" required value=\"Alex Chen\"></vk-input><vk-input label=\"Email\" name=\"email\" type=\"email\" required value=\"alex@example.com\"></vk-input></vk-form-dialog>",
    "init": "formDialog"
  },
  "drawer": {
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
  "dock": {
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
  "popover": {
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
  "drawer-sidebar": {
    "iframeDemo": "./demos/drawer-sidebar.html"
  },
  "tabs": {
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
  "breadcrumb": {
    "demo": "<vk-breadcrumb items=\"Home|/, Components|#, Button\"></vk-breadcrumb>"
  },
  "pagination": {
    "demo": "<vk-pagination total=\"8\" current=\"2\"></vk-pagination>"
  },
  "command-palette": {
    "demo": "<vk-button id=\"docsPaletteOpen\" size=\"sm\">Open command palette</vk-button><span id=\"docsPaletteStatus\" style=\"margin-left:0.5rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\"></span><vk-command-palette id=\"docsPalette\" placeholder=\"Search commands…\" options='[{\"group\":\"Navigation\",\"items\":[{\"value\":\"home\",\"label\":\"Go home\",\"hint\":\"Dashboard\",\"icon\":\"home\"},{\"value\":\"people\",\"label\":\"People\",\"hint\":\"Contacts\",\"icon\":\"user\"}]},{\"group\":\"Actions\",\"items\":[{\"value\":\"sync\",\"label\":\"Run sync\",\"hint\":\"Background job\",\"icon\":\"refresh\"}]}]' recents='[{\"value\":\"notes\",\"label\":\"Notes\",\"hint\":\"Recent\",\"icon\":\"file\"}]'></vk-command-palette>",
    "init": "commandPalette"
  },
  "steps": {
    "demo": "<vk-steps labels=\"Cart,Pay,Ship\" current=\"1\"></vk-steps>"
  },
  "command-palette": {
    "demo": "<vk-button id=\"docsCmdOpen\" size=\"sm\">Open command palette</vk-button><vk-command-palette id=\"docsCmdPalette\" open placeholder=\"Search commands…\" options='[{\"group\":\"Navigation\",\"items\":[{\"value\":\"home\",\"label\":\"Go to Home\",\"hint\":\"Dashboard overview\",\"icon\":\"home\"},{\"value\":\"settings\",\"label\":\"Settings\",\"hint\":\"Preferences and account\",\"icon\":\"settings\"}]},{\"group\":\"Actions\",\"items\":[{\"value\":\"new\",\"label\":\"New document\",\"hint\":\"Create a blank page\",\"icon\":\"file\"},{\"value\":\"share\",\"label\":\"Share project\",\"hint\":\"Invite collaborators\",\"icon\":\"external\"}]}]' recents='[{\"value\":\"home\",\"label\":\"Go to Home\",\"hint\":\"Dashboard overview\",\"icon\":\"home\"},{\"value\":\"new\",\"label\":\"New document\",\"hint\":\"Create a blank page\",\"icon\":\"file\"}]'></vk-command-palette><p id=\"docsCmdStatus\" style=\"margin-top:0.75rem;font-size:var(--vk-font-size-sm);color:var(--vk-color-text-muted)\">Press Escape to close. Select a command to see the result.</p>",
    "init": "commandPalette"
  },
  "icon": {
    "demo": "<div style=\"display:flex;gap:0.75rem\"><vk-icon name=\"search\" size=\"24\"></vk-icon><vk-icon name=\"user\" size=\"24\"></vk-icon><vk-icon name=\"settings\" size=\"24\"></vk-icon></div>"
  },
  "system-logo": {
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
  "image": {
    "demo": "<vk-image ratio=\"1.6\" src=\"https://picsum.photos/seed/vk1/640/400\" alt=\"Mountain vista\" style=\"max-width:280px\"></vk-image>"
  },
  "lightbox": {
    "demo": "<vk-button id=\"docsLightboxOpen\" size=\"sm\">Open lightbox</vk-button><vk-lightbox id=\"docsLightbox\" items='[{\"src\":\"https://picsum.photos/seed/vk1/960/640\",\"alt\":\"Landscape\",\"caption\":\"Mountain vista\"},{\"src\":\"https://picsum.photos/seed/vk2/960/640\",\"alt\":\"City\",\"caption\":\"City skyline\"},{\"src\":\"https://picsum.photos/seed/vk3/960/640\",\"alt\":\"Forest\",\"caption\":\"Forest path\"}]'></vk-lightbox>",
    "init": "lightbox"
  },
  "avatar": {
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
  "map": {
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
  "mermaid": {
    "demo": "<vk-mermaid style=\"max-width:520px\" content=\"graph TD\\n  A[Request] --> B{Valid?}\\n  B -->|Yes| C[Process]\\n  B -->|No| D[Reject]\\n  C --> E[Response]\"></vk-mermaid>",
    "links": [
      { "label": "Mermaid syntax", "href": "https://mermaid.ai/open-source/intro/index.html" },
      { "label": "Beautiful Mermaid", "href": "https://agents.craft.do/mermaid" }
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
  "chart-map": {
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
  "chart": {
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
  "radar": {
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
  "agent-chat": {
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
  "chat-bubble": {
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
  "chat-history": {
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
  "calendar": {
    "demo": "<vk-calendar style=\"max-width:320px\"></vk-calendar>"
  },
  "date-range": {
    "demo": "<vk-date-range label=\"Filter range\" start=\"2026-06-01\" end=\"2026-06-20\" style=\"max-width:320px\"></vk-date-range>"
  },
  "heatmap": {
    "demo": "<vk-heatmap year=\"2026\" selected-month=\"6\" selected-day=\"20\" data='[{\"month\":1,\"day\":3,\"count\":2},{\"month\":1,\"day\":15,\"count\":8},{\"month\":2,\"day\":7,\"count\":22},{\"month\":3,\"day\":12,\"count\":55},{\"month\":4,\"day\":1,\"count\":1},{\"month\":5,\"day\":18,\"count\":14},{\"month\":6,\"day\":5,\"count\":31},{\"month\":6,\"day\":20,\"count\":47},{\"month\":7,\"day\":9,\"count\":6},{\"month\":8,\"day\":22,\"count\":19},{\"month\":9,\"day\":30,\"count\":3},{\"month\":10,\"day\":11,\"count\":42},{\"month\":11,\"day\":4,\"count\":0},{\"month\":12,\"day\":25,\"count\":12}]' style=\"max-width:100%\"></vk-heatmap>"
  },
  "audio": {
    "demo": "<vk-audio label=\"Call recording\" src=\"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3\" segments='[{\"id\":\"intro\",\"start\":0,\"end\":15,\"label\":\"Introduction\"},{\"id\":\"discussion\",\"start\":15,\"end\":45,\"label\":\"Main discussion\"},{\"id\":\"wrap\",\"start\":45,\"end\":75,\"label\":\"Wrap-up\"}]' style=\"max-width:480px\"></vk-audio>"
  },
  "editable": {
    "demo": "<vk-editable value=\"Click to edit this text\"></vk-editable>"
  }
};
