//! `<vk-item-group>` from SlopKit UI (`packages/components/forms/vk-item-group.js`).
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

/// Values of the `direction` attribute of [`vk_item_group`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkItemGroupDirection {
    /// `direction="horizontal"` (the element's default)
    Horizontal,
    /// `direction="vertical"`
    Vertical,
}

impl VkItemGroupDirection {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Joins controls into a single segmented surface — adjacent borders, shared corners, no double shadows.
///
/// Renders `<vk-item-group>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `direction: VkItemGroupDirection` → `direction` (default `horizontal`)
///
/// # Slots
///
/// - `default` — Buttons, inputs, selects, badges, or other controls
///
/// # Markup
///
/// ```html
/// <vk-item-group direction="horizontal"> <vk-button size="sm" variant="secondary">Left</vk-button> <vk-button size="sm" variant="secondary">Right</vk-button> </vk-item-group>
/// ```
#[component]
pub async fn vk_item_group(
    cx: &Cx,
    #[default]
    #[into]
    direction: Option<VkItemGroupDirection>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-item-group direction=(direction.map(VkItemGroupDirection::as_str)) (attrs)>(child)</vk-item-group>
    })
}
