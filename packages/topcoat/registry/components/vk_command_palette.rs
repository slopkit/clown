//! `<vk-command-palette>` from SlopKit UI (`packages/components/navigation/vk-command-palette.js`).
//!
//! Installed from the `slopkit-ui` registry. The element itself is defined by the
//! library's JavaScript, which `slopkit_ui::head` loads; this module only renders
//! its markup on the server.

#![allow(dead_code, clippy::doc_markdown, clippy::similar_names)]

use topcoat::{
    Result,
    context::Cx,
    view::{Attributes, Child, View, component, view},
};

/// Command palette with grouped results, recents, and keyboard navigation.
///
/// Renders `<vk-command-palette>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
///
/// # Attributes (through `attrs`)
///
/// `placeholder`, `options`, `recents`, `debounce`
///
/// # Events
///
/// - `vk-search` — { value: string }
/// - `vk-select` — { value: string, item: object }
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-command-palette open placeholder="Search commands…" options='[{"items":[{"value":"home","label":"Go home","icon":"home"}]}]'></vk-command-palette>
/// ```
#[component]
pub async fn vk_command_palette(
    cx: &Cx,
    #[default] open: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-command-palette open=(open) (attrs)>(child)</vk-command-palette>
    })
}
