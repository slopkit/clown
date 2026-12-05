//! `<vk-metric-cell>` from SlopKit UI (`packages/components/data-display/vk-metric-cell.js`).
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

/// Values of the `variant` attribute of [`vk_metric_cell`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMetricCellVariant {
    /// `variant="primary"`
    Primary,
    /// `variant="success"`
    Success,
    /// `variant="warning"`
    Warning,
    /// `variant="danger"`
    Danger,
    /// `variant="info"`
    Info,
    /// `variant="muted"`
    Muted,
    /// `variant="accent"`
    Accent,
}

impl VkMetricCellVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Primary => "primary",
            Self::Success => "success",
            Self::Warning => "warning",
            Self::Danger => "danger",
            Self::Info => "info",
            Self::Muted => "muted",
            Self::Accent => "accent",
        }
    }
}

/// Values of the `layout` attribute of [`vk_metric_cell`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMetricCellLayout {
    /// `layout="compact"`
    Compact,
    /// `layout="detailed"`
    Detailed,
    /// `layout="badge"`
    Badge,
}

impl VkMetricCellLayout {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Compact => "compact",
            Self::Detailed => "detailed",
            Self::Badge => "badge",
        }
    }
}

/// Metric cell with optional icon, label, and value.
///
/// Renders `<vk-metric-cell>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkMetricCellVariant` → `variant`
/// - `layout: VkMetricCellLayout` → `layout` — Auto when omitted (icon → detailed, else compact)
///
/// # Attributes (through `attrs`)
///
/// `label`, `value`, `icon`
///
/// # Slots
///
/// - `icon` — Custom leading icon
///
/// # Markup
///
/// ```html
/// <vk-metric-cell label="Download" value="42 Mb/s" icon="download" variant="info"></vk-metric-cell>
/// ```
#[component]
pub async fn vk_metric_cell(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkMetricCellVariant>,
    #[default]
    #[into]
    layout: Option<VkMetricCellLayout>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-metric-cell variant=(variant.map(VkMetricCellVariant::as_str)) layout=(layout.map(VkMetricCellLayout::as_str)) (attrs)>(child)</vk-metric-cell>
    })
}
