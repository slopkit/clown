//! `<vk-menu>` from SlopKit UI (`packages/components/navigation/vk-menu.js`).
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

/// Values of the `placement` attribute of [`vk_menu`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkMenuPlacement {
    /// `placement="bottom"`
    Bottom,
    /// `placement="top"`
    Top,
}

impl VkMenuPlacement {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Bottom => "bottom",
            Self::Top => "top",
        }
    }
}

/// Dropdown menu with keyboard navigation.
///
/// Renders `<vk-menu>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `placement: VkMenuPlacement` → `placement`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-select` — { text: string }
///
/// # Markup
///
/// ```html
/// <vk-menu> <vk-button slot="trigger">Actions</vk-button> <div class="item">Edit</div> <div class="item">Delete</div> </vk-menu>
/// ```
#[component]
pub async fn vk_menu(
    cx: &Cx,
    #[default] open: bool,
    #[default]
    #[into]
    placement: Option<VkMenuPlacement>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-menu open=(open) placement=(placement.map(VkMenuPlacement::as_str)) (attrs)>(child)</vk-menu>
    })
}
