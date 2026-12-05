//! `<vk-drawer-sidebar>` from SlopKit UI (`packages/components/overlay/vk-drawer-sidebar.js`).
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

/// Values of the `mode` attribute of [`vk_drawer_sidebar`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDrawerSidebarMode {
    /// `mode="push"`
    Push,
    /// `mode="overlay"`
    Overlay,
}

impl VkDrawerSidebarMode {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Push => "push",
            Self::Overlay => "overlay",
        }
    }
}

/// Values of the `side` attribute of [`vk_drawer_sidebar`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDrawerSidebarSide {
    /// `side="left"`
    Left,
    /// `side="right"`
    Right,
}

impl VkDrawerSidebarSide {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Right => "right",
        }
    }
}

/// Persistent or overlay sidebar navigation.
///
/// Renders `<vk-drawer-sidebar>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `mode: VkDrawerSidebarMode` → `mode`
/// - `side: VkDrawerSidebarSide` → `side`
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
/// <vk-drawer-sidebar mode="push" side="left">Nav items</vk-drawer-sidebar>
/// ```
#[component]
pub async fn vk_drawer_sidebar(
    cx: &Cx,
    #[default] open: bool,
    #[default]
    #[into]
    mode: Option<VkDrawerSidebarMode>,
    #[default]
    #[into]
    side: Option<VkDrawerSidebarSide>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-drawer-sidebar open=(open) mode=(mode.map(VkDrawerSidebarMode::as_str)) side=(side.map(VkDrawerSidebarSide::as_str)) (attrs)>(child)</vk-drawer-sidebar>
    })
}
