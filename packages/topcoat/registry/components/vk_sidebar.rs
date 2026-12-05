//! `<vk-sidebar>` from SlopKit UI (`packages/components/navigation/vk-sidebar.js`).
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

/// Collapsible sidebar navigation shell.
///
/// Renders `<vk-sidebar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `collapsed: bool` → `collapsed`
///
/// # Slots
///
/// - `default` — Navigation links
///
/// # Events
///
/// - `vk-toggle` — { collapsed: boolean }
///
/// # Markup
///
/// ```html
/// <vk-sidebar> <a href="#">Dashboard</a> </vk-sidebar>
/// ```
#[component]
pub async fn vk_sidebar(
    cx: &Cx,
    #[default] collapsed: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-sidebar collapsed=(collapsed) (attrs)>(child)</vk-sidebar>
    })
}
