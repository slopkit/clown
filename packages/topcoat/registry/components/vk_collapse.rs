//! `<vk-collapse>` from SlopKit UI (`packages/components/data-display/vk-collapse.js`).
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

/// Single collapsible panel.
///
/// Renders `<vk-collapse>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
///
/// # Attributes (through `attrs`)
///
/// `summary`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-collapse summary="Details" open>Hidden content here.</vk-collapse>
/// ```
#[component]
pub async fn vk_collapse(
    cx: &Cx,
    #[default] open: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-collapse open=(open) (attrs)>(child)</vk-collapse>
    })
}
