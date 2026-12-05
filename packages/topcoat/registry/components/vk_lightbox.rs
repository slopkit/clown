//! `<vk-lightbox>` from SlopKit UI (`packages/components/media/vk-lightbox.js`).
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

/// Full-screen media lightbox with navigation and optional overlay slot.
///
/// Renders `<vk-lightbox>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
///
/// # Attributes (through `attrs`)
///
/// `index`, `items`
///
/// # Slots
///
/// - `default` — Optional overlay content (e.g. face boxes) shown over the image
///
/// # Events
///
/// - `vk-close` — {}
/// - `vk-change` — { index, item }
///
/// # Markup
///
/// ```html
/// <vk-lightbox open items='[{"src":"/a.jpg","caption":"Photo A"}]'></vk-lightbox>
/// ```
#[component]
pub async fn vk_lightbox(
    cx: &Cx,
    #[default] open: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-lightbox open=(open) (attrs)>(child)</vk-lightbox>
    })
}
