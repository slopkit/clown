//! `<vk-carousel>` from SlopKit UI (`packages/components/data-display/vk-carousel.js`).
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

/// Slide carousel with prev/next and dots.
///
/// Renders `<vk-carousel>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `hide_controls: bool` → `hide-controls`
///
/// # Attributes (through `attrs`)
///
/// `current`
///
/// # Slots
///
/// - `slide-N` — One slot per child (auto-assigned)
///
/// # Markup
///
/// ```html
/// <vk-carousel style="aspect-ratio:16/9"> <div>Slide 1</div> <div>Slide 2</div> </vk-carousel>
/// ```
#[component]
pub async fn vk_carousel(
    cx: &Cx,
    #[default] hide_controls: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-carousel hide-controls=(hide_controls) (attrs)>(child)</vk-carousel>
    })
}
