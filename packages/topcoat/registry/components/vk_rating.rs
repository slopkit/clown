//! `<vk-rating>` from SlopKit UI (`packages/components/forms/vk-rating.js`).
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

/// Values of the `size` attribute of [`vk_rating`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkRatingSize {
    /// `size="sm"`
    Sm,
    /// `size="md"` (the element's default)
    Md,
    /// `size="lg"`
    Lg,
    /// `size="xl"`
    Xl,
}

impl VkRatingSize {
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

/// Star rating control with keyboard support.
///
/// Renders `<vk-rating>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `readonly: bool` → `readonly`
/// - `show_value: bool` → `show-value`
/// - `size: VkRatingSize` → `size` (default `md`)
///
/// # Attributes (through `attrs`)
///
/// `value`, `max`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-change` — { value: number }
///
/// # Markup
///
/// ```html
/// <vk-rating value="3.5" show-value></vk-rating>
/// ```
#[component]
pub async fn vk_rating(
    cx: &Cx,
    #[default] readonly: bool,
    #[default] show_value: bool,
    #[default]
    #[into]
    size: Option<VkRatingSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-rating readonly=(readonly) show-value=(show_value) size=(size.map(VkRatingSize::as_str)) (attrs)>(child)</vk-rating>
    })
}
