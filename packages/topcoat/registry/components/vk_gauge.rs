//! `<vk-gauge>` from SlopKit UI (`packages/components/charts/vk-gauge.js`).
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

/// Values of the `variant` attribute of [`vk_gauge`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkGaugeVariant {
    /// `variant="primary"`
    Primary,
    /// `variant="accent"`
    Accent,
    /// `variant="success"`
    Success,
    /// `variant="warning"`
    Warning,
    /// `variant="danger"`
    Danger,
}

impl VkGaugeVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Primary => "primary",
            Self::Accent => "accent",
            Self::Success => "success",
            Self::Warning => "warning",
            Self::Danger => "danger",
        }
    }
}

/// Values of the `size` attribute of [`vk_gauge`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkGaugeSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
    /// `size="lg"`
    Lg,
}

impl VkGaugeSize {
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

/// Circular radial gauge for percentages and quotas.
///
/// Renders `<vk-gauge>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkGaugeVariant` → `variant`
/// - `size: VkGaugeSize` → `size`
/// - `fluid: bool` → `fluid` — Fill the parent box and scale with available space
///
/// # Attributes (through `attrs`)
///
/// `value`, `min`, `max`, `label`, `duration`
///
/// # Markup
///
/// ```html
/// <vk-gauge value="68" min="0" max="100" duration="1000" variant="primary"></vk-gauge>
/// ```
#[component]
pub async fn vk_gauge(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkGaugeVariant>,
    #[default]
    #[into]
    size: Option<VkGaugeSize>,
    #[default] fluid: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-gauge variant=(variant.map(VkGaugeVariant::as_str)) size=(size.map(VkGaugeSize::as_str)) fluid=(fluid) (attrs)>(child)</vk-gauge>
    })
}
