//! `<vk-system-logo>` from SlopKit UI (`packages/components/media/vk-system-logo.js`).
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

/// Operating system and Linux distribution logo.
///
/// Renders `<vk-system-logo>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `system`, `size`, `label`
///
/// # Markup
///
/// ```html
/// <vk-system-logo system="Ubuntu" size="32"></vk-system-logo>
/// <vk-system-logo system="NixOS" size="24" label="NixOS"></vk-system-logo>
/// ```
#[component]
pub async fn vk_system_logo(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-system-logo (attrs)>(child)</vk-system-logo>
    })
}
