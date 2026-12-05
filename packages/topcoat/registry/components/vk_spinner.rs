//! `<vk-spinner>` from SlopKit UI (`packages/components/feedback/vk-spinner.js`).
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

/// Values of the `size` attribute of [`vk_spinner`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSpinnerSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
    /// `size="lg"`
    Lg,
    /// `size="xl"`
    Xl,
}

impl VkSpinnerSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sm => "sm",
            Self::Md => "md",
            Self::Lg => "lg",
            Self::Xl => "xl",
        }
    }
}

/// Values of the `color` attribute of [`vk_spinner`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSpinnerColor {
    /// `color="primary"`
    Primary,
    /// `color="success"`
    Success,
    /// `color="warning"`
    Warning,
    /// `color="danger"`
    Danger,
}

impl VkSpinnerColor {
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

/// Loading spinner indicator.
///
/// Renders `<vk-spinner>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `size: VkSpinnerSize` → `size`
/// - `color: VkSpinnerColor` → `color`
/// - `overlay: bool` → `overlay` — Full-area overlay mode
///
/// # Attributes (through `attrs`)
///
/// `label`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-spinner></vk-spinner> <vk-spinner size="sm" color="success"></vk-spinner>
/// ```
#[component]
pub async fn vk_spinner(
    cx: &Cx,
    #[default]
    #[into]
    size: Option<VkSpinnerSize>,
    #[default]
    #[into]
    color: Option<VkSpinnerColor>,
    #[default] overlay: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-spinner size=(size.map(VkSpinnerSize::as_str)) color=(color.map(VkSpinnerColor::as_str)) overlay=(overlay) (attrs)>(child)</vk-spinner>
    })
}
