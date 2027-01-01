//! `<vk-metric>` from SlopKit UI (`packages/components/data-display/vk-metric.js`).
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

/// Values of the `as` attribute of [`vk_metric`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMetricAs {
    /// `as="tile"` (the element's default)
    Tile,
    /// `as="row"`
    Row,
    /// `as="number"`
    Number,
    /// `as="chart"`
    Chart,
}

impl VkMetricAs {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Tile => "tile",
            Self::Row => "row",
            Self::Number => "number",
            Self::Chart => "chart",
        }
    }
}

/// A number, its trend and its source from a metric card: an address that says what the number means. The property `data` shows an answer that the page has already, until an answer from `src` replaces it; the property `marks`, `[{ at, label, href }]`, draws lines in the chart; `load()` asks again at once. An address that answers 404 has no data yet, and after any other failure a button offers another try; an older answer stays in both cases. Style it with `::part()`: `card`, `title`, `value`, `change`, `chart`, `marks` and `source`.
///
/// Renders `<vk-metric>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `as: VkMetricAs` → `as` (default `tile`)
///
/// # Attributes (through `attrs`)
///
/// `src`, `refresh`
///
/// # Events
///
/// - `vk-load` — { data: object }
/// - `vk-metric-error` — { error: Error }, also for 404; it does not bubble
///
/// # Markup
///
/// ```html
/// <vk-metric src="/demo/visitors.json"></vk-metric>
/// ```
#[component]
pub async fn vk_metric(
    cx: &Cx,
    #[default]
    #[into]
    r#as: Option<VkMetricAs>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-metric as=(r#as.map(VkMetricAs::as_str)) (attrs)>(child)</vk-metric>
    })
}
