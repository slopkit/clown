//! `<vk-list>` from SlopKit UI (`packages/components/data-display/vk-list.js`).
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

/// Values of the `variant` attribute of [`vk_list`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkListVariant {
    /// `variant="unordered"`
    Unordered,
    /// `variant="ordered"`
    Ordered,
}

impl VkListVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Unordered => "unordered",
            Self::Ordered => "ordered",
        }
    }
}

/// Values of the `spacing` attribute of [`vk_list`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkListSpacing {
    /// `spacing="sm"`
    Sm,
    /// `spacing="md"`
    Md,
    /// `spacing="lg"`
    Lg,
}

impl VkListSpacing {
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

/// Styled ordered or unordered list wrapper.
///
/// Renders `<vk-list>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkListVariant` → `variant`
/// - `spacing: VkListSpacing` → `spacing`
///
/// # Attributes (through `attrs`)
///
/// `marker`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-list variant="unordered"> <li>First</li> <li>Second</li> </vk-list>
/// ```
#[component]
pub async fn vk_list(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkListVariant>,
    #[default]
    #[into]
    spacing: Option<VkListSpacing>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-list variant=(variant.map(VkListVariant::as_str)) spacing=(spacing.map(VkListSpacing::as_str)) (attrs)>(child)</vk-list>
    })
}
