//! `<vk-chart>` from SlopKit UI (`packages/components/charts/vk-chart.js`).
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

/// Values of the `type` attribute of [`vk_chart`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkChartType {
    /// `type="bar"`
    Bar,
    /// `type="line"`
    Line,
    /// `type="area"`
    Area,
    /// `type="pie"`
    Pie,
}

impl VkChartType {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Bar => "bar",
            Self::Line => "line",
            Self::Area => "area",
            Self::Pie => "pie",
        }
    }
}

/// Bar, line, area, and pie charts powered by ECharts. The property `overrides` takes ECharts options that may hold functions, such as formatters; each of its top-level keys replaces the one of `options`.
///
/// Renders `<vk-chart>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `type: VkChartType` → `type`
///
/// # Attributes (through `attrs`)
///
/// `data`, `height`, `theme`, `options`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-chart type="bar" height="260" data='{"labels":["A","B"],"datasets":[{"label":"Sales","values":[10,20]}]}'> </vk-chart>
/// ```
#[component]
pub async fn vk_chart(
    cx: &Cx,
    #[default]
    #[into]
    r#type: Option<VkChartType>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-chart type=(r#type.map(VkChartType::as_str)) (attrs)>(child)</vk-chart>
    })
}
