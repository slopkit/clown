//! `<vk-comparison>` from SlopKit UI (`packages/components/data-display/vk-comparison.js`).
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

/// Feature matrix with check/cross cells.
///
/// Renders `<vk-comparison>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `columns`, `rows`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-comparison columns='["A","B"]' rows='[{"label":"Feature","values":[true,false]}]'></vk-comparison>
/// ```
#[component]
pub async fn vk_comparison(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-comparison (attrs)>(child)</vk-comparison>
    })
}
