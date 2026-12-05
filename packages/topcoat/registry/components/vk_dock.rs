//! `<vk-dock>` from SlopKit UI (`packages/components/overlay/vk-dock.js`).
//!
//! Installed from the `slopkit-ui` registry. The element itself is defined by the
//! library's JavaScript, which `slopkit_ui::head` loads; this module only renders
//! its markup on the server.

#![allow(
    dead_code,
    clippy::doc_markdown,
    clippy::similar_names,
    clippy::fn_params_excessive_bools
)]

use topcoat::{
    Result,
    context::Cx,
    view::{Attributes, Child, View, component, view},
};

/// Values of the `placement` attribute of [`vk_dock`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDockPlacement {
    /// `placement="left"`
    Left,
    /// `placement="right"` (the element's default)
    Right,
}

impl VkDockPlacement {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Right => "right",
        }
    }
}

/// Values of the `mode` attribute of [`vk_dock`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDockMode {
    /// `mode="push"`
    Push,
    /// `mode="overlay"`
    Overlay,
}

impl VkDockMode {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Push => "push",
            Self::Overlay => "overlay",
        }
    }
}

/// Viewport-docked panel with push/overlay modes, resize, and pin toggle.
///
/// Renders `<vk-dock>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `pinned: bool` → `pinned` (default `true`; `false` renders `pinned="false"`) — on wide viewports
/// - `unpinned: bool` → `unpinned` — — explicit unpinned state (overrides default)
/// - `placement: VkDockPlacement` → `placement` (default `right`)
/// - `mode: VkDockMode` → `mode` — — auto-derived from pinned + breakpoint when omitted
/// - `resizable: bool` → `resizable` (default `true`; `false` renders `resizable="false"`)
/// - `dismissible: bool` → `dismissible` (default `true`; `false` renders `dismissible="false"`) — — backdrop click closes in overlay mode
///
/// # Attributes (through `attrs`)
///
/// `width`, `breakpoint`, `push-target`, `min-width`, `max-width`, `storage-key`
///
/// # Slots
///
/// - `tab` — Collapsed edge trigger when closed
/// - `header`
/// - `default` — Body
/// - `footer`
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
/// - `vk-pin` — {}
/// - `vk-unpin` — {}
/// - `vk-resize` — { width: number }
/// - `vk-push-change` — { active: boolean, width: number }
///
/// # Markup
///
/// ```html
/// <vk-dock open pinned placement="right" width="400"><div slot="header">Panel</div><p>Body</p></vk-dock>
/// ```
#[component]
pub async fn vk_dock(
    cx: &Cx,
    #[default] open: bool,
    #[default(true)] pinned: bool,
    #[default] unpinned: bool,
    #[default]
    #[into]
    placement: Option<VkDockPlacement>,
    #[default]
    #[into]
    mode: Option<VkDockMode>,
    #[default(true)] resizable: bool,
    #[default(true)] dismissible: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-dock open=(open) pinned=((!pinned).then_some("false")) unpinned=(unpinned) placement=(placement.map(VkDockPlacement::as_str)) mode=(mode.map(VkDockMode::as_str)) resizable=((!resizable).then_some("false")) dismissible=((!dismissible).then_some("false")) (attrs)>(child)</vk-dock>
    })
}
