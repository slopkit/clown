//! `<vk-inset-cell>` from SlopKit UI (`packages/components/layout/vk-inset-cell.js`).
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

/// Padded inset surface for divider grid/stack children.
///
/// Renders `<vk-inset-cell>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Slots
///
/// - `default` — Cell content
///
/// # Markup
///
/// ```html
/// <vk-inset-cell><vk-text>Download 42 Mb/s</vk-text></vk-inset-cell>
/// ```
#[component]
pub async fn vk_inset_cell(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-inset-cell (attrs)>(child)</vk-inset-cell>
    })
}
