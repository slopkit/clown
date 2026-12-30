//! `<vk-preview-frame>` from SlopKit UI (`packages/components/media/vk-preview-frame.js`).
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

/// Values of the `size` attribute of [`vk_preview_frame`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkPreviewFrameSize {
    /// `size="full"` (the element's default)
    Full,
    /// `size="tablet"`
    Tablet,
    /// `size="phone"`
    Phone,
}

impl VkPreviewFrameSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Full => "full",
            Self::Tablet => "tablet",
            Self::Phone => "phone",
        }
    }
}

/// A running website inside the page, with an address bar, load again, and the width of a tablet or a phone, for previews of a change. It opens only web addresses, and never a page of its own origin, which would run with the reader's session.
///
/// Renders `<vk-preview-frame>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `size: VkPreviewFrameSize` → `size` (default `full`)
///
/// # Attributes (through `attrs`)
///
/// `src`, `label`
///
/// # Slots
///
/// - `start` — Between load again and the address, such as a choice of previews
///
/// # Events
///
/// - `vk-navigate` — { url: string } the reader opened another address
///
/// # Markup
///
/// ```html
/// <vk-preview-frame src="https://example.com/" label="Example"></vk-preview-frame>
/// ```
#[component]
pub async fn vk_preview_frame(
    cx: &Cx,
    #[default]
    #[into]
    size: Option<VkPreviewFrameSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-preview-frame size=(size.map(VkPreviewFrameSize::as_str)) (attrs)>(child)</vk-preview-frame>
    })
}
