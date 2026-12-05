//! `<vk-scroll-strip>` from SlopKit UI (`packages/components/layout/vk-scroll-strip.js`).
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

/// Values of the `gutter` attribute of [`vk_scroll_strip`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkScrollStripGutter {
    /// `gutter="reserve"` (the element's default)
    Reserve,
    /// `gutter="active"`
    Active,
    /// `gutter="none"`
    None,
}

impl VkScrollStripGutter {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Reserve => "reserve",
            Self::Active => "active",
            Self::None => "none",
        }
    }
}

/// Horizontal scroll region with edge fades, arrow controls, and optional fixed side content.
///
/// Renders `<vk-scroll-strip>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `gutter: VkScrollStripGutter` → `gutter` (default `reserve`) — Viewport inset for scroll controls: reserve keeps both gutters while overflow exists; active insets only where an arrow is shown; none overlays content (use for tabs)
///
/// # Slots
///
/// - `default` — Scrollable row content
/// - `start` — Fixed content on the left, outside the scroll area
/// - `end` — Fixed content on the right, outside the scroll area
/// - `scroll-start` — Custom left scroll control (defaults to chevron button)
/// - `scroll-end` — Custom right scroll control (defaults to chevron button)
///
/// # Markup
///
/// ```html
/// <vk-scroll-strip style="--vk-scroll-fade-start: var(--vk-color-surface-alt); --vk-scroll-fade-end: var(--vk-color-surface-alt)"><vk-stack direction="row" gap="xs" nowrap>...</vk-stack></vk-scroll-strip>
/// ```
#[component]
pub async fn vk_scroll_strip(
    cx: &Cx,
    #[default]
    #[into]
    gutter: Option<VkScrollStripGutter>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-scroll-strip gutter=(gutter.map(VkScrollStripGutter::as_str)) (attrs)>(child)</vk-scroll-strip>
    })
}
