//! `<vk-divider-grid>` from SlopKit UI (`packages/components/layout/vk-divider-grid.js`).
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

/// CSS grid with 1px gap dividers and optional outer frame.
///
/// Renders `<vk-divider-grid>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `columns`, `rows`
///
/// # Slots
///
/// - `default` — Inset cell children
///
/// # Markup
///
/// ```html
/// <vk-divider-grid columns="2" rows="2"><vk-inset-cell>Used 8 GiB</vk-inset-cell></vk-divider-grid>
/// ```
#[component]
pub async fn vk_divider_grid(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-divider-grid (attrs)>(child)</vk-divider-grid>
    })
}
