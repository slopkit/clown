//! `<vk-navbar>` from SlopKit UI (`packages/components/navigation/vk-navbar.js`).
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

/// Top navigation bar with mobile menu.
///
/// Renders `<vk-navbar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `mobile_open: bool` → `mobile-open`
///
/// # Slots
///
/// - `brand` — Logo / brand
/// - `default` — Nav links
///
/// # Markup
///
/// ```html
/// <vk-navbar brand-href="/"> <span slot="brand">App</span> <a href="#">Home</a> </vk-navbar>
/// ```
#[component]
pub async fn vk_navbar(
    cx: &Cx,
    #[default] mobile_open: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-navbar mobile-open=(mobile_open) (attrs)>(child)</vk-navbar>
    })
}
