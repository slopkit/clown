//! `<vk-drawer>` from SlopKit UI (`packages/components/overlay/vk-drawer.js`).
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

/// Values of the `side` attribute of [`vk_drawer`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDrawerSide {
    /// `side="left"`
    Left,
    /// `side="right"`
    Right,
}

impl VkDrawerSide {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Right => "right",
        }
    }
}

/// Side drawer panel.
///
/// Renders `<vk-drawer>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `side: VkDrawerSide` → `side`
///
/// # Attributes (through `attrs`)
///
/// `width`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-drawer side="right" open>Drawer content</vk-drawer>
/// ```
#[component]
pub async fn vk_drawer(
    cx: &Cx,
    #[default] open: bool,
    #[default]
    #[into]
    side: Option<VkDrawerSide>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-drawer open=(open) side=(side.map(VkDrawerSide::as_str)) (attrs)>(child)</vk-drawer>
    })
}
