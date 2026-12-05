//! `<vk-popover>` from SlopKit UI (`packages/components/overlay/vk-popover.js`).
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

/// Values of the `trigger` attribute of [`vk_popover`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkPopoverTrigger {
    /// `trigger="click"` (the element's default)
    Click,
    /// `trigger="hover"`
    Hover,
}

impl VkPopoverTrigger {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Click => "click",
            Self::Hover => "hover",
        }
    }
}

/// Floating popover anchored to trigger, coordinates, or DOM element.
///
/// Renders `<vk-popover>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `trigger: VkPopoverTrigger` → `trigger` (default `click`)
/// - `dismissible: bool` → `dismissible` (default `true`; `false` renders `dismissible="false"`) — — close on outside click
/// - `arrow: bool` → `arrow` — — draw a wedge pointing at the anchor
///
/// # Attributes (through `attrs`)
///
/// `placement`, `anchor-x`, `anchor-y`, `anchor-offset-x`, `anchor-offset-y`, `anchor-rect`
///
/// # Slots
///
/// - `trigger` — Click/hover target (optional with programmatic anchor)
/// - `content` — Popover body
///
/// # Events
///
/// - `vk-open` — {}
/// - `vk-close` — {}
///
/// # Markup
///
/// ```html
/// <vk-popover placement="bottom" trigger="click"><vk-button slot="trigger">Menu</vk-button><div slot="content">Popover content</div></vk-popover>
/// ```
#[component]
pub async fn vk_popover(
    cx: &Cx,
    #[default] open: bool,
    #[default]
    #[into]
    trigger: Option<VkPopoverTrigger>,
    #[default(true)] dismissible: bool,
    #[default] arrow: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-popover open=(open) trigger=(trigger.map(VkPopoverTrigger::as_str)) dismissible=((!dismissible).then_some("false")) arrow=(arrow) (attrs)>(child)</vk-popover>
    })
}
