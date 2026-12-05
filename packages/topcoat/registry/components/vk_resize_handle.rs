//! `<vk-resize-handle>` from SlopKit UI (`packages/components/layout/vk-resize-handle.js`).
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

/// Values of the `direction` attribute of [`vk_resize_handle`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkResizeHandleDirection {
    /// `direction="horizontal"` (the element's default)
    Horizontal,
    /// `direction="vertical"`
    Vertical,
}

impl VkResizeHandleDirection {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Drag handle for resizing panels (used by vk-dock, vk-split, custom layouts).
///
/// Renders `<vk-resize-handle>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `direction: VkResizeHandleDirection` → `direction` (default `horizontal`)
///
/// # Events
///
/// - `vk-resize` — { delta: number } during drag
/// - `vk-resize-end` — { delta: number } when drag ends
///
/// # Markup
///
/// ```html
/// <vk-resize-handle direction="horizontal" aria-label="Resize"></vk-resize-handle>
/// ```
#[component]
pub async fn vk_resize_handle(
    cx: &Cx,
    #[default]
    #[into]
    direction: Option<VkResizeHandleDirection>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-resize-handle direction=(direction.map(VkResizeHandleDirection::as_str)) (attrs)>(child)</vk-resize-handle>
    })
}
