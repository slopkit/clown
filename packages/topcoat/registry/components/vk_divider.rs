//! `<vk-divider>` from SlopKit UI (`packages/components/layout/vk-divider.js`).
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

/// Values of the `orientation` attribute of [`vk_divider`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDividerOrientation {
    /// `orientation="horizontal"` (the element's default)
    Horizontal,
    /// `orientation="vertical"`
    Vertical,
}

impl VkDividerOrientation {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Values of the `variant` attribute of [`vk_divider`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDividerVariant {
    /// `variant="solid"`
    Solid,
    /// `variant="dashed"`
    Dashed,
}

impl VkDividerVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Solid => "solid",
            Self::Dashed => "dashed",
        }
    }
}

/// Visual separator with optional label.
///
/// Renders `<vk-divider>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `orientation: VkDividerOrientation` → `orientation` (default `horizontal`)
/// - `variant: VkDividerVariant` → `variant`
///
/// # Slots
///
/// - `default` — Optional center label
///
/// # Markup
///
/// ```html
/// <vk-divider>Section</vk-divider>
/// ```
#[component]
pub async fn vk_divider(
    cx: &Cx,
    #[default]
    #[into]
    orientation: Option<VkDividerOrientation>,
    #[default]
    #[into]
    variant: Option<VkDividerVariant>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-divider orientation=(orientation.map(VkDividerOrientation::as_str)) variant=(variant.map(VkDividerVariant::as_str)) (attrs)>(child)</vk-divider>
    })
}
