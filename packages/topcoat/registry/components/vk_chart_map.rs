//! `<vk-chart-map>` from SlopKit UI (`packages/components/charts/vk-chart-map.js`).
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

/// Country/region choropleth map with optional markers, powered by ECharts and echarts-maps.
///
/// Renders `<vk-chart-map>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `roam: bool` → `roam` (default `true`; `false` renders `roam="false"`) — Enable pan and zoom
///
/// # Attributes (through `attrs`)
///
/// `region`, `height`, `data`, `markers`
///
/// # Events
///
/// - `vk-chart-map-click` — Fired with { name, value, seriesType } when a region is clicked
///
/// # Markup
///
/// ```html
/// <vk-chart-map region="France" height="280" markers='[{"lng":2.3522,"lat":48.8566,"label":"Paris"}]'></vk-chart-map>
/// ```
#[component]
pub async fn vk_chart_map(
    cx: &Cx,
    #[default(true)] roam: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-chart-map roam=((!roam).then_some("false")) (attrs)>(child)</vk-chart-map>
    })
}
