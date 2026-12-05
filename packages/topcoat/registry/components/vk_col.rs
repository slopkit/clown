//! `<vk-col>` from SlopKit UI (`packages/components/layout/vk-col.js`).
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

/// Proportional column for use inside vk-row. Width is relative to sibling ratios (e.g. ratio="99" and ratio="34" → 99:34 split).
///
/// Renders `<vk-col>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `ratio`, `ratio-sm`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-row gap="md"> <vk-col ratio="99">Main</vk-col> <vk-col ratio="34">Sidebar</vk-col> </vk-row>
/// ```
#[component]
pub async fn vk_col(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-col (attrs)>(child)</vk-col>
    })
}
