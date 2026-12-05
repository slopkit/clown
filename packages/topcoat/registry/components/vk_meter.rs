//! `<vk-meter>` from SlopKit UI (`packages/components/feedback/vk-meter.js`).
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

/// Values of the `variant` attribute of [`vk_meter`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMeterVariant {
    /// `variant="primary"`
    Primary,
    /// `variant="success"`
    Success,
    /// `variant="warning"`
    Warning,
    /// `variant="danger"`
    Danger,
}

impl VkMeterVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Primary => "primary",
            Self::Success => "success",
            Self::Warning => "warning",
            Self::Danger => "danger",
        }
    }
}

/// Values of the `size` attribute of [`vk_meter`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMeterSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
    /// `size="lg"`
    Lg,
}

impl VkMeterSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sm => "sm",
            Self::Md => "md",
            Self::Lg => "lg",
        }
    }
}

/// Threshold-aware gauge for quotas, confidence, and KPIs. Colors adapt to low/high/optimum zones.
///
/// Renders `<vk-meter>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkMeterVariant` → `variant` — Override auto zone color
/// - `size: VkMeterSize` → `size`
/// - `show_markers: bool` → `show-markers` — Show low/high threshold ticks
///
/// # Attributes (through `attrs`)
///
/// `value`, `min`, `max`, `low`, `high`, `optimum`, `label`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-meter label="Quota" value="72" min="0" max="100"></vk-meter>
/// ```
#[component]
pub async fn vk_meter(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkMeterVariant>,
    #[default]
    #[into]
    size: Option<VkMeterSize>,
    #[default] show_markers: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-meter variant=(variant.map(VkMeterVariant::as_str)) size=(size.map(VkMeterSize::as_str)) show-markers=(show_markers) (attrs)>(child)</vk-meter>
    })
}
