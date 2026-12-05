//! `<vk-pinboard>` from SlopKit UI (`packages/components/data-display/vk-pinboard.js`).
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

/// Sticky-note board for brainstorming. Theme-aware note colors with pin accents.
///
/// Renders `<vk-pinboard>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `notes`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-pinboard notes='[{"text":"Idea one"},{"text":"Idea two"}]'></vk-pinboard>
/// ```
#[component]
pub async fn vk_pinboard(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-pinboard (attrs)>(child)</vk-pinboard>
    })
}
