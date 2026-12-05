//! `<vk-breadcrumb>` from SlopKit UI (`packages/components/navigation/vk-breadcrumb.js`).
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

/// Breadcrumb trail from pipe-delimited items.
///
/// Renders `<vk-breadcrumb>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `items`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-breadcrumb items="Home|/, Docs|/docs, Button"></vk-breadcrumb>
/// ```
#[component]
pub async fn vk_breadcrumb(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-breadcrumb (attrs)>(child)</vk-breadcrumb>
    })
}
