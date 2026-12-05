//! `<vk-divider-stack>` from SlopKit UI (`packages/components/layout/vk-divider-stack.js`).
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

/// Vertical stack with 1px gap dividers and optional outer frame.
///
/// Renders `<vk-divider-stack>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Slots
///
/// - `default` — Divider grids, inset cells, or other framed blocks
///
/// # Markup
///
/// ```html
/// <vk-divider-stack><vk-divider-grid columns="3">...</vk-divider-grid><vk-inset-cell>...</vk-inset-cell></vk-divider-stack>
/// ```
#[component]
pub async fn vk_divider_stack(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-divider-stack (attrs)>(child)</vk-divider-stack>
    })
}
