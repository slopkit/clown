//! `<vk-split>` from SlopKit UI (`packages/components/layout/vk-split.js`).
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

/// Values of the `direction` attribute of [`vk_split`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSplitDirection {
    /// `direction="horizontal"`
    Horizontal,
    /// `direction="vertical"`
    Vertical,
}

impl VkSplitDirection {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Resizable two-pane layout for compare views.
///
/// Renders `<vk-split>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `direction: VkSplitDirection` → `direction`
/// - `resizable: bool` → `resizable`
///
/// # Slots
///
/// - `start`
/// - `end`
///
/// # Markup
///
/// ```html
/// <vk-split resizable><div slot="start">Before</div><div slot="end">After</div></vk-split>
/// ```
#[component]
pub async fn vk_split(
    cx: &Cx,
    #[default]
    #[into]
    direction: Option<VkSplitDirection>,
    #[default] resizable: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-split direction=(direction.map(VkSplitDirection::as_str)) resizable=(resizable) (attrs)>(child)</vk-split>
    })
}
