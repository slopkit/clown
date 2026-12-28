`slopkit-ui` brings SlopKit UI (Clown), the `vk-*` web component library, to [Topcoat](https://github.com/tokio-rs/topcoat) apps. It is two things in one crate:

- a **`topcoat ui` registry**: run `topcoat ui add vk_button` to copy a typed `#[component]` wrapper for `<vk-button>` into your project, then edit it like any other source file;
- a **`head()` component** that loads the library: the stylesheet, a palette, the bundled fonts, the import map and the component modules, all bundled in the crate and served by Topcoat's asset bundler. Nothing is fetched from ui.slopkit.dev or a CDN.

The wrappers render plain `vk-*` markup on the server. The elements upgrade in the browser once `head()` has loaded their modules, and form controls that wrap a native `<input>` or `<button>` work before that and without JavaScript.

# Setup

The crate lives in the SlopKit UI repository. Add it as a git dependency next to Topcoat:

```toml
[dependencies]
topcoat = "0.12.1"
slopkit-ui = { git = "https://gitlab.techtailors.net/slopkit/ui.git" }
```

Pin a `rev` or `tag` for reproducible builds. Install the [`topcoat` CLI](https://github.com/tokio-rs/topcoat/blob/main/docs/getting_started.md#install-the-cli) for the `ui` and `asset` commands.

## Initialize the package

`topcoat ui init` installs a theme from Topcoat's built-in registry only, and the `slopkit-ui` palettes are served by `head()` anyway. Create the install state by hand instead, in the package directory:

```toml
# components.toml
# Topcoat UI install state. Managed by `topcoat ui`.
version = 1
components_dir = "src/components"
```

Check it into version control. If you prefer, `topcoat ui init` works too when Topcoat's `ui` feature is on; it also writes Topcoat's own theme to `styles.css`, which these components do not use.

## Load the library

Call `head()` in your root layout and register the asset bundle on the router:

```rust,ignore
use slopkit_ui::{ColorMode, Theme, head};
use topcoat::{
    Result,
    asset::{AssetBundle, RouterBuilderAssetExt},
    context::Cx,
    router::{Slot, layout, module_router},
    view::{View, view},
};

#[tokio::main]
async fn main() {
    let router = module_router!()
        .assets(AssetBundle::load().unwrap())
        .build();
    topcoat::start(router).await.unwrap();
}

#[layout]
async fn layout(cx: &Cx, slot: Slot<'_>) -> Result<impl View> {
    Ok(view! {
        <!DOCTYPE html>
        <html lang="en" data-vk-theme=(ColorMode::Dark.as_str())>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                head(theme: Theme::Community)
            </head>
            <body>(slot)</body>
        </html>
    })
}
```

`topcoat dev` bundles the assets after each build. For a release, run `topcoat asset bundle --release` and deploy the bundle with the binary (see Topcoat's asset docs).

`head()` takes these props:

| Prop | Default | |
|---|---|---|
| `theme` | none (base tokens) | A [`Theme`] palette, linked after the base stylesheet. |
| `stylesheet` | none | Your own CSS as an `Asset`, linked after the palette so its tokens win. |
| `modules` | `&["@slopkit/vk-all.js"]` | The modules to load, e.g. `&["@slopkit/forms.js", "@slopkit/feedback.js"]`. The import map covers what they import and nothing else. |
| `blocking` | none | Modules to load with `blocking="render"`, before `modules`: the site chrome, e.g. `&["@slopkit/navigation/vk-navbar.js", "@slopkit/media/vk-avatar.js", "@slopkit/forms/vk-button.js"]`. |
| `nonce` | none | A CSP nonce for the inline `<style>`, the import map and the scripts. |

It emits, in order: `slopkit-ui.css`, the palette, `@font-face` rules for the bundled Schibsted Grotesk and JetBrains Mono, the breakpoint script, the import map, a `modulepreload` link for each module the `blocking` ones import, one render-blocking `<script type="module">` per `blocking` module, and one `<script type="module" fetchpriority="low">` per entry module. The stylesheet comes first, so server-rendered markup is styled on first paint, and the entry modules load behind what that paint needs.

Pass your header's modules in `blocking`. `slopkit-ui.css` turns every same-origin navigation into a view transition, and the browser captures the new page at its first paint. If the `<vk-navbar>` has not upgraded by then, the transition fades into its fallback layout and the bar snaps back a moment later: the brand changes size, the links shift and the avatar blinks. A render-blocking module is defined before that first paint. List only the chrome, since each one delays it.

# Adding components

Add components by name, from the `slopkit-ui` registry:

```sh
topcoat ui add vk_button vk_input vk_otp --registry slopkit-ui
```

Each `vk-*` tag has a component named after it in snake case: `<vk-chip-select>` is `vk_chip_select`. The command copies the source into `src/components`, adds the module declaration and records the installation in `components.toml`. Without `--registry`, `topcoat ui add` looks in Topcoat's built-in registry first and asks before taking a component from another one.

To install every component, run `topcoat ui add --all --registry slopkit-ui`. To see what is on offer and what is installed, run `topcoat ui list`.

You can also skip the copy and call the components from the crate, as `slopkit_ui::components::vk_button::vk_button`.

# Using components

Installed components are ordinary modules in your crate:

```rust,ignore
mod components;

use components::{
    vk_button::{VkButtonVariant, vk_button},
    vk_card::vk_card,
    vk_input::vk_input,
};
use topcoat::{Result, context::Cx, view::{View, attributes, component, view}};

#[component]
async fn sign_in(cx: &Cx) -> Result<impl View> {
    Ok(view! {
        vk_card(
            <form method="post" action="/login">
                vk_input(attrs: attributes! { hint="We never share it." },
                    <label slot="label" for="email">"Email"</label>
                    <input id="email" name="email" type="email" autocomplete="email" required="">
                )
                vk_button(variant: VkButtonVariant::Primary,
                    <button type="submit" name="intent" value="sign-in">"Sign in"</button>
                )
            </form>
        )
    })
}
```

The components share a few conventions:

- **Enum and boolean attributes are typed props.** An attribute with a fixed set of values becomes an enum named after the tag and the attribute, such as `variant: VkButtonVariant::Danger` or `r#type: VkButtonType::Submit`. A boolean attribute becomes a `bool`, such as `disabled: true`. A prop you leave out renders no attribute, so the element's own default applies. Attribute names in kebab case become snake case (`show-value` is `show_value`).
- **Everything else goes in `attrs`.** Pass `name`, `value`, `href`, `label`, `aria-*`, `data-*`, numbers and free-form strings with `attributes!`. Each component's doc comment lists its typed props, the attributes it reads, its slots and its events.
- **Pass content as children,** including named-slot content (`<label slot="label">`, `<div slot="footer">`).
- **For forms that must work without JavaScript, slot the native control.** `vk_input`, `vk_textarea`, `vk_select`, `vk_checkbox` and `vk_otp` take a native `<input>`, `<textarea>` or `<select>`; `vk_button` takes a native `<button>` or `<a>`. The native element is what the form posts, what autofill sees, and what stays visible before the modules load. Name a field with a slotted `<label slot="label" for="…">` so it has an accessible name before JavaScript runs.

The wrappers are generated from the library's `@vk-component` doc blocks by `node rebuild.js`, so a new component or attribute in the library appears in the registry on the next rebuild.

# Theming

[`Theme`] lists the bundled palettes (`Amber`, `Community`, `Forest`, `Indigo`, `Ocean`, `Pillow`, `Rose`, `Slate`, `White`). Pass one to `head(theme: …)`. Every palette carries light and dark values; choose the mode on the root element with [`ColorMode`]:

```rust,ignore
view! { <html data-vk-theme=(ColorMode::Dark.as_str())>(slot)</html> }
```

`ColorMode::System` renders no attribute, so the page follows `prefers-color-scheme`. Community is dark-first, so set `ColorMode::Dark` to make dark the default.

To adjust a palette, override its `--vk-*` tokens in your own stylesheet and pass it as `head(stylesheet: asset!("styles.css"))`. The palettes are also registry themes, so `topcoat ui` can track an editable copy. Since `topcoat ui init` cannot install them, record one by hand: copy `registry/themes/community.css` from this crate to `styles.css`, add a `[theme]` entry to `components.toml` (`name = "community"`, `registry = "slopkit-ui"`, `file = "styles.css"`, any `hash`), and `topcoat ui update --theme` keeps it current from then on.

# Updating components

Update the crate (`cargo update -p slopkit-ui`), then run `topcoat ui list` to see which components have an update available.

With a `topcoat` CLI that has the `update` command (Topcoat's main branch at the time of writing), run:

```sh
topcoat ui update
topcoat ui update vk_button vk_card
```

A file you have not edited is replaced with the new source. An edited file is merged, but `topcoat ui update` can only do a three-way merge for a registry published with a version; for this git dependency it leaves the whole file between conflict markers for you to resolve. With the 0.12 CLI, which has no `update`, re-add the component to take the registry's source: `topcoat ui add vk_button --registry slopkit-ui --overwrite`.

# Removing components

```sh
topcoat ui remove vk_button
```

This deletes the file, removes its module declaration and drops it from `components.toml`.

# What is not bundled

- `vk-chart`, `vk-chart-map` and `vk-radar` load ECharts, `vk-map` loads Leaflet, and `vk-mermaid` loads beautiful-mermaid from a CDN the first time one of them renders. Every other component, including the DOMPurify sanitizer behind `vk-link`, `vk-citation` and `vk-markdown`, is served from the crate.
- `vk-agent-chat` expects the separate chat package next to the library and does not work from the bundle.

# Example

[`examples/community`](https://gitlab.techtailors.net/slopkit/ui/-/tree/main/packages/topcoat/examples/community) is a sign-in page with a server-rendered POST form (`vk_input` and `vk_otp` around native inputs, two `vk_button` submitters with `name`/`value`), badges and a card, in the Community theme's dark mode. From `packages/topcoat`:

```sh
topcoat asset bundle --package community-example
cargo run -p community-example   # http://localhost:3000
```

# Developing the crate

Everything under `registry/`, `assets/` and `src/generated.rs` is generated by `node rebuild.js` (`generate.mjs`) from the component library and checked in, so the crate builds from a git checkout without Node. CI fails if they drift.
