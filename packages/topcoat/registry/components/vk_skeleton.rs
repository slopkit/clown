//! `<vk-skeleton>` from SlopKit UI (`packages/components/feedback/vk-skeleton.js`).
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

/// Values of the `variant` attribute of [`vk_skeleton`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSkeletonVariant {
    /// `variant="text"`
    Text,
    /// `variant="circle"`
    Circle,
    /// `variant="rect"`
    Rect,
    /// `variant="card"`
    Card,
}

impl VkSkeletonVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Text => "text",
            Self::Circle => "circle",
            Self::Rect => "rect",
            Self::Card => "card",
        }
    }
}

/// Loading placeholder shimmer.
///
/// Renders `<vk-skeleton>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkSkeletonVariant` → `variant`
/// - `animation: bool` → `animation`
///
/// # Attributes (through `attrs`)
///
/// `lines`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-skeleton variant="card" lines="3"></vk-skeleton>
/// ```
#[component]
pub async fn vk_skeleton(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkSkeletonVariant>,
    #[default] animation: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-skeleton variant=(variant.map(VkSkeletonVariant::as_str)) animation=(animation) (attrs)>(child)</vk-skeleton>
    })
}
