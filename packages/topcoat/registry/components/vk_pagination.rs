//! `<vk-pagination>` from SlopKit UI (`packages/components/navigation/vk-pagination.js`).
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

/// Page number pagination control.
///
/// Renders `<vk-pagination>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `total`, `current`, `siblings`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { page: number }
///
/// # Markup
///
/// ```html
/// <vk-pagination total="10" current="3" siblings="1"></vk-pagination>
/// ```
#[component]
pub async fn vk_pagination(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-pagination (attrs)>(child)</vk-pagination>
    })
}
