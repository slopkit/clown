//! `<vk-toolbar>` from SlopKit UI (`packages/components/layout/vk-toolbar.js`).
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

/// Values of the `position` attribute of [`vk_toolbar`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkToolbarPosition {
    /// `position="top"`
    Top,
    /// `position="bottom"`
    Bottom,
}

impl VkToolbarPosition {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Top => "top",
            Self::Bottom => "bottom",
        }
    }
}

/// Sticky action bar with start/center/end slots.
///
/// Renders `<vk-toolbar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `sticky: bool` → `sticky`
/// - `position: VkToolbarPosition` → `position`
///
/// # Slots
///
/// - `start`
/// - `center`
/// - `end`
///
/// # Markup
///
/// ```html
/// <vk-toolbar sticky><vk-button slot="start" size="sm">Back</vk-button><vk-button slot="end" size="sm">Save</vk-button></vk-toolbar>
/// ```
#[component]
pub async fn vk_toolbar(
    cx: &Cx,
    #[default] sticky: bool,
    #[default]
    #[into]
    position: Option<VkToolbarPosition>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-toolbar sticky=(sticky) position=(position.map(VkToolbarPosition::as_str)) (attrs)>(child)</vk-toolbar>
    })
}
