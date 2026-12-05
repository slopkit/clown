//! `<vk-sparkline>` from SlopKit UI (`packages/components/charts/vk-sparkline.js`).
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

/// Values of the `scale` attribute of [`vk_sparkline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSparklineScale {
    /// `scale="megabits"`
    Megabits,
    /// `scale="megabytes"`
    Megabytes,
    /// `scale="raw"`
    Raw,
}

impl VkSparklineScale {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Megabits => "megabits",
            Self::Megabytes => "megabytes",
            Self::Raw => "raw",
        }
    }
}

/// Values of the `primary-variant` attribute of [`vk_sparkline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSparklinePrimaryVariant {
    /// `primary-variant="primary"`
    Primary,
    /// `primary-variant="success"`
    Success,
    /// `primary-variant="warning"`
    Warning,
    /// `primary-variant="danger"`
    Danger,
    /// `primary-variant="accent"`
    Accent,
    /// `primary-variant="info"`
    Info,
}

impl VkSparklinePrimaryVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Primary => "primary",
            Self::Success => "success",
            Self::Warning => "warning",
            Self::Danger => "danger",
            Self::Accent => "accent",
            Self::Info => "info",
        }
    }
}

/// Values of the `secondary-variant` attribute of [`vk_sparkline`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSparklineSecondaryVariant {
    /// `secondary-variant="primary"`
    Primary,
    /// `secondary-variant="success"`
    Success,
    /// `secondary-variant="warning"`
    Warning,
    /// `secondary-variant="danger"`
    Danger,
    /// `secondary-variant="accent"`
    Accent,
    /// `secondary-variant="info"`
    Info,
}

impl VkSparklineSecondaryVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Primary => "primary",
            Self::Success => "success",
            Self::Warning => "warning",
            Self::Danger => "danger",
            Self::Accent => "accent",
            Self::Info => "info",
        }
    }
}

/// Dual-series scrolling canvas sparkline for live metrics.
///
/// Renders `<vk-sparkline>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `scale: VkSparklineScale` → `scale` — Divisor applied by seed()
/// - `primary_variant: VkSparklinePrimaryVariant` → `primary-variant`
/// - `secondary_variant: VkSparklineSecondaryVariant` → `secondary-variant`
/// - `running: bool` → `running` — Enable scroll animation
///
/// # Attributes (through `attrs`)
///
/// `primary-value`, `secondary-value`
///
/// # Markup
///
/// ```html
/// <vk-sparkline scale="megabits" primary-variant="primary" secondary-variant="success" running></vk-sparkline>
/// ```
#[component]
pub async fn vk_sparkline(
    cx: &Cx,
    #[default]
    #[into]
    scale: Option<VkSparklineScale>,
    #[default]
    #[into]
    primary_variant: Option<VkSparklinePrimaryVariant>,
    #[default]
    #[into]
    secondary_variant: Option<VkSparklineSecondaryVariant>,
    #[default] running: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-sparkline scale=(scale.map(VkSparklineScale::as_str)) primary-variant=(primary_variant.map(VkSparklinePrimaryVariant::as_str)) secondary-variant=(secondary_variant.map(VkSparklineSecondaryVariant::as_str)) running=(running) (attrs)>(child)</vk-sparkline>
    })
}
