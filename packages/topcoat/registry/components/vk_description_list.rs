//! `<vk-description-list>` from SlopKit UI (`packages/components/data-display/vk-description-list.js`).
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

/// Values of the `layout` attribute of [`vk_description_list`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkDescriptionListLayout {
    /// `layout="horizontal"`
    Horizontal,
    /// `layout="vertical"`
    Vertical,
}

impl VkDescriptionListLayout {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Horizontal => "horizontal",
            Self::Vertical => "vertical",
        }
    }
}

/// Key–value metadata display from JSON or slotted pairs.
///
/// Renders `<vk-description-list>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `layout: VkDescriptionListLayout` → `layout`
/// - `bordered: bool` → `bordered`
///
/// # Attributes (through `attrs`)
///
/// `items`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-description-list items='[{"term":"Status","detail":"Active"}]'></vk-description-list>
/// ```
#[component]
pub async fn vk_description_list(
    cx: &Cx,
    #[default]
    #[into]
    layout: Option<VkDescriptionListLayout>,
    #[default] bordered: bool,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-description-list layout=(layout.map(VkDescriptionListLayout::as_str)) bordered=(bordered) (attrs)>(child)</vk-description-list>
    })
}
