//! `<vk-confirm>` from SlopKit UI (`packages/components/overlay/vk-confirm.js`).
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

/// Values of the `variant` attribute of [`vk_confirm`].
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum VkConfirmVariant {
    /// `variant="default"` (the element's default)
    Default,
    /// `variant="danger"`
    Danger,
}

impl VkConfirmVariant {
    /// The attribute value.
    #[must_use]
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Default => "default",
            Self::Danger => "danger",
        }
    }
}

/// Confirmation dialog preset (replaces window.confirm).
///
/// Renders `<vk-confirm>`. Typed props cover enum and boolean attributes; pass every
/// other attribute (`name`, `value`, `href`, `aria-*`, `data-*`, …) through `attrs`
/// and content, including named-slot elements (`slot="…"`), as children.
///
/// # Props
///
/// - `open: bool` → `open`
/// - `variant: VkConfirmVariant` → `variant` (default `default`) — Confirm button styling
///
/// # Attributes (through `attrs`)
///
/// `title`, `message`, `confirm-label`, `cancel-label`
///
/// # Slots
///
/// - `default` — Optional message content (overrides message attribute)
///
/// # Events
///
/// - `vk-confirm` — {}
/// - `vk-cancel` — {}
///
/// # Markup
///
/// ```html
/// <vk-confirm title="Delete?" message="This cannot be undone." variant="danger" confirm-label="Delete"></vk-confirm>
/// ```
#[component]
pub async fn vk_confirm(
    cx: &Cx,
    #[default] open: bool,
    #[default]
    #[into]
    variant: Option<VkConfirmVariant>,
    #[default] attrs: Attributes,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    Ok(view! {
        <vk-confirm open=(open) variant=(variant.map(VkConfirmVariant::as_str)) (attrs)>(child)</vk-confirm>
    })
}
