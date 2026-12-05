//! `<vk-heading>` from SlopKit UI (`packages/components/typography/vk-heading.js`).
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

/// Values of the `align` attribute of [`vk_heading`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkHeadingAlign {
    /// `align="left"`
    Left,
    /// `align="center"`
    Center,
    /// `align="right"`
    Right,
}

impl VkHeadingAlign {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Center => "center",
            Self::Right => "right",
        }
    }
}

/// Values of the `color` attribute of [`vk_heading`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkHeadingColor {
    /// `color="default"`
    Default,
    /// `color="secondary"`
    Secondary,
    /// `color="muted"`
    Muted,
    /// `color="primary"`
    Primary,
}

impl VkHeadingColor {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Default => "default",
            Self::Secondary => "secondary",
            Self::Muted => "muted",
            Self::Primary => "primary",
        }
    }
}

/// Semantic heading with display typography.
///
/// Renders `<vk-heading>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `align: VkHeadingAlign` → `align`
/// - `color: VkHeadingColor` → `color`
///
/// # Attributes (through `attrs`)
///
/// `level`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-heading level="1">Page title</vk-heading>
/// ```
#[component]
pub async fn vk_heading(
    cx: &Cx,
    #[default]
    #[into]
    align: Option<VkHeadingAlign>,
    #[default]
    #[into]
    color: Option<VkHeadingColor>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-heading align=(align.map(VkHeadingAlign::as_str)) color=(color.map(VkHeadingColor::as_str)) (attrs)>(child)</vk-heading>
    })
}
