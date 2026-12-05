//! `<vk-metric-grid>` from SlopKit UI (`packages/components/data-display/vk-metric-grid.js`).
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

/// Metric grid alias for vk-divider-grid.
///
/// Renders `<vk-metric-grid>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `columns`, `rows`
///
/// # Slots
///
/// - `default` — vk-metric-cell children
///
/// # Markup
///
/// ```html
/// <vk-metric-grid columns="2" rows="2"><vk-metric-cell label="Used" value="8.2 GiB" icon="chart" variant="success"></vk-metric-cell></vk-metric-grid>
/// ```
#[component]
pub async fn vk_metric_grid(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-metric-grid (attrs)>(child)</vk-metric-grid>
    })
}
