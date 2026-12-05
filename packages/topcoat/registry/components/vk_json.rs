//! `<vk-json>` from SlopKit UI (`packages/components/data-display/vk-json.js`).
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

/// Values of the `variant` attribute of [`vk_json`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkJsonVariant {
    /// `variant="light"` (the element's default)
    Light,
    /// `variant="dark"`
    Dark,
}

impl VkJsonVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Light => "light",
            Self::Dark => "dark",
        }
    }
}

/// Collapsible JSON tree viewer with copy button.
///
/// Renders `<vk-json>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `variant: VkJsonVariant` → `variant` (default `light`) — Frame color scheme
///
/// # Attributes (through `attrs`)
///
/// `data`
///
/// # Slots
///
/// - `default` — Main content
///
/// # Markup
///
/// ```html
/// <vk-json data='{"name":"Ada","roles":["eng","lead"]}'></vk-json>
/// ```
#[component]
pub async fn vk_json(
    cx: &Cx,
    #[default]
    #[into]
    variant: Option<VkJsonVariant>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-json variant=(variant.map(VkJsonVariant::as_str)) (attrs)>(child)</vk-json>
    })
}
