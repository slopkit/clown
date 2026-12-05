//! `<vk-filter-bar>` from SlopKit UI (`packages/components/layout/vk-filter-bar.js`).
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

/// Search + tags + actions layout for explorers.
///
/// Renders `<vk-filter-bar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Slots
///
/// - `search`
/// - `tags`
/// - `actions`
///
/// # Markup
///
/// ```html
/// <vk-filter-bar><vk-search slot="search"></vk-search><vk-tag slot="tags" removable>Active</vk-tag></vk-filter-bar>
/// ```
#[component]
pub async fn vk_filter_bar(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-filter-bar (attrs)>(child)</vk-filter-bar>
    })
}
