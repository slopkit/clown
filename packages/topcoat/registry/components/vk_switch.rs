//! `<vk-switch>` from SlopKit UI (`packages/components/forms/vk-switch.js`).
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

/// Values of the `size` attribute of [`vk_switch`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkSwitchSize {
    /// `size="sm"`
    Sm,
    /// `size="md"`
    Md,
}

impl VkSwitchSize {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Sm => "sm",
            Self::Md => "md",
        }
    }
}

/// On/off toggle switch.
///
/// Renders `<vk-switch>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `checked: bool` → `checked`
/// - `disabled: bool` → `disabled`
/// - `size: VkSwitchSize` → `size`
///
/// # Slots
///
/// - `default` — Label text
///
/// # Events
///
/// - `vk-change` — { checked: boolean }
///
/// # Markup
///
/// ```html
/// <vk-switch checked>Notifications</vk-switch>
/// ```
#[component]
pub async fn vk_switch(
    cx: &Cx,
    #[default] checked: bool,
    #[default] disabled: bool,
    #[default]
    #[into]
    size: Option<VkSwitchSize>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-switch checked=(checked) disabled=(disabled) size=(size.map(VkSwitchSize::as_str)) (attrs)>(child)</vk-switch>
    })
}
