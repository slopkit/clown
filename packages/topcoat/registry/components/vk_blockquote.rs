//! `<vk-blockquote>` from SlopKit UI (`packages/components/typography/vk-blockquote.js`).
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

/// Quoted text with optional citation.
///
/// Renders `<vk-blockquote>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Slots
///
/// - `default` — Quote body
/// - `cite` — Attribution
///
/// # Markup
///
/// ```html
/// <vk-blockquote> Design is how it works. <span slot="cite">Steve Jobs</span> </vk-blockquote>
/// ```
#[component]
pub async fn vk_blockquote(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-blockquote (attrs)>(child)</vk-blockquote>
    })
}
