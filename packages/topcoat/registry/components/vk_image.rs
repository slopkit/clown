//! `<vk-image>` from SlopKit UI (`packages/components/media/vk-image.js`).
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

/// Values of the `fit` attribute of [`vk_image`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkImageFit {
    /// `fit="cover"`
    Cover,
    /// `fit="contain"`
    Contain,
    /// `fit="fill"`
    Fill,
}

impl VkImageFit {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Cover => "cover",
            Self::Contain => "contain",
            Self::Fill => "fill",
        }
    }
}

/// Image with lazy loading, ratio, and fallback.
///
/// Renders `<vk-image>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `fit: VkImageFit` → `fit`
/// - `lazy: bool` → `lazy`
///
/// # Attributes (through `attrs`)
///
/// `src`, `alt`, `ratio`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-image src="/photo.jpg" alt="Landscape" ratio="1.6" lazy></vk-image>
/// ```
#[component]
pub async fn vk_image(
    cx: &Cx,
    #[default]
    #[into]
    fit: Option<VkImageFit>,
    #[default] lazy: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-image fit=(fit.map(VkImageFit::as_str)) lazy=(lazy) (attrs)>(child)</vk-image>
    })
}
