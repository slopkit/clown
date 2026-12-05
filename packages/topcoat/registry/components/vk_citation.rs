//! `<vk-citation>` from SlopKit UI (`packages/components/typography/vk-citation.js`).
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

/// Research source block with author, title, and URL.
///
/// Renders `<vk-citation>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `compact: bool` → `compact`
///
/// # Attributes (through `attrs`)
///
/// `title`, `author`, `url`, `date`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-citation title="Paper Title" author="Ada Lovelace" url="https://example.com" date="2026"></vk-citation>
/// ```
#[component]
pub async fn vk_citation(
    cx: &Cx,
    #[default] compact: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-citation compact=(compact) (attrs)>(child)</vk-citation>
    })
}
