//! `<vk-progress>` from SlopKit UI (`packages/components/feedback/vk-progress.js`).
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

/// Values of the `variant` attribute of [`vk_progress`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkProgressVariant {
    /// `variant="primary"` (the element's default)
    Primary,
    /// `variant="success"`
    Success,
    /// `variant="warning"`
    Warning,
    /// `variant="danger"`
    Danger,
}

impl VkProgressVariant {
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

/// Values of the `size` attribute of [`vk_progress`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkProgressSize {
    /// `size="sm"`
    Sm,
    /// `size="md"` (the element's default)
    Md,
    /// `size="lg"`
    Lg,
}

impl VkProgressSize {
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

/// Progress bar with optional label.
///
/// Renders `<vk-progress>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `indeterminate: bool` → `indeterminate`
/// - `variant: VkProgressVariant` → `variant` (default `primary`)
/// - `size: VkProgressSize` → `size` (default `md`)
///
/// # Attributes (through `attrs`)
///
/// `value`, `max`, `label`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-progress value="65" label="Uploading"></vk-progress>
/// ```
#[component]
pub async fn vk_progress(
    cx: &Cx,
    #[default] indeterminate: bool,
    #[default]
    #[into]
    variant: Option<VkProgressVariant>,
    #[default]
    #[into]
    size: Option<VkProgressSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-progress indeterminate=(indeterminate) variant=(variant.map(VkProgressVariant::as_str)) size=(size.map(VkProgressSize::as_str)) (attrs)>(child)</vk-progress>
    })
}
