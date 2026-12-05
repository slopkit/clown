//! `<vk-copy>` from SlopKit UI (`packages/components/forms/vk-copy.js`).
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

/// Copy-to-clipboard button with icon; switches to a checkmark when copied.
///
/// Renders `<vk-copy>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `icon_only: bool` → `icon-only` — Icon button without visible label
///
/// # Attributes (through `attrs`)
///
/// `text`, `target`, `label`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-copy` — { text: string }
///
/// # Markup
///
/// ```html
/// <vk-copy text="npm run dev" label="Copy command"></vk-copy>
/// ```
#[component]
pub async fn vk_copy(
    cx: &Cx,
    #[default] icon_only: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-copy icon-only=(icon_only) (attrs)>(child)</vk-copy>
    })
}
