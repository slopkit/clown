//! `<vk-heatmap>` from SlopKit UI (`packages/components/date/vk-heatmap.js`).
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

/// GitHub-style yearly activity heatmap with selectable days and months.
///
/// Renders `<vk-heatmap>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `year`, `data`, `selected-month`, `selected-day`
///
/// # Events
///
/// - `vk-select` — { year, month, day?, count? }
/// - `vk-year-change` — { year }
///
/// # Markup
///
/// ```html
/// <vk-heatmap year="2026" data='[{"month":6,"day":20,"count":12}]'></vk-heatmap>
/// ```
#[component]
pub async fn vk_heatmap(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-heatmap (attrs)>(child)</vk-heatmap>
    })
}
