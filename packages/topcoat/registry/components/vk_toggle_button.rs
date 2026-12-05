//! `<vk-toggle-button>` from SlopKit UI (`packages/components/forms/vk-toggle-button.js`).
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

/// Values of the `variant` attribute of [`vk_toggle_button`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkToggleButtonVariant {
    /// `variant="ghost"` (the element's default)
    Ghost,
    /// `variant="secondary"`
    Secondary,
    /// `variant="subtle"`
    Subtle,
}

impl VkToggleButtonVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Ghost => "ghost",
            Self::Secondary => "secondary",
            Self::Subtle => "subtle",
        }
    }
}

/// Values of the `size` attribute of [`vk_toggle_button`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkToggleButtonSize {
    /// `size="sm"`
    Sm,
    /// `size="md"` (the element's default)
    Md,
    /// `size="lg"`
    Lg,
}

impl VkToggleButtonSize {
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

/// Toggle button with on/off pressed state.
///
/// Renders `<vk-toggle-button>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `pressed: bool` → `pressed`
/// - `variant: VkToggleButtonVariant` → `variant` (default `ghost`)
/// - `size: VkToggleButtonSize` → `size` (default `md`)
/// - `icon: bool` → `icon` — Square icon-only padding
/// - `disabled: bool` → `disabled`
///
/// # Attributes (through `attrs`)
///
/// `label-on`, `label-off`
///
/// # Slots
///
/// - `default` — Label or icon content
///
/// # Events
///
/// - `vk-change` — { pressed: boolean }
///
/// # Markup
///
/// ```html
/// <vk-toggle-button pressed label-off="Pin" label-on="Unpin"><vk-icon name="pin" size="18"></vk-icon></vk-toggle-button>
/// ```
#[component]
pub async fn vk_toggle_button(
    cx: &Cx,
    #[default] pressed: bool,
    #[default]
    #[into]
    variant: Option<VkToggleButtonVariant>,
    #[default]
    #[into]
    size: Option<VkToggleButtonSize>,
    #[default] icon: bool,
    #[default] disabled: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-toggle-button pressed=(pressed) variant=(variant.map(VkToggleButtonVariant::as_str)) size=(size.map(VkToggleButtonSize::as_str)) icon=(icon) disabled=(disabled) (attrs)>(child)</vk-toggle-button>
    })
}
