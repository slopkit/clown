//! `<vk-container>` from SlopKit UI (`packages/components/layout/vk-container.js`).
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

/// Values of the `size` attribute of [`vk_container`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkContainerSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
    /// `size="lg"` (the element's default)
    Lg,
    /// `size="xl"`
    Xl,
}

impl VkContainerSize {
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

/// Centers content with a max-width and responsive padding.
///
/// Renders `<vk-container>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `size: VkContainerSize` → `size` (default `lg`)
/// - `fluid: bool` → `fluid` — Remove max-width constraint
///
/// # Slots
///
/// - `default` — Page content
///
/// # Markup
///
/// ```html
/// <vk-container size="lg"> <p>Centered content</p> </vk-container>
/// ```
#[component]
pub async fn vk_container(
    cx: &Cx,
    #[default]
    #[into]
    size: Option<VkContainerSize>,
    #[default] fluid: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-container size=(size.map(VkContainerSize::as_str)) fluid=(fluid) (attrs)>(child)</vk-container>
    })
}
