//! `<vk-markdown>` from SlopKit UI (`packages/components/typography/vk-markdown.js`).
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

/// Lightweight markdown renderer for research notes. Supports headings, lists, quotes, fenced code, links and images (`![alt](url)`); output is sanitized. Set the `source` property for raw markdown taken as-is (wins over `content` and slotted text).
///
/// Renders `<vk-markdown>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `prose: bool` → `prose`
///
/// # Attributes (through `attrs`)
///
/// `content`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-markdown content="# Title\n\nParagraph with **bold** and `code`."></vk-markdown>
/// ```
#[component]
pub async fn vk_markdown(
    cx: &Cx,
    #[default] prose: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-markdown prose=(prose) (attrs)>(child)</vk-markdown>
    })
}
