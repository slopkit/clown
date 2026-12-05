//! `<vk-metric-row>` from SlopKit UI (`packages/components/data-display/vk-metric-row.js`).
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

/// Row of KPI stats from JSON.
///
/// Renders `<vk-metric-row>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `stats`, `columns`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-metric-row stats='[{"title":"Users","value":"2.4k","trend":"+4%"}]'></vk-metric-row>
/// ```
#[component]
pub async fn vk_metric_row(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-metric-row (attrs)>(child)</vk-metric-row>
    })
}
