//! `<vk-dashboard-tile>` from SlopKit UI (`packages/components/dashboards/vk-dashboard-tile.js`).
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

/// Grid tile for vk-dashboard with column span control.
///
/// Renders `<vk-dashboard-tile>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Attributes (through `attrs`)
///
/// `span`
///
/// # Slots
///
/// - `default` — Tile content (typically vk-card)
///
/// # Markup
///
/// ```html
/// <vk-dashboard-tile span="4"><vk-card>...</vk-card></vk-dashboard-tile>
/// ```
#[component]
pub async fn vk_dashboard_tile(
    cx: &Cx,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-dashboard-tile (attrs)>(child)</vk-dashboard-tile>
    })
}
