//! `<vk-tooltip>` from SlopKit UI (`packages/components/feedback/vk-tooltip.js`).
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

/// Values of the `position` attribute of [`vk_tooltip`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTooltipPosition {
    /// `position="top"`
    Top,
    /// `position="bottom"`
    Bottom,
    /// `position="left"`
    Left,
    /// `position="right"`
    Right,
}

impl VkTooltipPosition {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Top => "top",
            Self::Bottom => "bottom",
            Self::Left => "left",
            Self::Right => "right",
        }
    }
}

/// Values of the `size` attribute of [`vk_tooltip`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkTooltipSize {
    /// `size="sm"`
    Sm,
    /// `size="md"` (the element's default)
    Md,
    /// `size="lg"`
    Lg,
}

impl VkTooltipSize {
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

/// Tooltip on hover and keyboard focus.
///
/// Renders `<vk-tooltip>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `position: VkTooltipPosition` → `position`
/// - `size: VkTooltipSize` → `size` (default `md`)
///
/// # Attributes (through `attrs`)
///
/// `label`, `text`
///
/// # Slots
///
/// - `default` — Trigger element
///
/// # Markup
///
/// ```html
/// <vk-tooltip label="Helpful tip" position="top"> <vk-button variant="ghost">Hover me</vk-button> </vk-tooltip>
/// ```
#[component]
pub async fn vk_tooltip(
    cx: &Cx,
    #[default]
    #[into]
    position: Option<VkTooltipPosition>,
    #[default]
    #[into]
    size: Option<VkTooltipSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-tooltip position=(position.map(VkTooltipPosition::as_str)) size=(size.map(VkTooltipSize::as_str)) (attrs)>(child)</vk-tooltip>
    })
}
